// server/src/lib/mailer.ts
// Thin nodemailer wrapper. Unlike JWT_SECRET/PII_ENCRYPTION_KEY, this does
// NOT fail-fast at startup - an unconfigured or unreachable mail server
// shouldn't block the whole app or the grievance feature itself. Instead,
// sendMail() becomes a no-op that reports failure, and callers are expected
// to record that failure (see GrievanceNotification) rather than pretend
// the email went out.
import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

const isConfigured = !!(SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS && SMTP_FROM);

if (!isConfigured) {
  console.warn(
    "[mailer] SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM not fully set in server/.env - " +
    "emails will be recorded but not actually sent. See server/.env.example."
  );
}

const transporter = isConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

export interface SendMailInput {
  to: string[];
  cc?: string[];
  subject: string;
  text: string;
}

export interface SendMailResult {
  success: boolean;
  errorMessage?: string;
}

export const sendMail = async ({ to, cc, subject, text }: SendMailInput): Promise<SendMailResult> => {
  if (to.length === 0) {
    return { success: false, errorMessage: "No recipients resolved for this notification" };
  }
  if (!transporter) {
    return { success: false, errorMessage: "SMTP not configured" };
  }
  try {
    await transporter.sendMail({
      from: SMTP_FROM,
      to: to.join(", "),
      cc: cc && cc.length > 0 ? cc.join(", ") : undefined,
      subject,
      text,
    });
    return { success: true };
  } catch (error: any) {
    console.error("[mailer] Failed to send email:", error);
    return { success: false, errorMessage: error?.message || "Unknown error sending email" };
  }
};
