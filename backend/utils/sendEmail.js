// backend/utils/sendEmail.js   (ES module, matches your "import" style)
// Sends real emails through Brevo's HTTPS API (port 443).
// Works on Render's free tier, where normal SMTP (Nodemailer + Gmail) is blocked.
// Needs Node 18+ (built-in fetch).
//
// Environment variables (.env):
//   BREVO_API_KEY    API key from Brevo (SMTP & API > API Keys)
//   EMAIL_FROM       the sender address you verified in Brevo (Senders & IP)
//   EMAIL_FROM_NAME  optional, default "Habesha Restaurant"
//   ADMIN_EMAIL      the inbox that receives customer messages

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const oneLine = (value = '') => String(value).replace(/[\r\n]+/g, ' ').trim();

// Never throws: a failed email must not break sign-up or the contact form.
export const sendEmail = async ({ to, subject, html, text, replyTo }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_FROM;
  const senderName = process.env.EMAIL_FROM_NAME || 'Habesha Restaurant';

  if (!apiKey || !senderEmail || !to) {
    console.warn(`Email skipped (not configured): ${subject}`);
    return { sent: false, reason: 'not_configured' };
  }

  try {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: to }],
        subject: oneLine(subject),
        htmlContent: html,
        textContent: text,
        ...(replyTo ? { replyTo: { email: replyTo.email, name: replyTo.name } } : {})
      })
    });

    if (!response.ok) {
      console.error('Brevo error:', response.status, await response.text());
      return { sent: false, reason: 'provider_error' };
    }
    return { sent: true };
  } catch (error) {
    console.error('Email request failed:', error);
    return { sent: false, reason: 'network_error' };
  }
};

// Call after a new account is created. Do not await it.
export const sendWelcomeEmail = ({ name, email }) =>
  sendEmail({
    to: email,
    subject: 'Welcome to Habesha Restaurant',
    text: `Hello ${oneLine(name)},\n\nYour Habesha Restaurant account was created. You can now order food and book tables.\n\nIf you did not create this account, please ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px">
      <h2 style="color:#059669">Welcome to Habesha Restaurant</h2>
      <p>Hello ${escapeHtml(name)},</p>
      <p>Your account was created. You can now order food and book tables.</p>
      <p style="color:#6b7280;font-size:12px">If you did not create this account, please ignore this email.</p>
    </div>`
  });

// Contact form: one email to the admin (Reply goes straight to the customer) + a confirmation to the customer.
export const sendContactEmails = async (message) => {
  const { name, email, phone, subject, message: body } = message;

  const adminResult = await sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject: `New message from ${oneLine(name)}${subject ? `: ${oneLine(subject)}` : ''}`,
    replyTo: { email, name },
    text: `From: ${name} <${email}>\nPhone: ${phone || '-'}\n\n${body}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px">
      <h3>New customer message</h3>
      <p><b>Name:</b> ${escapeHtml(name)}<br><b>Email:</b> ${escapeHtml(email)}<br><b>Phone:</b> ${escapeHtml(phone || '-')}</p>
      ${subject ? `<p><b>Subject:</b> ${escapeHtml(subject)}</p>` : ''}
      <p style="white-space:pre-wrap">${escapeHtml(body)}</p>
      <p style="color:#6b7280;font-size:12px">Press Reply to answer the customer directly.</p>
    </div>`
  });

  const replyResult = await sendEmail({
    to: email,
    subject: 'We received your message - Habesha Restaurant',
    text: `Hello ${oneLine(name)},\n\nThank you for contacting Habesha Restaurant. We received your message and will reply soon.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px">
      <h3 style="color:#059669">Thank you, ${escapeHtml(name)}</h3>
      <p>We received your message and will reply soon.</p>
    </div>`
  });

  return { adminSent: adminResult.sent, replySent: replyResult.sent };
};
