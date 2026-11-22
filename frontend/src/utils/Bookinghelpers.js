// Helpers for the Functions & Groups and Events booking pages.

const PENDING_MAX_AGE_MS = 15 * 60 * 1000; // a half-finished booking is remembered for 15 minutes

// Remember which package the visitor wanted, while they go and create an account / sign in
export const savePending = (key, item) =>
  localStorage.setItem(key, JSON.stringify({ item, at: Date.now() }));

// Read it once (and forget it). Returns null when it is missing, old or damaged.
export const takePending = (key) => {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  localStorage.removeItem(key);
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.item && Date.now() - parsed.at < PENDING_MAX_AGE_MS) return parsed.item;
  } catch (e) {
    /* damaged value */
  }
  return null;
};

const pad = (n) => String(n).padStart(2, '0');
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayISO = () => toISO(new Date());

export const dateInDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISO(d);
};

export const isISODate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));

// Who made the booking (saved with it, so each customer only sees their own bookings)
export const bookingOwner = (user) => {
  const name = user?.name || user?.fullName || 'Customer';
  return {
    customer: name,
    customerName: name,
    email: user?.email || null,
    userId: user?._id || user?.id || null,
    user: { id: user?._id || user?.id || null, name, email: user?.email || null }
  };
};
