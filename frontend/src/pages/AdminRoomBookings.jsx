import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { roomBookingService } from '../services/roomBookingService';

const FILTERS = ['all', 'pending', 'approved', 'rejected', 'cancelled'];

const METHOD_LABEL = {
  telebirr: 'Telebirr',
  cbe_birr: 'CBE Birr',
  bank_transfer: 'Bank transfer',
  pay_at_hotel: 'Pay at the hotel'
};

const STATUS_STYLE = {
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  rejected: 'bg-red-500/10 text-red-700 dark:text-red-300',
  cancelled: 'bg-gray-500/10 text-gray-600 dark:text-gray-300'
};

const money = (n) => `${Number(n || 0).toLocaleString()} ETB`;

const AdminRoomBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      setBookings(await roomBookingService.getAll());
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = async (id, patch, okMessage) => {
    setBusyId(id);
    try {
      await roomBookingService.update(id, patch);
      toast.success(okMessage);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update.');
    } finally {
      setBusyId(null);
    }
  };

  const visible = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);
  const count = (f) => (f === 'all' ? bookings.length : bookings.filter((b) => b.status === f).length);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">Room Bookings</h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
          Check the payment, then approve or reject
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap capitalize transition cursor-pointer ${
              filter === f
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {f} ({count(f)})
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <p className="text-sm text-gray-400 italic">No bookings here.</p>
      )}

      <div className="space-y-4">
        {visible.map((b) => (
          <div key={b.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-black text-gray-900 dark:text-white">
                  {b.room_name} <span className="text-xs font-bold text-gray-400">#{b.id}</span>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {b.check_in} → {b.check_out} · {b.nights} night{b.nights > 1 ? 's' : ''} · {b.guests} guest{b.guests > 1 ? 's' : ''}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase ${STATUS_STYLE[b.status]}`}>
                {b.status}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 text-sm text-gray-700 dark:text-gray-300">
              <p><b>Guest:</b> {b.guest_name}</p>
              <p><b>Phone:</b> <a href={`tel:${b.guest_phone}`} className="text-emerald-600 hover:underline">{b.guest_phone}</a></p>
              {b.guest_email && <p><b>Email:</b> {b.guest_email}</p>}
              <p><b>Payment:</b> {METHOD_LABEL[b.payment_method] || b.payment_method}</p>
              {b.payment_reference && <p><b>Reference:</b> {b.payment_reference}</p>}
              <p>
                <b>Payment status:</b>{' '}
                <span className={b.payment_status === 'paid' ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                  {b.payment_status}
                </span>
              </p>
              <p><b>Total:</b> {money(b.total_price)} ({money(b.price_per_night)} / night)</p>
              <p className="text-xs text-gray-400">Sent {new Date(b.created_at).toLocaleString()}</p>
            </div>

            {b.notes && (
              <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                <b>Request:</b> {b.notes}
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {b.status !== 'approved' && (
                <button
                  type="button"
                  disabled={busyId === b.id}
                  onClick={() => update(b.id, { status: 'approved' }, 'Booking approved.')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition disabled:opacity-60 cursor-pointer"
                >
                  Approve
                </button>
              )}
              {b.payment_status !== 'paid' && (
                <button
                  type="button"
                  disabled={busyId === b.id}
                  onClick={() => update(b.id, { payment_status: 'paid' }, 'Marked as paid.')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold rounded-xl transition disabled:opacity-60 cursor-pointer"
                >
                  Mark as paid
                </button>
              )}
              {b.status !== 'rejected' && b.status !== 'cancelled' && (
                <button
                  type="button"
                  disabled={busyId === b.id}
                  onClick={() => {
                    if (window.confirm('Reject this booking?')) update(b.id, { status: 'rejected' }, 'Booking rejected.');
                  }}
                  className="px-4 py-2 bg-red-50 dark:bg-red-950/30 text-red-600 text-xs font-bold rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 transition disabled:opacity-60 cursor-pointer"
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminRoomBookings;