import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { reservationService } from '../services/reservationService';
import { LoadingState, EmptyState, ErrorState } from '../components/StateViews';

const getId = (r) => r._id || r.id;
const getName = (r) => r.name || r.fullName || r.customerName || 'Guest';
const getGuests = (r) => r.guests || r.partySize || r.people || '-';
const getNotes = (r) => r.notes || r.specialRequest || r.message || r.occasion || '';
const getStatus = (r) => r.status || 'Pending';
const getCreated = (r) => {
  const time = r.createdAt ? new Date(r.createdAt).getTime() : NaN;
  return Number.isNaN(time) ? 0 : time;
};

const formatDay = (r) => {
  if (!r.date) return 'No date';
  const parsed = new Date(r.date);
  if (Number.isNaN(parsed.getTime())) return r.date;
  return parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const STATUS_STYLES = {
  Pending: { cls: 'bg-amber-500/10 text-amber-600', Icon: ClockIcon },
  Confirmed: { cls: 'bg-emerald-500/10 text-emerald-600', Icon: CheckCircleIcon },
  Completed: { cls: 'bg-blue-500/10 text-blue-600', Icon: CheckCircleIcon },
  Cancelled: { cls: 'bg-red-500/10 text-red-600', Icon: XCircleIcon }
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || { cls: 'bg-gray-500/10 text-gray-600', Icon: ClockIcon };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full ${style.cls}`}>
      <style.Icon className="w-3.5 h-3.5" /> {status}
    </span>
  );
};

const FILTERS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async (silent = false) => {
    try {
      const data = await reservationService.getAll();
      setReservations(Array.isArray(data) ? data : []);
      setError(false);
    } catch (err) {
      console.error('Error loading reservations:', err);
      if (!silent) setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(() => load(true), 10000);
    return () => clearInterval(interval);
  }, [load]);

  const handleStatus = async (reservation, status) => {
    const id = getId(reservation);
    setUpdatingId(id);
    try {
      await reservationService.update(id, { status });
      setReservations((prev) => prev.map((r) => (getId(r) === id ? { ...r, status } : r)));
      toast.success(`Reservation ${status.toLowerCase()}`);
    } catch (err) {
      toast.error('Could not update the reservation.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (reservation) => {
    if (!window.confirm(`Delete the reservation for ${getName(reservation)}?`)) return;
    const id = getId(reservation);
    try {
      await reservationService.remove(id);
      setReservations((prev) => prev.filter((r) => getId(r) !== id));
      toast.success('Reservation deleted');
    } catch (err) {
      toast.error('Could not delete the reservation.');
    }
  };

  const counts = useMemo(() => {
    const result = { All: reservations.length, Pending: 0, Confirmed: 0, Completed: 0, Cancelled: 0 };
    reservations.forEach((r) => {
      const s = getStatus(r);
      if (result[s] !== undefined) result[s] += 1;
    });
    return result;
  }, [reservations]);

  const visible = useMemo(
    () =>
      [...reservations]
        .sort((a, b) => getCreated(b) - getCreated(a))
        .filter((r) => filter === 'All' || getStatus(r) === filter),
    [reservations, filter]
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          Table Reservations
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
          Confirm, cancel and complete customer bookings
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
          <div key={s} className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{s}</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{counts[s]}</p>
          </div>
        ))}
      </div>

      <div className="inline-flex flex-wrap bg-gray-100 dark:bg-gray-800 rounded-full p-1 gap-0.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
              filter === f
                ? 'bg-amber-500 text-black'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState onRetry={() => { setLoading(true); setError(false); load(); }} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={CalendarDaysIcon}
            title={reservations.length === 0 ? 'No reservations yet' : `No ${filter.toLowerCase()} reservations`}
            message={
              reservations.length === 0
                ? 'When a customer books a table, the reservation will appear here.'
                : 'Try another status filter.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="py-4 px-6">Guest</th>
                  <th className="py-4 px-6">Date & Time</th>
                  <th className="py-4 px-6">Guests</th>
                  <th className="py-4 px-6">Notes</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                {visible.map((r) => {
                  const id = getId(r);
                  const status = getStatus(r);
                  const busy = String(updatingId) === String(id);
                  const btn = 'px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50';
                  return (
                    <tr key={id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-bold text-gray-900 dark:text-white">{getName(r)}</p>
                        <p className="text-xs text-gray-400">{r.phone || r.email || ''}</p>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <p className="font-bold text-gray-800 dark:text-gray-200">{formatDay(r)}</p>
                        <p className="text-xs text-gray-400">{r.time || ''}</p>
                      </td>
                      <td className="py-4 px-6 font-black text-gray-900 dark:text-white">{getGuests(r)}</td>
                      <td className="py-4 px-6 text-xs text-gray-600 dark:text-gray-300 max-w-xs truncate" title={getNotes(r)}>
                        {getNotes(r) || '-'}
                      </td>
                      <td className="py-4 px-6"><StatusBadge status={status} /></td>
                      <td className="py-4 px-6 text-right space-x-1.5 whitespace-nowrap">
                        {status === 'Pending' && (
                          <>
                            <button disabled={busy} onClick={() => handleStatus(r, 'Confirmed')} className={`${btn} bg-emerald-500 hover:bg-emerald-600 text-white`}>
                              Confirm
                            </button>
                            <button disabled={busy} onClick={() => handleStatus(r, 'Cancelled')} className={`${btn} bg-red-100 text-red-600 hover:bg-red-600 hover:text-white`}>
                              Cancel
                            </button>
                          </>
                        )}
                        {status === 'Confirmed' && (
                          <>
                            <button disabled={busy} onClick={() => handleStatus(r, 'Completed')} className={`${btn} bg-blue-500 hover:bg-blue-600 text-white`}>
                              Mark Completed
                            </button>
                            <button disabled={busy} onClick={() => handleStatus(r, 'Cancelled')} className={`${btn} bg-red-100 text-red-600 hover:bg-red-600 hover:text-white`}>
                              Cancel
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(r)}
                          aria-label="Delete reservation"
                          className="p-1.5 text-gray-400 hover:text-red-600 transition cursor-pointer align-middle"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReservations;
