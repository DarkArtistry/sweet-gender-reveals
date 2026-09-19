import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { verifyAuth, AuthError } from "./verifyAuth";
import { db } from "./db";

interface UpdateCupcakeRequest {
  customMessage?: string;
  recipientEmail?: string;
  scheduledRevealAt?: string | null;
}

export const updateCupcake = functions.https.onRequest(async (req, res) => {
  // Handle CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "PATCH, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "PATCH") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    let uid: string;
    try {
      uid = await verifyAuth(req);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(401).json({ error: err.message });
        return;
      }
      throw err;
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
    const data = cupcakeDoc.data();

    // Verify ownership
    if (data.ownerId !== uid) {
      res.status(403).json({ error: "Not authorized to update this cupcake" });
      return;
    }

    // Cannot update if already revealed
    if (data.isRevealed) {
      res.status(400).json({ error: "Cannot update a revealed cupcake" });
      return;
    }

    const { customMessage, recipientEmail, scheduledRevealAt }: UpdateCupcakeRequest =
      req.body;

    const updates: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (customMessage !== undefined) {
      updates.customMessage = (customMessage ?? "").trim();
    }

    if (recipientEmail !== undefined) {
      updates.recipientEmail = (recipientEmail ?? "").trim().toLowerCase();
    }

    if (scheduledRevealAt !== undefined) {
      if (scheduledRevealAt === null) {
        updates.scheduledRevealAt = null;
      } else {
        const date = new Date(scheduledRevealAt);
        if (isNaN(date.getTime())) {
          res.status(400).json({ error: "Invalid scheduled reveal time" });
          return;
        }
        const minTime = Date.now() + 5 * 60 * 1000;
        if (date.getTime() < minTime) {
          res
            .status(400)
            .json({ error: "Scheduled time must be at least 5 minutes in the future" });
          return;
        }
        updates.scheduledRevealAt = admin.firestore.Timestamp.fromDate(date);
      }
    }

    const cupcakeRef = db.collection("cupcakes").doc(cupcakeDoc.id);
    await cupcakeRef.update(updates);

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error updating cupcake:", error);
    res.status(500).json({ error: "Failed to update cupcake" });
  }
});
