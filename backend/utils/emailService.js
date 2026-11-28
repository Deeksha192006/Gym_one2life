import nodemailer from "nodemailer";
import { generateInvoicePDF } from "./generateInvoice.js";

/**
 * Creates nodemailer transporter using environment variables or standard Gmail SMTP
 */
function createTransporter() {
  const user = process.env.EMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;

  if (!user || !pass) {
    console.warn("⚠️ Email service: EMAIL_USER or EMAIL_PASS not set in .env. Email dispatch skipped.");
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: user,
      pass: pass,
    },
  });
}

/**
 * Sends newly created client bill and invoice PDF to target email
 * Default destination: geetha300497@gmail.com
 */
export async function sendBillNotificationEmail(bill, profilePicBuffer) {
  const recipient = process.env.NOTIFICATION_EMAIL || "geetha300497@gmail.com";

  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log(`ℹ️ Bill created for ${bill.client} (${bill.memberId}), but email was not sent because EMAIL_USER / EMAIL_PASS is not yet configured in backend/.env.`);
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

    const mailOptions = {
      from: `"One Life Fitness Studio" <${process.env.EMAIL_USER || "noreply@onelife.com"}>`,
      to: recipient,
      subject: `🧾 New Client Bill Saved: ${bill.client} (ID: ${bill.memberId})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
          <div style="background-color: #f59e0b; padding: 20px; text-align: center; color: #ffffff;">
            <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: 0.5px;">ONE LIFE FITNESS STUDIO</h1>
            <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">New Client Registration & Billing Notification</p>
          </div>
          
          <div style="padding: 24px; background-color: #ffffff;">
            <p style="font-size: 15px; color: #374151; margin-top: 0;">
              Hello, a new client bill has been successfully created in the system. Here are the details:
            </p>
            
            <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
              <tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563; width: 40%;">Member ID</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827; font-weight: bold; color: #d97706;">${bill.memberId || "-"}</td>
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
              <tr>
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Admission Charges</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">₹${admission}</td>
              </tr>
              <tr style="background-color: #f9fafb;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #4b5563;">Discount</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #111827;">₹${discount}</td>
              </tr>
              <tr style="background-color: #ecfdf5;">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #047857;">Amount Paid</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #047857; font-weight: bold;">₹${paid} (${bill.initialPaymentMode || "Cash"})</td>
              </tr>
              <tr style="background-color: ${balance > 0 ? "#fef2f2" : "#f9fafb"};">
                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: ${balance > 0 ? "#b91c1c" : "#4b5563"};">Balance Due</td>
                <td style="padding: 10px; border: 1px solid #e5e7eb; color: ${balance > 0 ? "#b91c1c" : "#111827"}; font-weight: bold;">₹${balance}</td>
              </tr>
            </table>

            <p style="font-size: 13px; color: #6b7280; margin-top: 20px;">
              📎 The official invoice PDF is attached to this email for your records.
            </p>
          </div>
          
          <div style="background-color: #f3f4f6; padding: 12px; text-align: center; font-size: 12px; color: #9ca3af;">
            One Life Fitness Studio • Official Gym Management System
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
    console.log(`✅ Invoice email sent to ${recipient} (Message ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Error sending invoice email:", error.message);
    return { success: false, error: error.message };
  }
}
