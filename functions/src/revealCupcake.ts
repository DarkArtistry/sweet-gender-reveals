import * as functions from "firebase-functions";
import { FieldValue } from "firebase-admin/firestore";
import * as crypto from "crypto";
import { db } from "./db";

// Rate limiting: 10 reveals per minute per IP
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;

function hashIP(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

async function checkRateLimit(ip: string): Promise<boolean> {
  const ipHash = hashIP(ip);
  const rateLimitRef = db.collection("rateLimits").doc(ipHash);

  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  const doc = await rateLimitRef.get();

  if (!doc.exists) {
    await rateLimitRef.set({
      requests: [now],
      lastUpdated: FieldValue.serverTimestamp(),
    });
    return true;
  }

  const data = doc.data()!;
  const requests: number[] = data.requests || [];

  // Filter requests within the time window
  const recentRequests = requests.filter((t: number) => t > windowStart);

  if (recentRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  // Add new request and update
  recentRequests.push(now);
  await rateLimitRef.update({
    requests: recentRequests,
    lastUpdated: FieldValue.serverTimestamp(),
  });

  return true;
}

export const revealCupcake = functions.https.onRequest(async (req, res) => {
  // Handle CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    // Get client IP for rate limiting
    const ip =
      req.headers["x-forwarded-for"]?.toString().split(",")[0] ||
      req.ip ||
      "unknown";

    // Check rate limit
    const allowed = await checkRateLimit(ip);
    if (!allowed) {
      res.status(429).json({
        error: "Too many requests. Please try again later.",
      });
      return;
    }

    // Extract shortCode from URL path
    const pathParts = req.path.split("/").filter(Boolean);
    const shortCode = pathParts[pathParts.length - 1];

    if (!shortCode || shortCode.length < 4 || shortCode.length > 50) {
      res.status(400).json({ error: "Invalid short code" });
      return;
    }

    // Try lowercase (new slug format) then uppercase (legacy 8-char codes)
    let snapshot = await db
      .collection("cupcakes")
      .where("shortCode", "==", shortCode.toLowerCase())
      .limit(1)
      .get();

    if (snapshot.empty) {
      snapshot = await db
        .collection("cupcakes")
        .where("shortCode", "==", shortCode.toUpperCase())
        .limit(1)
        .get();
    }

    if (snapshot.empty) {
      res.status(404).json({ error: "Cupcake not found" });
      return;
    }

    const cupcakeDoc = snapshot.docs[0];
    const cupcakeRef = db.collection("cupcakes").doc(cupcakeDoc.id);
    const data = cupcakeDoc.data();

    // Check payment status
    if (data.paymentStatus !== "completed") {
      res.status(402).json({ error: "Payment not completed" });
      return;
    }

    // Check expiry
    if (data.expiresAt) {
      const expiryDate = data.expiresAt.toDate?.() ?? new Date(data.expiresAt);
      if (expiryDate < new Date()) {
        res.status(410).json({ error: "This reveal link has expired." });
        return;
      }
    }

    // Check scheduled reveal time
    if (data.scheduledRevealAt) {
      const scheduledTime = data.scheduledRevealAt.toDate?.() ?? new Date(data.scheduledRevealAt);
      if (scheduledTime > new Date()) {
        res.status(403).json({
          error: "This reveal is not available yet.",
          revealAt: scheduledTime.toISOString(),
        });
        return;
      }
    }

    // Mark as revealed if not already
    if (!data.isRevealed) {
      await cupcakeRef.update({
        isRevealed: true,
        revealedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    // Return the gender
    res.status(200).json({
      gender: data.gender,
      recipientName: data.recipientName || "",
      senderName: data.senderName,
      customMessage: data.customMessage,
    });
  } catch (error) {
    console.error("Error revealing cupcake:", error);
    res.status(500).json({ error: "Failed to reveal cupcake" });
  }
});
