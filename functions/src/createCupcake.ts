import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import Stripe from "stripe";
import { verifyAuth, AuthError } from "./verifyAuth";
import { generateAndStoreQR } from "./generateQR";
import { sendRevealEmail } from "./sendEmail";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const DEMO_MODE = process.env.DEMO_MODE === "true" || !STRIPE_SECRET_KEY;

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

const PRICE_CENTS = 299; // $2.99

// Characters for short code (excluding confusing ones: 0, O, 1, I, L)
const SHORT_CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateShortCode(length = 8): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += SHORT_CODE_CHARS.charAt(
      Math.floor(Math.random() * SHORT_CODE_CHARS.length)
    );
  }
  return code;
}

interface CreateCupcakeRequest {
  gender: "pink" | "blue";
  recipientName: string;
  senderName: string;
  customMessage?: string;
  emailSubject?: string;
  recipientEmail?: string;
  scheduledRevealAt?: string;
  designId?: string;
}

export const createCupcake = functions.https.onRequest(async (req, res) => {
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
    // Verify authentication
    let ownerId: string;
    try {
      ownerId = await verifyAuth(req);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(401).json({ error: err.message });
        return;
      }
      throw err;
    }

    const {
      gender,
      recipientName,
      senderName,
      customMessage,
      emailSubject,
      recipientEmail,
      scheduledRevealAt,
      designId,
    }: CreateCupcakeRequest = req.body;

    // Validate required fields
    if (!gender || !["pink", "blue"].includes(gender)) {
      res.status(400).json({ error: "Invalid gender. Must be 'pink' or 'blue'" });
      return;
    }

    if (!recipientName || recipientName.trim().length === 0) {
      res.status(400).json({ error: "Recipient name is required" });
      return;
    }
    if (recipientName.length > 100) {
      res.status(400).json({ error: "Recipient name is too long (max 100 characters)" });
      return;
    }

    if (!senderName || senderName.trim().length === 0) {
      res.status(400).json({ error: "Sender name is required" });
      return;
    }
    if (senderName.length > 100) {
      res.status(400).json({ error: "Sender name is too long (max 100 characters)" });
      return;
    }

    if (customMessage && customMessage.length > 500) {
      res.status(400).json({ error: "Custom message is too long (max 500 characters)" });
      return;
    }

    if (emailSubject && emailSubject.length > 200) {
      res.status(400).json({ error: "Email subject is too long (max 200 characters)" });
      return;
    }

    // Validate scheduled reveal time if provided
    let scheduledRevealTimestamp: admin.firestore.Timestamp | null = null;
    if (scheduledRevealAt) {
      const scheduledDate = new Date(scheduledRevealAt);
      if (isNaN(scheduledDate.getTime())) {
        res.status(400).json({ error: "Invalid scheduled reveal time" });
        return;
      }
      // Must be at least 5 minutes in the future
      const minTime = Date.now() + 5 * 60 * 1000;
      if (scheduledDate.getTime() < minTime) {
        res.status(400).json({ error: "Scheduled time must be at least 5 minutes in the future" });
        return;
      }
      scheduledRevealTimestamp = admin.firestore.Timestamp.fromDate(scheduledDate);
    }

    // Generate unique short code
    let shortCode = generateShortCode();
    const db = admin.firestore();

    // Ensure uniqueness (retry up to 5 times)
    let attempts = 0;
    while (attempts < 5) {
      const existing = await db
        .collection("cupcakes")
        .where("shortCode", "==", shortCode)
        .limit(1)
        .get();

      if (existing.empty) break;
      shortCode = generateShortCode();
      attempts++;
    }

    if (attempts >= 5) {
      res.status(500).json({ error: "Failed to generate unique code" });
      return;
    }

    // Create Firestore document
    const cupcakeRef = db.collection("cupcakes").doc();
    const cupcakeData: Record<string, unknown> = {
      shortCode,
      ownerId,
      designId: designId || "classic-v1",
      gender,
      recipientName: recipientName.trim(),
      senderName: senderName.trim(),
      customMessage: customMessage?.trim() || "",
      emailSubject: emailSubject?.trim() || `${senderName.trim()} has a surprise for you!`,
      recipientEmail: recipientEmail?.trim().toLowerCase() || "",
      scheduledRevealAt: scheduledRevealTimestamp,
      paymentStatus: "pending",
      stripeSessionId: "",
      isRevealed: false,
      qrCodeUrl: "",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      revealedAt: null,
    };

    await cupcakeRef.set(cupcakeData);

    const baseUrl = process.env.BASE_URL || `https://${req.hostname}`;

    // Demo mode: skip Stripe, mark as completed immediately
    if (DEMO_MODE || !stripe) {
      console.log("DEMO MODE: Skipping Stripe checkout");

      // Generate QR code and send email in demo mode too
      const revealUrl = `${baseUrl}/r/${shortCode}`;
      let qrCodeUrl = "";
      try {
        qrCodeUrl = await generateAndStoreQR(shortCode, revealUrl);
      } catch (err) {
        console.log("Demo mode: QR generation skipped", err);
      }

      await cupcakeRef.update({
        paymentStatus: "completed",
        stripeSessionId: "demo_" + Date.now(),
        qrCodeUrl,
      });

      // Send email if recipient email provided
      if (recipientEmail) {
        try {
          await sendRevealEmail({
            recipientEmail: recipientEmail.trim().toLowerCase(),
            recipientName: recipientName.trim(),
            senderName: senderName.trim(),
            customMessage: customMessage?.trim() || "",
            emailSubject: emailSubject?.trim() || `${senderName.trim()} has a surprise for you!`,
            revealUrl,
            qrCodeUrl,
          });
        } catch (err) {
          console.log("Demo mode: Email send skipped", err);
        }
      }

      res.status(200).json({
        checkoutUrl: `${baseUrl}/success/${shortCode}`,
        shortCode,
        demoMode: true,
      });
      return;
    }

    // Production: Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Virtual Gender Reveal Cupcake",
              description: `A special surprise for ${recipientName.trim()}`,
              images: [`${baseUrl}/assets/logo.svg`],
            },
            unit_amount: PRICE_CENTS,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${baseUrl}/success/${shortCode}`,
      cancel_url: `${baseUrl}/create?cancelled=true`,
      metadata: {
        cupcakeId: cupcakeRef.id,
        shortCode,
      },
    });

    // Update document with Stripe session ID
    await cupcakeRef.update({
      stripeSessionId: session.id,
    });

    res.status(200).json({
      checkoutUrl: session.url,
      shortCode,
    });
  } catch (error) {
    console.error("Error creating cupcake:", error);
    res.status(500).json({ error: "Failed to create cupcake" });
  }
});
