import { Resend } from "resend";
import type { SiteSettings } from "./cms-types";

export async function sendQuoteEmails({
  site,
  quote,
}: {
  site: SiteSettings;
  quote: {
    customerType: "residential" | "commercial";
    firstName: string;
    lastName: string;
    email: string;
    service: string;
  };
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const resend = new Resend(apiKey);
  const from = process.env.EMAIL_FROM || `${site.businessName} <onboarding@resend.dev>`;

  // 1. Business notification email
  const notifyTo = site.notificationEmail || site.email;
  await resend.emails.send({
    from,
    to: notifyTo,
    replyTo: quote.email,
    subject: `New quote request — ${quote.service} — ${quote.firstName} ${quote.lastName}`,
    html: `
      <div style="font-family: sans-serif; color: #071312; max-width: 560px;">
        <h2 style="color: #1C6BCF; margin-bottom: 12px;">New Quote Request</h2>
        <p><strong>Customer Type:</strong> ${quote.customerType}</p>
        <p><strong>Name:</strong> ${quote.firstName} ${quote.lastName}</p>
        <p><strong>Email:</strong> ${quote.email}</p>
        <p><strong>Service:</strong> ${quote.service}</p>
        <hr style="border: none; border-top: 1px solid #E9EDF2; margin: 20px 0;" />
        <p style="font-size: 12px; color: #5E6870;">Submitted via ${site.businessName} website quote form.</p>
      </div>
    `,
  });

  // 2. Optional customer confirmation email
  if (site.sendCustomerConfirmation) {
    await resend.emails.send({
      from,
      to: quote.email,
      subject:
        site.customerConfirmationSubject ||
        `We received your quote request — ${site.businessName}`,
      html: `
        <div style="font-family: sans-serif; color: #071312; max-width: 560px;">
          <h2 style="color: #1C6BCF;">Thanks, ${quote.firstName}!</h2>
          <p>${site.customerConfirmationBody}</p>
          <p style="margin-top: 16px;"><strong>Requested service:</strong> ${quote.service} (${quote.customerType})</p>
          <p style="margin-top: 16px; font-size: 13px; color: #5E6870;">
            Need immediate help? Call us at <a href="tel:${site.phoneTel}">${site.phoneDisplay}</a>.
          </p>
        </div>
      `,
    });
  }

  return { sent: true };
}
