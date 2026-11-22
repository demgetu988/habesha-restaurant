import nodemailer from 'nodemailer';

const HOTEL = () => process.env.HOTEL_NAME || 'Habesha Restaurant';

let transporter = null;

const getTransporter = () => {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
  }
  return transporter;
};

// Never throws: a mail problem must not break a booking
export const sendMail = async ({ to, subject, html, text }) => {
  const t = getTransporter();
  if (!t || !to) {
    console.warn('Email not sent (SMTP not configured or no recipient):', subject);
    return false;
  }
  try {
    await t.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html
    });
    return true;
  } catch (error) {
    console.error('Email error:', error.message);
    return false;
  }
};

// Booking details come from users, so escape them before putting them in HTML
const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const money = (n) => `${Number(n || 0).toLocaleString()} ETB`;

const METHOD = {
  telebirr: 'Telebirr',
  cbe_birr: 'CBE Birr',
  bank_transfer: 'Bank transfer',
  pay_at_hotel: 'Pay at the hotel'
};

const layout = (title, intro, b, outro = '') => {
  const phone = process.env.HOTEL_PHONE ? `<p>Phone: ${esc(process.env.HOTEL_PHONE)}</p>` : '';
  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
    <h2 style="color:#059669">${esc(title)}</h2>
    <p>${intro}</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="padding:6px 0;color:#666">Booking #</td><td><b>${esc(b.id)}</b></td></tr>
      <tr><td style="padding:6px 0;color:#666">Room</td><td><b>${esc(b.room_name)}</b></td></tr>
      <tr><td style="padding:6px 0;color:#666">Check-in</td><td>${esc(b.check_in)}</td></tr>
      <tr><td style="padding:6px 0;color:#666">Check-out</td><td>${esc(b.check_out)}</td></tr>
      <tr><td style="padding:6px 0;color:#666">Nights / guests</td><td>${esc(b.nights)} / ${esc(b.guests)}</td></tr>
      <tr><td style="padding:6px 0;color:#666">Total</td><td><b>${money(b.total_price)}</b></td></tr>
      <tr><td style="padding:6px 0;color:#666">Payment</td><td>${esc(METHOD[b.payment_method] || b.payment_method)}</td></tr>
    </table>
    ${outro}
    <p style="margin-top:24px;color:#666;font-size:13px">${esc(HOTEL())}</p>
    ${phone}
  </div>`;
};

export const guestReceivedEmail = (b) => ({
  subject: `We received your booking #${b.id}`,
  html: layout(
    'Booking received',
    `Hello ${esc(b.guest_name)}, thank you for your booking. We will check your payment and confirm soon.`,
    b
  )
});

export const guestApprovedEmail = (b) => ({
  subject: `Your booking #${b.id} is confirmed`,
  html: layout(
    'Booking confirmed',
    `Hello ${esc(b.guest_name)}, your room is confirmed. We look forward to welcoming you.`,
    b
  )
});

export const guestRejectedEmail = (b) => ({
  subject: `Your booking #${b.id} could not be confirmed`,
  html: layout(
    'Booking not confirmed',
    `Hello ${esc(b.guest_name)}, unfortunately we could not confirm this booking.`,
    b,
    '<p>If you already paid, or you would like other dates, please contact us.</p>'
  )
});

export const adminNewBookingEmail = (b) => ({
  subject: `New room booking #${b.id}: ${b.room_name}`,
  html: layout(
    'New room booking',
    `${esc(b.guest_name)} (${esc(b.guest_phone)}) sent a booking. Payment reference: <b>${esc(b.payment_reference || 'none')}</b>.`,
    b,
    '<p>Open Admin &gt; Room Bookings to check the payment and approve or reject.</p>'
  )
});