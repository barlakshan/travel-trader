import nodemailer from "nodemailer";

const {
  SMTP_HOST,
  SMTP_PORT = "587",
  SMTP_USER,
  SMTP_PASS,
  MAIL_FROM,
  ADMIN_EMAIL,
  SITE_NAME = "Travel Trader",
} = process.env;

const configured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const transport = configured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

if (!configured) {
  console.warn(
    "[mail] SMTP is not configured: emails will be printed to the console instead of sent. See .env.example."
  );
}

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const layout = (title, body) => `<!DOCTYPE html>
<html><body style="margin:0;background:#f2f6f7;font-family:Arial,Helvetica,sans-serif;color:#10282c">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden">
      <tr><td style="background:#001e23;color:#42a8bb;padding:20px 28px;font-size:22px;font-weight:bold">${esc(SITE_NAME)}</td></tr>
      <tr><td style="padding:28px">
        <h1 style="margin:0 0 16px;font-size:22px;color:#001e23">${title}</h1>
        ${body}
      </td></tr>
      <tr><td style="background:#f2f6f7;padding:16px 28px;font-size:12px;color:#5b6d70">
        You received this email because a tour was requested on ${esc(SITE_NAME)}.
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

const detailsTable = (b) => {
  const rows = [
    ["Reference", b.id.slice(0, 8).toUpperCase()],
    ["Tour", b.destinationName],
    ["Travel date", b.date],
    ["Travellers", b.travelers],
    ["Name", b.name],
    ["Email", b.email],
    ["Phone", b.phone || "-"],
    ["Notes", b.message || "-"],
  ];
  return `<table cellpadding="8" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px">
    ${rows
      .map(
        ([k, v]) =>
          `<tr><td style="border-bottom:1px solid #e3eaeb;color:#5b6d70;width:130px">${k}</td><td style="border-bottom:1px solid #e3eaeb">${esc(v)}</td></tr>`
      )
      .join("")}
  </table>`;
};

async function send({ to, subject, html }) {
  if (!to) return false;
  if (!transport) {
    console.log(`\n[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n`);
    return false;
  }
  try {
    await transport.sendMail({ from: MAIL_FROM || SMTP_USER, to, subject, html });
    return true;
  } catch (err) {
    console.error(`[mail] Failed to send "${subject}" to ${to}:`, err.message);
    return false;
  }
}

const first = (name) => esc(String(name).split(" ")[0]);

export const mail = {
  // To the customer, right after they submit the form.
  bookingReceived: (b) =>
    send({
      to: b.email,
      subject: `We received your ${b.destinationName} tour request`,
      html: layout(
        `Thanks, ${first(b.name)}!`,
        `<p>We've received your booking request. Our team will review it and send you a confirmation shortly.</p>
         ${detailsTable(b)}`
      ),
    }),

  // To the agency, so new requests don't go unnoticed.
  newBookingAlert: (b) =>
    send({
      to: ADMIN_EMAIL,
      subject: `New booking request: ${b.destinationName} on ${b.date}`,
      html: layout("New booking request", `${detailsTable(b)}<p>Open the admin dashboard to confirm or cancel it.</p>`),
    }),

  // To the customer, when an admin clicks "Confirm".
  bookingConfirmed: (b) =>
    send({
      to: b.email,
      subject: `Your ${b.destinationName} tour is confirmed`,
      html: layout(
        `Your tour is confirmed 🎉`,
        `<p>Hi ${first(b.name)}, great news: your booking is <strong style="color:#00a189">confirmed</strong>.</p>
         ${detailsTable(b)}
         ${b.adminNote ? `<p><strong>Message from our team:</strong><br>${esc(b.adminNote).replace(/\n/g, "<br>")}</p>` : ""}
         <p>Reply to this email if you have any questions. We look forward to travelling with you!</p>`
      ),
    }),

  // To the customer, when an admin edits the booking details and ticks "Email the customer".
  bookingUpdated: (b) =>
    send({
      to: b.email,
      subject: `Your ${b.destinationName} booking was updated`,
      html: layout(
        "Your booking details changed",
        `<p>Hi ${first(b.name)}, we've updated your booking. Here are the latest details:</p>
         ${detailsTable(b)}
         <p>Status: <strong>${esc(b.status)}</strong></p>
         <p>If anything looks wrong, just reply to this email.</p>`
      ),
    }),

  // To the customer, when an admin clicks "Cancel".
  bookingCancelled: (b) =>
    send({
      to: b.email,
      subject: `Update on your ${b.destinationName} tour request`,
      html: layout(
        "About your booking",
        `<p>Hi ${first(b.name)}, unfortunately we can't accommodate this booking.</p>
         ${detailsTable(b)}
         ${b.adminNote ? `<p><strong>Message from our team:</strong><br>${esc(b.adminNote).replace(/\n/g, "<br>")}</p>` : ""}
         <p>Reply to this email and we'll help you find another date or tour.</p>`
      ),
    }),
};
