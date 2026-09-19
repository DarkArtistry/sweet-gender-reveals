import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";
import { sendRevealEmail } from "./sendEmail";
import { generateAndStoreQR } from "./generateQR";
import { db } from "./db";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).send("Method not allowed");
    return;
  }

  if (!stripe) {
    console.error("Stripe not configured");
    res.status(500).send("Stripe not configured");
    return;
  }

  if (!endpointSecret) {
    console.error("Webhook secret not configured");
    res.status(500).send("Webhook secret not configured");
    return;
  }

  const sig = req.headers["stripe-signature"];

  if (!sig) {
    res.status(400).send("Missing stripe-signature header");
    return;
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      sig,
      endpointSecret
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    res.status(400).send(`Webhook Error: ${(err as Error).message}`);
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const cupcakeId = session.metadata?.cupcakeId;
      const shortCode = session.metadata?.shortCode;

      if (!cupcakeId || !shortCode) {
        console.error("Missing metadata in session:", session.id);
        res.status(400).send("Missing metadata");
        return;
      }

      const cupcakeRef = db.collection("cupcakes").doc(cupcakeId);
      const cupcakeDoc = await cupcakeRef.get();

      if (!cupcakeDoc.exists) {
        console.error("Cupcake not found:", cupcakeId);
        res.status(404).send("Cupcake not found");
        return;
      }

      const cupcakeData = cupcakeDoc.data()!;

      // Idempotency check: skip if already completed
      if (cupcakeData.paymentStatus === "completed") {
        console.log(`Cupcake ${shortCode} already completed, skipping`);
        res.status(200).json({ received: true });
        return;
      }

      // Use Firebase hosting URL
      const baseUrl = process.env.BASE_URL || "https://sweet-gender-reveals-6032c.web.app";
      const revealUrl = `${baseUrl}/r/${shortCode}`;

      // CRITICAL: Mark payment as completed FIRST, before QR/email
      await cupcakeRef.update({
        paymentStatus: "completed",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Generate QR code (non-critical — wrapped separately)
      let qrCodeUrl = "";
      try {
        qrCodeUrl = await generateAndStoreQR(shortCode, revealUrl);
        await cupcakeRef.update({ qrCodeUrl });
      } catch (err) {
        console.error("QR generation failed (non-critical):", err);
      }

      // Send reveal link to customer's own email
      const customerEmail = cupcakeData.customerEmail;
      if (customerEmail) {
        try {
          await sendRevealEmail({
            recipientEmail: customerEmail,
            senderName: cupcakeData.senderName,
            customMessage: cupcakeData.customMessage,
            emailSubject: "Your gender reveal link is ready!",
            revealUrl,
            qrCodeUrl,
          });
        } catch (err) {
          console.error("Email send failed (non-critical):", err);
        }
      }

      console.log(`Payment completed for cupcake ${shortCode}`);
    } catch (error) {
      console.error("Error processing webhook:", error);
      // Return 500 so Stripe retries if the critical payment update failed
      res.status(500).send("Webhook processing error");
      return;
    }
  }

  res.status(200).json({ received: true });
});
