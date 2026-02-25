import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { verifyAuth, AuthError } from "./verifyAuth";

export const getUserCupcakes = functions.https.onRequest(async (req, res) => {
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

    const db = admin.firestore();
    const snapshot = await db
      .collection("cupcakes")
      .where("ownerId", "==", uid)
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();

    const cupcakes = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        shortCode: data.shortCode,
        designId: data.designId || "classic-v1",
        recipientName: data.recipientName,
        senderName: data.senderName,
        customMessage: data.customMessage,
        recipientEmail: data.recipientEmail || null,
        gender: data.gender,
        isRevealed: data.isRevealed,
        paymentStatus: data.paymentStatus,
        qrCodeUrl: data.qrCodeUrl || null,
        scheduledRevealAt: data.scheduledRevealAt?.toDate?.()?.toISOString() || null,
        revealedAt: data.revealedAt?.toDate?.()?.toISOString() || null,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
      };
    });

    res.status(200).json(cupcakes);
  } catch (error) {
    console.error("Error getting user cupcakes:", error);
    res.status(500).json({ error: "Failed to get cupcakes" });
  }
});
