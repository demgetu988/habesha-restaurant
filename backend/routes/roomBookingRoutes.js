// Room bookings.
//   GET    /api/room-bookings/availability  check if a room is free for dates
//   GET    /api/room-bookings/today         is each room free tonight (for the "Available" badge)
//   POST   /api/room-bookings               logged-in user: create a booking
//   GET    /api/room-bookings/mine          logged-in user: own bookings
//   PATCH  /api/room-bookings/:id/cancel    logged-in user: cancel own pending booking
//   GET    /api/room-bookings               admin: all bookings
//   PATCH  /api/room-bookings/:id           admin: change status / payment status
import express from 'express';
import pool from '../config/db.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import {
  sendMail,
  guestReceivedEmail,
  guestApprovedEmail,
  guestRejectedEmail,
  adminNewBookingEmail
} from '../utils/roomMailer.js';

const router = express.Router();

const METHODS = ['telebirr', 'cbe_birr', 'bank_transfer', 'pay_at_hotel'];
const STATUSES = ['pending', 'approved', 'rejected', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid'];

const SELECT = `
  SELECT id, user_id, guest_name, guest_phone, guest_email, room_name,
         DATE_FORMAT(check_in, '%Y-%m-%d') AS check_in,
         DATE_FORMAT(check_out, '%Y-%m-%d') AS check_out,
         nights, guests, price_per_night, total_price,
         payment_method, payment_reference, payment_status, status, notes, created_at
  FROM room_bookings`;

const parseDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
};

const todayUTC = () => {
  const n = new Date();
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
};

const parsePrice = (text) => Number(String(text ?? '').replace(/[^0-9.]/g, '')) || 0;

// Price and number of rooms come from Admin > Site Content > Rooms when saved there.
// If "quantity" is not set, the hotel is assumed to have 1 room of each type.
const lookupRoom = async (roomName) => {
  const info = { price: null, quantity: 1 };
  try {
    const [rows] = await pool.query("SELECT content_json FROM site_content WHERE content_key = 'rooms'");
    if (rows.length) {
      const raw = rows[0].content_json;
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const room = (data.items || []).find((r) => r.name === roomName);
      if (room) {
        const price = parsePrice(room.price);
        info.price = price > 0 ? price : null;
        const q = parseInt(room.quantity, 10);
        if (Number.isInteger(q) && q >= 1) info.quantity = Math.min(q, 500);
      }
    }
  } catch {
    /* use the defaults */
  }
  return info;
};

// Bookings of the same room whose dates overlap [checkIn, checkOut)
const overlapping = async (db, room, checkIn, checkOut, statuses, excludeId = 0, lock = false) => {
  const [rows] = await db.query(
    `SELECT id FROM room_bookings
     WHERE room_name = ? AND status IN (?) AND check_in < ? AND check_out > ? AND id <> ?
     ${lock ? 'FOR UPDATE' : ''}`,
    [room, statuses, checkOut, checkIn, excludeId]
  );
  return rows;
};

const NOT_AVAILABLE =
  'Sorry, this room is not available for these dates. Please choose other dates or another room.';

// Public: used by the booking form to show "available / not available"
router.get('/availability', async (req, res) => {
  const room = String(req.query.room || '').trim();
  const checkIn = String(req.query.check_in || '');
  const checkOut = String(req.query.check_out || '');
  const a = parseDate(checkIn);
  const b = parseDate(checkOut);
  if (!room || !a || !b || b <= a) return res.json({ available: null });

  try {
    const { quantity } = await lookupRoom(room);
    const taken = await overlapping(pool, room, checkIn, checkOut, ['pending', 'approved']);
    const left = Math.max(quantity - taken.length, 0);
    return res.json({ available: left > 0, left, total: quantity });
  } catch (error) {
    console.error('Availability error:', error.message);
    return res.json({ available: null });
  }
});

// Public: is each room free tonight? Used for the "Available" badge on the Rooms page and Home
router.get('/today', async (req, res) => {
  const names = String(req.query.rooms || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);
  if (!names.length) return res.json({});

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const tomorrow = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + 1))
    .toISOString()
    .slice(0, 10);

  try {
    const result = {};
    for (const name of names) {
      const { quantity } = await lookupRoom(name);
      const taken = await overlapping(pool, name, today, tomorrow, ['pending', 'approved']);
      const left = Math.max(quantity - taken.length, 0);
      result[name] = { available: left > 0, left };
    }
    return res.json(result);
  } catch (error) {
    console.error('Today availability error:', error.message);
    return res.json({});
  }
});

router.post('/', protect, async (req, res) => {
  const b = req.body || {};
  const room = String(b.room_name || '').trim().slice(0, 100);
  const name = String(b.guest_name || '').trim().slice(0, 100);
  const phone = String(b.guest_phone || '').trim().slice(0, 30);
  const email = String(b.guest_email || '').trim().slice(0, 150);
  const method = String(b.payment_method || '');
  const reference = String(b.payment_reference || '').trim().slice(0, 100);
  const notes = String(b.notes || '').trim().slice(0, 500);
  const guests = parseInt(b.guests, 10);

  if (!room) return res.status(400).json({ message: 'Please choose a room.' });
  if (!name) return res.status(400).json({ message: 'Please enter your name.' });
  if (!phone) return res.status(400).json({ message: 'Please enter your phone number.' });
  if (!METHODS.includes(method)) return res.status(400).json({ message: 'Please choose a payment method.' });
  if (method !== 'pay_at_hotel' && !reference) {
    return res.status(400).json({ message: 'Please enter the payment reference number.' });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
    return res.status(400).json({ message: 'Guests must be between 1 and 10.' });
  }

  const checkIn = parseDate(b.check_in);
  const checkOut = parseDate(b.check_out);
  if (!checkIn || !checkOut) return res.status(400).json({ message: 'Please choose valid dates.' });
  if (checkIn < todayUTC()) return res.status(400).json({ message: 'Check-in cannot be in the past.' });

  const nights = Math.round((checkOut - checkIn) / 86400000);
  if (nights < 1 || nights > 60) {
    return res.status(400).json({ message: 'Check-out must be after check-in (maximum 60 nights).' });
  }

  const info = await lookupRoom(room);
  const pricePerNight = info.price ?? (Number(b.price_per_night) || 0);
  const total = pricePerNight * nights;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Lock the overlapping rows so two guests cannot take the last room at the same moment
    const taken = await overlapping(conn, room, b.check_in, b.check_out, ['pending', 'approved'], 0, true);
    if (taken.length >= info.quantity) {
      await conn.rollback();
      return res.status(409).json({ message: NOT_AVAILABLE });
    }

    const [result] = await conn.query(
      `INSERT INTO room_bookings
        (user_id, guest_name, guest_phone, guest_email, room_name, check_in, check_out, nights, guests,
         price_per_night, total_price, payment_method, payment_reference, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, name, phone, email || null, room, b.check_in, b.check_out, nights, guests,
       pricePerNight, total, method, reference || null, notes || null]
    );
    await conn.commit();

    const booking = {
      id: result.insertId,
      guest_name: name,
      guest_phone: phone,
      room_name: room,
      check_in: b.check_in,
      check_out: b.check_out,
      nights,
      guests,
      total_price: total,
      payment_method: method,
      payment_reference: reference
    };

    // Emails run in the background; they never fail the booking
    const guestTo = email || req.user.email;
    if (guestTo) sendMail({ to: guestTo, ...guestReceivedEmail(booking) });
    if (process.env.ADMIN_EMAIL) sendMail({ to: process.env.ADMIN_EMAIL, ...adminNewBookingEmail(booking) });

    return res.status(201).json({ id: result.insertId, message: 'Booking sent. We will confirm soon.' });
  } catch (error) {
    try {
      await conn.rollback();
    } catch {
      /* ignore */
    }
    console.error('Room booking error:', error.message);
    return res.status(500).json({ message: 'Could not save the booking. Did you run sql/room_bookings.sql?' });
  } finally {
    conn.release();
  }
});

router.get('/mine', protect, async (req, res) => {
  try {
    const [rows] = await pool.query(`${SELECT} WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id]);
    return res.json(rows);
  } catch (error) {
    console.error('Load my room bookings error:', error.message);
    return res.status(500).json({ message: 'Could not load your bookings.' });
  }
});

router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const [result] = await pool.query(
      "UPDATE room_bookings SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'pending'",
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows) {
      return res.status(400).json({ message: 'Only your pending bookings can be cancelled.' });
    }
    return res.json({ message: 'Booking cancelled.' });
  } catch (error) {
    console.error('Cancel room booking error:', error.message);
    return res.status(500).json({ message: 'Could not cancel the booking.' });
  }
});

router.get('/', protect, admin, async (req, res) => {
  try {
    const [rows] = await pool.query(`${SELECT} ORDER BY created_at DESC LIMIT 500`);
    return res.json(rows);
  } catch (error) {
    console.error('Load room bookings error:', error.message);
    return res.status(500).json({ message: 'Could not load bookings.' });
  }
});

router.patch('/:id', protect, admin, async (req, res) => {
  const { status, payment_status: paymentStatus } = req.body || {};
  const fields = [];
  const values = [];

  if (status !== undefined) {
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status.' });
    fields.push('status = ?');
    values.push(status);
  }
  if (paymentStatus !== undefined) {
    if (!PAYMENT_STATUSES.includes(paymentStatus)) return res.status(400).json({ message: 'Invalid payment status.' });
    fields.push('payment_status = ?');
    values.push(paymentStatus);
  }
  if (!fields.length) return res.status(400).json({ message: 'Nothing to update.' });

  try {
    const [found] = await pool.query(
      `SELECT b.id, b.room_name, b.guest_name, b.guest_phone, b.guest_email, b.status,
              b.nights, b.guests, b.total_price, b.payment_method, b.payment_reference,
              DATE_FORMAT(b.check_in, '%Y-%m-%d') AS check_in,
              DATE_FORMAT(b.check_out, '%Y-%m-%d') AS check_out,
              u.email AS account_email
       FROM room_bookings b LEFT JOIN users u ON u.id = b.user_id
       WHERE b.id = ?`,
      [req.params.id]
    );
    if (!found.length) return res.status(404).json({ message: 'Booking not found.' });
    const booking = found[0];

    // Approving: make sure no other approved booking already fills the room for these dates
    if (status === 'approved' && booking.status !== 'approved') {
      const { quantity } = await lookupRoom(booking.room_name);
      const approved = await overlapping(
        pool, booking.room_name, booking.check_in, booking.check_out, ['approved'], booking.id
      );
      if (approved.length >= quantity) {
        return res.status(409).json({
          message: 'Cannot approve: this room is already booked (approved) for these dates.'
        });
      }
    }

    values.push(req.params.id);
    await pool.query(`UPDATE room_bookings SET ${fields.join(', ')} WHERE id = ?`, values);

    // Email the guest when the decision changes
    const to = booking.guest_email || booking.account_email;
    if (to && status && status !== booking.status) {
      if (status === 'approved') sendMail({ to, ...guestApprovedEmail(booking) });
      if (status === 'rejected') sendMail({ to, ...guestRejectedEmail(booking) });
    }

    return res.json({ message: 'Updated.' });
  } catch (error) {
    console.error('Update room booking error:', error.message);
    return res.status(500).json({ message: 'Could not update the booking.' });
  }
});

export default router;