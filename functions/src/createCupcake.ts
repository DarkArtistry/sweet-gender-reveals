import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import Stripe from "stripe";
import { verifyAuth, AuthError } from "./verifyAuth";
import { generateAndStoreQR } from "./generateQR";
import { sendRevealEmail } from "./sendEmail";
import { db } from "./db";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const DEMO_MODE = process.env.DEMO_MODE === "true" || !STRIPE_SECRET_KEY;

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

const SINGLE_PRICE_CENTS = 999; // $9.99
const TWINS_PRICE_CENTS = 1299; // $12.99

type Gender = "pink" | "blue" | "twin-pink" | "twin-blue" | "twin-mixed";
const VALID_GENDERS: Gender[] = ["pink", "blue", "twin-pink", "twin-blue", "twin-mixed"];
const TWIN_GENDERS: Gender[] = ["twin-pink", "twin-blue", "twin-mixed"];

function generateSlug(lastName: string): string {
  const sanitized = lastName.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!sanitized) throw new Error("Invalid last name");
  return `baby${sanitized}`;
}

interface CreateCupcakeRequest {
  gender: Gender;
  lastName: string;
  senderName: string;
  customMessage?: string;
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
      lastName,
      senderName,
      customMessage,
      scheduledRevealAt,
      designId,
    }: CreateCupcakeRequest = req.body;

    // Validate required fields
    if (!gender || !VALID_GENDERS.includes(gender)) {
      res.status(400).json({ error: "Invalid gender selection" });
      return;
    }

    if (!lastName || lastName.trim().length === 0) {
      res.status(400).json({ error: "Last name is required" });
      return;
    }
    if (lastName.length > 50) {
      res.status(400).json({ error: "Last name is too long (max 50 characters)" });
      return;
    }

    if (!senderName || senderName.trim().length === 0) {
      res.status(400).json({ error: "Your name is required" });
      return;
    }
    if (senderName.length > 100) {
      res.status(400).json({ error: "Your name is too long (max 100 characters)" });
      return;
    }

    if (customMessage && customMessage.length > 500) {
      res.status(400).json({ error: "Custom message is too long (max 500 characters)" });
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

    // Generate personalized slug from last name
    let shortCode: string;
    try {
      shortCode = generateSlug(lastName.trim());
    } catch {
      res.status(400).json({ error: "Invalid last name — must contain at least one letter or number" });
      return;
    }

    // Ensure uniqueness (try base slug, then slug2, slug3, etc.)
    const baseSlug = shortCode;
    let suffix = 0;
    let attempts = 0;
    while (attempts < 20) {
      const candidate = suffix === 0 ? baseSlug : `${baseSlug}${suffix}`;
      const existing = await db
        .collection("cupcakes")
        .where("shortCode", "==", candidate)
        .limit(1)
        .get();

      if (existing.empty) {
        shortCode = candidate;
        break;
      }
      suffix++;
      attempts++;
    }

    if (attempts >= 20) {
      res.status(500).json({ error: "Failed to generate unique link" });
      return;
    }

    // Get customer email from Firebase Auth
    let customerEmail = "";
    try {
      const userRecord = await admin.auth().getUser(ownerId);
      customerEmail = userRecord.email || "";
    } catch (err) {
      console.error("Could not fetch user email:", err);
    }

    // Calculate price based on gender type
    const isTwins = TWIN_GENDERS.includes(gender);
    const priceCents = isTwins ? TWINS_PRICE_CENTS : SINGLE_PRICE_CENTS;

    // Expiry: 30 days from now
    const expiresAt = admin.firestore.Timestamp.fromDate(
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    );

    // Create Firestore document
    const cupcakeRef = db.collection("cupcakes").doc();
    const cupcakeData: Record<string, unknown> = {
      shortCode,
      ownerId,
      designId: designId || "classic-v1",
      gender,
      lastName: lastName.trim(),
      senderName: senderName.trim(),
      customMessage: customMessage?.trim() || "",
      customerEmail,
      scheduledRevealAt: scheduledRevealTimestamp,
      expiresAt,
      paymentStatus: "pending",
      stripeSessionId: "",
      isRevealed: false,
      qrCodeUrl: "",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      revealedAt: null,
    };

    await cupcakeRef.set(cupcakeData);

    // Use Firebase hosting URL — NOT the custom domain (GoDaddy doesn't route subpaths)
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

      // Send link to customer's own email
      if (customerEmail) {
        try {
          await sendRevealEmail({
            recipientEmail: customerEmail,
            senderName: senderName.trim(),
            customMessage: customMessage?.trim() || "",
            emailSubject: "Your gender reveal link is ready!",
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

    // Determine product name
    const productName = isTwins
      ? "Virtual Gender Reveal Cupcake — Twins"
      : "Virtual Gender Reveal Cupcake";

    // Production: Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: productName,
              description: `A sweet gender reveal from ${senderName.trim()}`,
              images: [`${baseUrl}/assets/Sweet-Gender-Reveals-Logo.png`],
            },
            unit_amount: priceCents,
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
