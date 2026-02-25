import * as admin from "firebase-admin";
import * as QRCode from "qrcode";

export async function generateAndStoreQR(
  shortCode: string,
  revealUrl: string
): Promise<string> {
  // Generate QR code as buffer
  const qrBuffer = await QRCode.toBuffer(revealUrl, {
    type: "png",
    width: 300,
    margin: 2,
    color: {
      dark: "#d63384",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });

  // Upload to Firebase Storage
  const bucket = admin.storage().bucket();
  const filename = `qrcodes/${shortCode}.png`;
  const file = bucket.file(filename);

  await file.save(qrBuffer, {
    metadata: {
      contentType: "image/png",
      cacheControl: "public, max-age=31536000",
    },
  });

  // Make the file publicly accessible
  await file.makePublic();

  // Get the public URL
  const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filename}`;

  console.log(`QR code generated for ${shortCode}: ${publicUrl}`);

  return publicUrl;
}
