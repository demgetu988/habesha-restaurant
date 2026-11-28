// backend/utils/orderMailer.js
// Food-order emails.
// Sends through the SAME mailer your room bookings use (utils/roomMailer.js, Gmail SMTP from .env).
// If BREVO_API_KEY and EMAIL_FROM are filled in .env, it uses Brevo instead (needed on Render's free tier,
// where SMTP is blocked). Nothing else to change when you deploy: just fill those two values.
// Every email is fire-and-forget: a mail problem can never fail the order itself.
import { sendMail } from './roomMailer.js';
import { sendEmail } from './sendEmail.js';

const deliver = (message) => {
  try {
    const useBrevo = process.env.BREVO_API_KEY && process.env.EMAIL_FROM;
    const job = useBrevo ? sendEmail(message) : sendMail(message);
    Promise.resolve(job).catch((error) => console.error('Order email failed:', error?.message || error));
  } catch (error) {
    console.error('Order email failed:', error?.message || error);
  }
};

const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const money = (n) => `${Number(n || 0).toLocaleString()} ETB`;

const PAYMENT_LABELS = {
  pay_at_hotel: 'Pay at the hotel (Cash)',
  telebirr: 'Telebirr (at the hotel)',
  cbe_birr: 'CBE Birr (at the hotel)',
  mpesa: 'M-Pesa (at the hotel)',
  ebirr: 'E-Birr (at the hotel)',
  awash: 'Awash Bank (at the hotel)',
  dashen: 'Dashen Bank / Amole (at the hotel)'
};

const itemsText = (items) =>
  items.map((i) => `- ${i.name} x${i.quantity}  ${money(i.price * i.quantity)}`).join('\n');

const itemsTable = (items) =>
  `<table style="width:100%;border-collapse:collapse;font-size:14px">${items
    .map(
      (i) => `<tr>
        <td style="padding:6px 0;border-bottom:1px solid #e5e7eb">${esc(i.name)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:right">x${esc(i.quantity)}</td>
        <td style="padding:6px 0;border-bottom:1px solid #e5e7eb;text-align:right">${money(i.price * i.quantity)}</td>
      </tr>`
    )
    .join('')}</table>`;

const layout = (title, color, inner) => `<div style="font-family:Arial,sans-serif;max-width:560px">
  <h2 style="color:${color}">${esc(title)}</h2>${inner}
  <p style="color:#6b7280;font-size:12px;margin-top:20px">Habesha Restaurant</p>
</div>`;

const details = (o) => `
  <p style="font-size:14px;line-height:1.6">
    <b>Order number:</b> #${esc(o.id)}<br>
    <b>City:</b> ${esc(o.city)}<br>
    <b>Address:</b> ${esc(o.address)}<br>
    <b>Payment:</b> ${esc(PAYMENT_LABELS[o.payment_method] || o.payment_method)}
    ${o.notes ? `<br><b>Special request:</b> ${esc(o.notes)}` : ''}
  </p>`;

// order = { id, customer_name, customer_phone, customer_email, items:[{name,price,quantity}],
//           total, city, address, payment_method, notes }
export const sendOrderPlacedEmails = (order) => {
  const total = money(order.total);

  // 1) Customer: "we received your order"
  if (order.customer_email) {
    deliver({
      to: order.customer_email,
      subject: `We received your order #${order.id} - Habesha Restaurant`,
      text: `Hello ${order.customer_name},\n\nWe received your food order #${order.id}.\n\n${itemsText(order.items)}\n\nTotal: ${total}\nCity: ${order.city}\nAddress: ${order.address}\n\nNo online payment is taken. Please pay physically at the hotel. We will confirm your order soon.`,
      html: layout(`Thank you, ${order.customer_name}`, '#059669', `
        <p>We received your food order. We will confirm it soon.</p>
        ${itemsTable(order.items)}
        <p style="font-size:16px;font-weight:bold;text-align:right">Total: ${esc(total)}</p>
        ${details(order)}
        <p style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px;font-size:13px">
          No online payment is taken. Please pay physically at the hotel.
        </p>`)
    });
  }

  // 2) Hotel / admin: "new order to prepare"
  if (process.env.ADMIN_EMAIL) {
    deliver({
      to: process.env.ADMIN_EMAIL,
      subject: `New food order #${order.id} - ${total}`,
      text: `New food order #${order.id}\n\nCustomer: ${order.customer_name}\nPhone: ${order.customer_phone || '-'}\nEmail: ${order.customer_email || '-'}\n\n${itemsText(order.items)}\n\nTotal: ${total}\nCity: ${order.city}\nAddress: ${order.address}\nPayment: ${PAYMENT_LABELS[order.payment_method] || order.payment_method}\nNotes: ${order.notes || '-'}`,
      html: layout(`New food order #${order.id}`, '#d97706', `
        <p style="font-size:14px;line-height:1.6">
          <b>Customer:</b> ${esc(order.customer_name)}<br>
          <b>Phone:</b> ${esc(order.customer_phone || '-')}<br>
          <b>Email:</b> ${esc(order.customer_email || '-')}
        </p>
        ${itemsTable(order.items)}
        <p style="font-size:16px;font-weight:bold;text-align:right">Total: ${esc(total)}</p>
        ${details(order)}
        <p style="color:#6b7280;font-size:12px">Log in to the admin page to approve or reject this order.</p>`)
    });
  }
};

// Called when the admin changes the status. Only Approved / Completed / Rejected email the customer.
export const sendOrderStatusEmail = (order, status) => {
  if (!order.customer_email) return;

  const messages = {
    Approved: { subject: 'Your order is approved', color: '#059669', body: 'Good news! Your order is approved and we are preparing it now.' },
    Completed: { subject: 'Your order is ready', color: '#059669', body: 'Your order is complete. Please pay physically at the hotel when you receive or collect it.' },
    Rejected: { subject: 'About your order', color: '#dc2626', body: 'Sorry, we could not accept your order this time. Please contact us or place a new order.' }
  };
  const m = messages[status];
  if (!m) return;

  deliver({
    to: order.customer_email,
    subject: `${m.subject} #${order.id} - Habesha Restaurant`,
    text: `Hello ${order.customer_name},\n\n${m.body}\n\nOrder #${order.id}\n${itemsText(order.items)}\nTotal: ${money(order.total)}`,
    html: layout(m.subject, m.color, `
      <p>Hello ${esc(order.customer_name)},</p>
      <p>${esc(m.body)}</p>
      ${itemsTable(order.items)}
      <p style="font-size:16px;font-weight:bold;text-align:right">Total: ${esc(money(order.total))}</p>
      ${details(order)}`)
  });
};
