import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { roomBookingService } from '../services/roomBookingService';

// No online payment is processed. Every method means: pay physically at the hotel.
// Every text here needs a matching row in siteTexts (exact English text) if you use the translator.
const PAY_NOTE =
  'No online payment. Please pay physically at the hotel when you arrive. Your room is held once we approve the booking.';

const PAYMENT_INFO = {
  pay_at_hotel: { label: 'Pay at the hotel (Cash)', via: '' },
  telebirr: { label: 'Telebirr', via: 'You will pay by Telebirr at the hotel.' },
  cbe_birr: { label: 'CBE Birr', via: 'You will pay by CBE Birr at the hotel.' },
  bank_transfer: { label: 'Bank transfer', via: 'You will pay by bank at the hotel.' }
};

const STATUS_STYLE = {
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  rejected: 'bg-red-500/10 text-red-700 dark:text-red-300',
  cancelled: 'bg-gray-500/10 text-gray-600 dark:text-gray-300'
};

const MAX_NIGHTS = 60;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const parsePrice = (text) => Number(String(text ?? '').replace(/[^0-9.]/g, '')) || 0;

// The number and "ETB" are separate text nodes, so the translator can turn "ETB" into "ብር" / "Birrii".
const Money = ({ value }) => (
  <>
    <span>{Number(value || 0).toLocaleString()}</span> <span>ETB</span>
  </>
);

// ---- date helpers (all in UTC, so time zones never change the night count) ----
const toUTC = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

const addDays = (s, n) => new Date(toUTC(s) + n * 86400000).toISOString().slice(0, 10);

const localToday = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const countNights = (checkIn, checkOut) => {
  if (!DATE_RE.test(checkIn || '') || !DATE_RE.test(checkOut || '')) return 0;
  const n = Math.round((toUTC(checkOut) - toUTC(checkIn)) / 86400000);
  return n > 0 && n <= MAX_NIGHTS ? n : 0;
};

const inputClass =
  'w-full px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 dark:text-white text-sm';

const Label = ({ children }) => (
  <span className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">{children}</span>
);

const RoomBooking = () => {
  const { user } = useAuth();
  const { content } = useContent();
  const [searchParams] = useSearchParams();
  const rooms = Array.isArray(content?.rooms?.items) ? content.rooms.items : [];

  const [form, setForm] = useState({
    room_name: searchParams.get('room') || '',
    check_in: '',
    check_out: '',
    guests: 1,
    guest_name: '',
    guest_phone: '',
    guest_email: '',
    payment_method: 'pay_at_hotel',
    notes: ''
  });
  const [sending, setSending] = useState(false);
  const [mine, setMine] = useState([]);
  const [available, setAvailable] = useState(null); // true / false / null (unknown)
  const [checking, setChecking] = useState(false);

  // Pre-fill name and email from the account
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      guest_name: prev.guest_name || user.name || '',
      guest_email: prev.guest_email || user.email || ''
    }));
  }, [user]);

  const loadMine = async () => {
    try {
      const data = await roomBookingService.getMine();
      setMine(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Could not load bookings:', err);
      setMine([]);
    }
  };

  useEffect(() => {
    loadMine();
  }, []);

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Changing check-in: clear check-out if it is no longer after check-in
  const handleCheckIn = (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      check_in: value,
      check_out: prev.check_out && value && prev.check_out <= value ? '' : prev.check_out
    }));
  };

  const selectedRoom = rooms.find((r) => r.name === form.room_name);
  const pricePerNight = parsePrice(selectedRoom?.price);

  // 0 when dates are missing or invalid
  const nights = useMemo(() => countNights(form.check_in, form.check_out), [form.check_in, form.check_out]);

  const total = nights * pricePerNight;
  const today = localToday();
  const minCheckOut = DATE_RE.test(form.check_in) ? addDays(form.check_in, 1) : addDays(today, 1);
  const maxCheckOut = DATE_RE.test(form.check_in) ? addDays(form.check_in, MAX_NIGHTS) : undefined;

  // Ask the server whether the room is free. Any problem is ignored, so the page never crashes.
  useEffect(() => {
    setAvailable(null);
    setChecking(false);
    if (!form.room_name || nights < 1) return undefined;
    if (typeof roomBookingService.availability !== 'function') return undefined;

    let cancelled = false;
    setChecking(true);
    Promise.resolve()
      .then(() => roomBookingService.availability(form.room_name, form.check_in, form.check_out))
      .then((r) => {
        if (!cancelled && r && typeof r.available === 'boolean') setAvailable(r.available);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form.room_name, form.check_in, form.check_out, nights]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (!form.room_name) return toast.error('Please choose a room.');
    if (nights < 1) return toast.error(`Check-out must be after check-in (maximum ${MAX_NIGHTS} nights).`);
    if (available === false) return toast.error('This room is not available for these dates.');

    setSending(true);
    try {
      await roomBookingService.create({
        ...form,
        guests: Number(form.guests),
        price_per_night: pricePerNight,
        // nothing is paid online, staff mark it paid after collecting money at the hotel
        payment_mode: 'pay_at_hotel',
        payment_status: 'unpaid',
        payment_reference: ''
      });
      toast.success('Booking sent! Please pay physically at the hotel. We will confirm your booking soon.');
      setForm((prev) => ({ ...prev, check_in: '', check_out: '', notes: '' }));
      loadMine();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not send the booking. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await roomBookingService.cancel(id);
      toast.success('Booking cancelled.');
      loadMine();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not cancel.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 space-y-12">
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 md:p-10 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
        <div className="text-center mb-8">
          <span className="text-amber-600 dark:text-amber-400 text-xs font-black uppercase tracking-wider">Reserve a room</span>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white mt-1">Book Your Room</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <Label>Room</Label>
            <select value={form.room_name} onChange={set('room_name')} required className={inputClass}>
              <option value="">Choose a room...</option>
              {rooms.map((r) => (
                // Plain room name only, so it matches a siteTexts row. The price is shown in the summary below.
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <Label>Check-in</Label>
              <input type="date" min={today} value={form.check_in} onChange={handleCheckIn} required className={inputClass} />
            </label>
            <label className="block">
              <Label>Check-out</Label>
              <input
                type="date"
                min={minCheckOut}
                max={maxCheckOut}
                value={form.check_out}
                onChange={set('check_out')}
                required
                className={inputClass}
              />
            </label>
            <label className="block">
              <Label>Guests</Label>
              <input type="number" min="1" max="10" value={form.guests} onChange={set('guests')} required className={inputClass} />
            </label>
          </div>

          {/* Availability result, right under the dates */}
          {checking && <p className="text-sm text-gray-500">Checking availability...</p>}
          {!checking && available !== null && (
            <p className={`text-sm font-bold ${available ? 'text-emerald-600' : 'text-red-500'}`}>
              {available
                ? '✓ Room is available for these dates.'
                : '✗ Not available for these dates. Please choose other dates or another room.'}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <Label>Your name</Label>
              <input type="text" maxLength={100} value={form.guest_name} onChange={set('guest_name')} required className={inputClass} />
            </label>
            <label className="block">
              <Label>Phone</Label>
              <input type="tel" maxLength={30} value={form.guest_phone} onChange={set('guest_phone')} required placeholder="09..." className={inputClass} />
            </label>
            <label className="block sm:col-span-2">
              <Label>Email (optional)</Label>
              <input type="email" maxLength={150} value={form.guest_email} onChange={set('guest_email')} className={inputClass} />
            </label>
          </div>

          {/* Price summary */}
          <div className="rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 p-4 text-sm space-y-1">
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Price per night</span>
              <span>{pricePerNight ? <Money value={pricePerNight} /> : '—'}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Nights</span>
              <span>{nights || '—'}</span>
            </div>
            <div className="flex justify-between font-black text-gray-900 dark:text-white pt-1 border-t border-gray-200 dark:border-gray-700">
              <span>Total</span>
              <span>{total ? <Money value={total} /> : '—'}</span>
            </div>
          </div>

          {/* Payment method */}
          <div>
            <Label>Payment method</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(PAYMENT_INFO).map(([key, info]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, payment_method: key }))}
                  className={`text-left px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
                    form.payment_method === key
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  {info.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {PAYMENT_INFO[form.payment_method]?.via && (
                <span>{PAYMENT_INFO[form.payment_method].via} </span>
              )}
              <span>{PAY_NOTE}</span>
            </p>
            <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300">
              <strong>Pay at the hotel:</strong> Nothing is charged online. You pay physically at the hotel.
            </div>
          </div>

          <label className="block">
            <Label>Special request (optional)</Label>
            <textarea rows="3" maxLength={500} value={form.notes} onChange={set('notes')} className={inputClass} />
          </label>

          <button
            type="submit"
            disabled={sending || available === false}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl font-bold transition shadow-lg shadow-emerald-600/20 text-sm cursor-pointer"
          >
            {sending ? 'Sending...' : 'Send booking'}
          </button>
        </form>
      </div>

      {/* My bookings */}
      <div className="max-w-2xl mx-auto space-y-4">
        <h2 className="text-xl font-black text-gray-900 dark:text-white">My room bookings</h2>
        {mine.length === 0 ? (
          <p className="text-sm text-gray-400 italic">You have no room bookings yet.</p>
        ) : (
          mine.map((b) => (
            <div key={b.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-gray-900 dark:text-white">{b.room_name}</p>
                  {/* Each fixed word is its own element, so the translator can match it */}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    <span>{b.check_in}</span> → <span>{b.check_out}</span> · <span>{b.nights}</span>{' '}
                    <span>{b.nights > 1 ? 'nights' : 'night'}</span> · <span>{b.guests}</span>{' '}
                    <span>{b.guests > 1 ? 'guests' : 'guest'}</span>
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase ${STATUS_STYLE[b.status] || ''}`}>
                  {b.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                <span>
                  <span>{PAYMENT_INFO[b.payment_method]?.label || b.payment_method}</span> · <span>Payment:</span>{' '}
                  <b>{b.payment_status}</b>
                </span>
                <span className="font-black text-sm text-amber-600 dark:text-amber-400">
                  <Money value={b.total_price} />
                </span>
              </div>
              {b.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => handleCancel(b.id)}
                  className="text-xs font-bold text-red-500 hover:underline cursor-pointer"
                >
                  Cancel booking
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RoomBooking;
