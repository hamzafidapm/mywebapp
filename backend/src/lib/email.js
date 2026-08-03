const FROM = process.env.EMAIL_FROM || "Sablefire <reservations@sablefire.com>";
const API_KEY = process.env.EMAIL_API_KEY || "";
const PROVIDER = (process.env.EMAIL_PROVIDER || "resend").toLowerCase();

let resendClient = null;
function getResendClient() {
  if (!resendClient) {
    const { Resend } = require("resend");
    resendClient = new Resend(API_KEY);
  }
  return resendClient;
}

async function sendViaResend({ to, subject, html }) {
  const client = getResendClient();
  const { error } = await client.emails.send({ from: FROM, to, subject, html });
  if (error) throw new Error(error.message || "Resend send failed");
}

async function sendViaSendGrid({ to, subject, html }) {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: FROM },
      subject,
      content: [{ type: "text/html", value: html }]
    })
  });
  if (!res.ok) throw new Error(`SendGrid send failed: ${res.status} ${await res.text()}`);
}

/**
 * Sends an email, or logs it to the console in dev when no EMAIL_API_KEY is set
 * so the reservation/contact flows work end-to-end without real credentials.
 */
async function sendEmail({ to, subject, html }) {
  if (!API_KEY) {
    console.log(`[email:dev-mode] to=${to} subject="${subject}"\n${html}\n`);
    return { simulated: true };
  }
  if (PROVIDER === "sendgrid") {
    await sendViaSendGrid({ to, subject, html });
  } else {
    await sendViaResend({ to, subject, html });
  }
  return { simulated: false };
}

function reservationConfirmationEmail(r) {
  const dateStr = new Date(r.date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  return {
    to: r.email,
    subject: `Sablefire — your table for ${dateStr} is ${r.status === "CONFIRMED" ? "confirmed" : "held"}`,
    html: `
      <div style="font-family:Georgia,serif;background:#0E0C0B;color:#EDE6DA;padding:32px">
        <h1 style="color:#E3C173;font-weight:400">Your table is ${r.status === "CONFIRMED" ? "confirmed" : "held"}.</h1>
        <p>Hi ${r.customerName},</p>
        <p><strong>${dateStr}</strong> at <strong>${r.timeSlot}</strong> for <strong>${r.partySize}</strong> guest(s).</p>
        ${r.specialRequests ? `<p>Notes: ${r.specialRequests}</p>` : ""}
        <p>Status: ${r.status}</p>
        <p style="color:#9C8B6A;font-size:12px">114 S Jackson St, Seattle, WA 98104 · +1 (206) 555-0142</p>
      </div>
    `
  };
}

function contactNotificationEmail(msg) {
  const owner = process.env.OWNER_NOTIFY_EMAIL || "hello@sablefire.com";
  return {
    to: owner,
    subject: `New contact message from ${msg.name}`,
    html: `
      <div style="font-family:Georgia,serif">
        <h2>New message via sablefire.com</h2>
        <p><strong>From:</strong> ${msg.name} &lt;${msg.email}&gt;</p>
        <p>${msg.message}</p>
      </div>
    `
  };
}

module.exports = { sendEmail, reservationConfirmationEmail, contactNotificationEmail };
