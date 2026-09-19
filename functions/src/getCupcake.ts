import * as functions from "firebase-functions";
import { db } from "./db";

export const getCupcake = functions.https.onRequest(async (req, res) => {
  // Handle CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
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

    // Return cupcake data WITHOUT gender (until revealed)
    const response: Record<string, unknown> = {
      shortCode: data.shortCode,
      designId: data.designId || "classic-v1",
      recipientName: data.recipientName || "",
      senderName: data.senderName,
      customMessage: data.customMessage,
      isRevealed: data.isRevealed,
      qrCodeUrl: data.qrCodeUrl || null,
      expiresAt: data.expiresAt?.toDate?.()?.toISOString() || null,
    };

    // Include scheduledRevealAt if present
    if (data.scheduledRevealAt) {
      response.scheduledRevealAt =
        data.scheduledRevealAt.toDate?.()?.toISOString() || null;
    }

    // Only include gender if already revealed
    if (data.isRevealed) {
      response.gender = data.gender;
      response.revealedAt = data.revealedAt?.toDate?.()?.toISOString() || null;
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Error getting cupcake:", error);
    res.status(500).json({ error: "Failed to get cupcake" });
  }
});
