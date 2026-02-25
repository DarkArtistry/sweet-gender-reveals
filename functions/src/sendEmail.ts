import sgMail from "@sendgrid/mail";

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || "";
const DEMO_MODE = process.env.DEMO_MODE === "true" || !SENDGRID_API_KEY;

if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

interface SendEmailParams {
  recipientEmail: string;
  recipientName: string;
  senderName: string;
  customMessage: string;
  emailSubject: string;
  revealUrl: string;
  qrCodeUrl: string;
}

// HTML-escape user-provided content to prevent XSS in emails
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendRevealEmail(params: SendEmailParams): Promise<void> {
  const {
    recipientEmail,
    recipientName,
    senderName,
    customMessage,
    emailSubject,
    revealUrl,
    qrCodeUrl,
  } = params;

  // Skip email in demo mode
  if (DEMO_MODE) {
    console.log("DEMO MODE: Skipping email send to", recipientEmail);
    console.log("Reveal URL:", revealUrl);
    return;
  }

  // Escape user-provided content
  const safeRecipientName = escapeHtml(recipientName);
  const safeSenderName = escapeHtml(senderName);
  const safeCustomMessage = escapeHtml(customMessage);

  const templateId = process.env.SENDGRID_TEMPLATE_ID;

  if (templateId) {
    // Use dynamic template if available
    const msg = {
      to: recipientEmail,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || "noreply@sweetgenderreveals.com",
        name: "Sweet Gender Reveals",
      },
      subject: emailSubject,
      templateId,
      dynamicTemplateData: {
        recipientName: safeRecipientName,
        senderName: safeSenderName,
        customMessage: safeCustomMessage,
        revealUrl,
        qrCodeUrl,
      },
    };

    await sgMail.send(msg);
  } else {
    // Fallback to plain HTML email
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You Have a Special Surprise!</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fff5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td style="text-align: center; padding: 40px 20px;">
        <h1 style="color: #d63384; margin: 0 0 10px; font-size: 28px;">Hey ${safeRecipientName}!</h1>
        <p style="color: #666; font-size: 18px; margin: 0;">${safeSenderName} has a sweet surprise for you!</p>
      </td>
    </tr>
    ${safeCustomMessage ? `
    <tr>
      <td style="background: white; border-radius: 16px; padding: 30px; margin: 20px 0; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
        <p style="color: #444; font-size: 16px; line-height: 1.6; margin: 0; font-style: italic; text-align: center;">
          "${safeCustomMessage}"
        </p>
      </td>
    </tr>
    ` : ""}
    <tr>
      <td style="text-align: center; padding: 30px 20px;">
        <a href="${revealUrl}" style="display: inline-block; background: linear-gradient(135deg, #d63384, #6f42c1); color: white; text-decoration: none; padding: 16px 48px; border-radius: 50px; font-size: 18px; font-weight: 600; box-shadow: 0 4px 15px rgba(214, 51, 132, 0.4);">
          Scratch to Reveal!
        </a>
      </td>
    </tr>
    <tr>
      <td style="text-align: center; padding: 20px;">
        <p style="color: #888; font-size: 14px; margin: 0 0 15px;">Or scan this QR code:</p>
        <img src="${qrCodeUrl}" alt="QR Code" width="150" height="150" style="border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
      </td>
    </tr>
    <tr>
      <td style="text-align: center; padding: 30px 20px; border-top: 1px solid #eee;">
        <p style="color: #aaa; font-size: 12px; margin: 0;">
          Made with love by <a href="https://sweetgenderreveals.com" style="color: #d63384; text-decoration: none;">Sweet Gender Reveals</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();

    const textContent = `
Hey ${recipientName}!

${senderName} has a sweet surprise for you!

${customMessage ? `"${customMessage}"\n\n` : ""}Click here to scratch and reveal: ${revealUrl}

Made with love by Sweet Gender Reveals
    `.trim();

    const msg = {
      to: recipientEmail,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || "noreply@sweetgenderreveals.com",
        name: "Sweet Gender Reveals",
      },
      subject: emailSubject,
      text: textContent,
      html: htmlContent,
    };

    await sgMail.send(msg);
  }

  console.log(`Email sent to ${recipientEmail}`);
}
