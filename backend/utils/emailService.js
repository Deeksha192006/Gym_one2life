import nodemailer from "nodemailer";
import { generateInvoicePDF } from "./generateInvoice.js";

/**
 * Creates nodemailer transporter using environment variables or standard Gmail SMTP
 */
function createTransporter() {
  const user = process.env.EMAIL_USER || process.env.SMTP_USER || "geetha300497@gmail.com";
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;

  if (!pass) {
    console.warn("⚠️ Email service: EMAIL_PASS not set in .env. Email dispatch skipped.");
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: user,
      pass: pass.replace(/\s+/g, ""), // strip any spaces if user pasted 16-char app password with spaces
    },
  });
}

/**
 * Sends newly created client bill and invoice PDF to target email.
 * - If client provided an email: sends directly to client and CC's geetha300497@gmail.com
 * - If client did not provide an email: sends directly to geetha300497@gmail.com
 */
export async function sendBillNotificationEmail(bill, profilePicBuffer) {
  const gymAdminEmail = process.env.NOTIFICATION_EMAIL || "geetha300497@gmail.com";
  const clientEmail =
    bill.email && typeof bill.email === "string" && bill.email.trim().includes("@")
      ? bill.email.trim()
      : null;

  const toAddress = clientEmail || gymAdminEmail;
  const ccAddress = clientEmail ? gymAdminEmail : undefined;

  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log(
        `ℹ️ Bill created for ${bill.client} (${bill.memberId}), but email was not sent because EMAIL_PASS is not configured in backend/.env.`
      );
      return { success: false, reason: "Credentials not configured" };
    }

    // Generate invoice PDF attachment
    let pdfBuffer = null;
    try {
      pdfBuffer = await generateInvoicePDF(bill, profilePicBuffer);
    } catch (pdfErr) {
      console.error("⚠️ Failed to generate invoice PDF for email attachment:", pdfErr);
    }

    const price = Number(bill.price) || 0;
    const admission = Number(bill.admissionCharges) || 0;
    const discount = Number(bill.discountAmount) || 0;
    const paid = Number(bill.amountPaid) || 0;
    const balance = Number(bill.balance) || 0;

    const isClientRecipient = Boolean(clientEmail);
    const subject = isClientRecipient
      ? `🧾 One2lifestyle fitness studio - Your Membership Invoice (${bill.memberId || "Member"})`
      : `🧾 New Client Bill Saved: ${bill.client} (ID: ${bill.memberId})`;

    const greeting = isClientRecipient
      ? `Dear <strong style="color: #111827; text-transform: capitalize;">${bill.client || "Member"}</strong>,`
      : `Hello Admin,`;

    const introText = isClientRecipient
      ? `Thank you for joining <strong>One2lifestyle fitness studio</strong>! Your registration is confirmed. Here is the summary of your membership and payment:`
      : `A new client bill has been successfully created in the system. Here are the details:`;

    const mailOptions = {
      from: `"One2lifestyle fitness studio" <${process.env.EMAIL_USER || "geetha300497@gmail.com"}>`,
      to: toAddress,
      cc: ccAddress,
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
          <div style="background-color: #f59e0b; padding: 22px; text-align: center; color: #ffffff;">
            <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: 0.5px;">ONE2LIFESTYLE FITNESS STUDIO</h1>
            <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.95;">Official Membership Invoice & Receipt</p>
          </div>
          
          <div style="padding: 24px; background-color: #ffffff;">
            <p style="font-size: 15px; color: #374151; margin-top: 0;">
              ${greeting}
            </p>
            <p style="font-size: 14px; color: #4b5563; line-height: 1.5;">
              ${introText}
            </p>
            
            <table style="width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 14px;">
              <tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563; width: 40%;">Member ID</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #d97706;">${bill.memberId || "-"}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Client Name</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827; text-transform: capitalize;">${bill.client || "-"}</td>
              </tr>
              <tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Contact Number</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">${bill.contactNumber || "-"}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Package Selected</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">${bill.package || "-"}</td>
              </tr>
              <tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Joining Date</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">${bill.joiningDate || "-"}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Expiry Date</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">${bill.endDate || "-"}</td>
              </tr>
              <tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Package Price</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">₹${price}</td>
              </tr>
              ${
                admission > 0
                  ? `<tr>
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Admission Charges</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">₹${admission}</td>
              </tr>`
                  : ""
              }
              ${
                discount > 0
                  ? `<tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Discount</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">₹${discount}</td>
              </tr>`
                  : ""
              }
              <tr style="background-color: #ecfdf5;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #047857;">Amount Paid</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #047857; font-weight: bold;">₹${paid} (${bill.initialPaymentMode || "Cash"})</td>
              </tr>
              <tr style="background-color: ${balance > 0 ? "#fef2f2" : "#f9fafb"};">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: ${balance > 0 ? "#b91c1c" : "#4b5563"};">Balance Due</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: ${balance > 0 ? "#b91c1c" : "#111827"}; font-weight: bold;">₹${balance}</td>
              </tr>
            </table>

            <p style="font-size: 13px; color: #4b5563; margin-top: 18px; line-height: 1.4;">
              📎 <strong>Attached Invoice:</strong> The official tax invoice PDF is attached to this email. You can download and keep it for your records.
            </p>

            <div style="margin-top: 24px; padding: 14px; background-color: #fffbeb; border-left: 4px solid #f59e0b; border-radius: 4px;">
              <p style="margin: 0; font-size: 12px; color: #92400e;">
                For any support or query, please contact <strong>One2lifestyle fitness studio</strong> at <strong>97907 10332</strong> or email <strong>geetha300497@gmail.com</strong>.
              </p>
            </div>
          </div>
          
          <div style="background-color: #f3f4f6; padding: 14px; text-align: center; font-size: 12px; color: #9ca3af;">
            One2lifestyle fitness studio • Fitness • Health • Community
          </div>
        </div>
      `,
      attachments: pdfBuffer
        ? [
            {
              filename: `Invoice_${bill.memberId || "bill"}.pdf`,
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ]
        : [],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(
      `✅ Invoice email sent to ${toAddress}${ccAddress ? ` (CC: ${ccAddress})` : ""} (Message ID: ${info.messageId})`
    );
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Error sending invoice email:", error.message);
    return { success: false, error: error.message };
  }
}
