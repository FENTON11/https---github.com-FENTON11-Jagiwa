import { Resend } from "resend";

export async function sendPasswordResetEmail(to: string, url: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    throw new Error(
      "Password reset email requires RESEND_API_KEY and RESEND_FROM_EMAIL.",
    );
  }

  const resend = new Resend(apiKey);
  const safeUrl = url
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const { error } = await resend.emails.send({
    from,
    to,
    subject: "Reset your Jagiwa password",
    text: `Use this link to reset your Jagiwa password: ${url}\n\nIf you did not request a password reset, you can ignore this email.`,
    html: `<p>We received a request to reset your Jagiwa password.</p><p><a href="${safeUrl}">Reset your password</a></p><p>If you did not request a password reset, you can ignore this email.</p>`,
  });

  if (error) {
    throw new Error(`Unable to send password reset email: ${error.message}`);
  }
}