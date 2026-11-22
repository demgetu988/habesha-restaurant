import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CalendarDaysIcon, MusicalNoteIcon, ClockIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import api from '../services/api';
import { eventBookingService } from '../services/eventBookingService';
import { useAuth } from '../context/AuthContext';
import { savePending, takePending, dateInDays, todayISO, isISODate, bookingOwner } from '../utils/Bookinghelpers';

const PENDING_KEY = 'habesha_pending_event';

const DEFAULT_EVENTS = [
  { id: 1, title: "Acoustic Cultural Music Night", category: "Music Event", date: "Every Friday", time: "6:30 PM - 10:00 PM", description: "Enjoy smooth live acoustic traditional instruments over your dinner alongside complementary tableside coffee roasting ceremonies.", entry: "Free Entry for Diners", image: "/images/event1.jpg" },
  { id: 2, title: "Weekend Festive Showcase", category: "Music Event", date: "Saturdays & Sundays", time: "7:00 PM onwards", description: "Vibrant live musical routines celebrating rich regional heritages and expressive traditional arrangements.", entry: "Reservation Required", image: "/images/event2.jpg" },
  { id: 3, title: "Family Celebration Package", category: "Functions & Groups", date: "Every Weekend", time: "Flexible Scheduling", description: "Host an unforgettable celebration with dedicated cultural group-seating layout and group dinner menu discounts.", entry: "Custom Pricing", image: "/images/function1.jpg" }
];

const EventsPage = () => {
  const [events, setEvents] = useState(DEFAULT_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [guests, setGuests] = useState(2);
  const [bookingDate, setBookingDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Only a REAL signed-in account counts (from AuthContext).
  // The old code also trusted a leftover "habesha_user" value in the browser,
  // which let visitors without an account open the booking window.
  const { user: activeUser } = useAuth() || {};
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchEvents();
  }, []);

  const openModalFor = (evt) => {
    setSelectedEvent(evt);
    // Events with a real date use it; "Every Friday" style events start from next week
    setBookingDate(isISODate(evt.date) ? evt.date : dateInDays(7));
    setGuests(2);
    setIsModalOpen(true);
  };

  // Reopen the event window after the visitor has just registered / signed in
  useEffect(() => {
    if (!activeUser) return;
    const pendingEvent = takePending(PENDING_KEY);
    if (pendingEvent) openModalFor(pendingEvent);
  }, [activeUser]);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      const data = res.data || res || [];
      if (Array.isArray(data) && data.length > 0) {
        setEvents(data);
      }
    } catch (error) {
      console.warn('Backend API offline for events, loading from localStorage or defaults.');
      const stored = localStorage.getItem('habesha_events');
      if (stored) {
        setEvents(JSON.parse(stored));
      } else {
        setEvents(DEFAULT_EVENTS);
      }
    }
  };

  const sendToRegister = (evt, message) => {
    toast.info(message);
    savePending(PENDING_KEY, evt);
    navigate('/register', { state: { from: location.pathname } });
  };

  const handleOpenBookingModal = (evt) => {
    if (!activeUser) {
      sendToRegister(evt, 'Please create an account first to book event packages.');
      return;
    }
    openModalFor(evt);
  };

  const handleBookPackage = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;

    if (!activeUser) {
      setIsModalOpen(false);
      sendToRegister(selectedEvent, 'Please sign in to complete your booking.');
      return;
    }

    setIsSubmitting(true);
    try {
      const bookingPayload = {
        ...bookingOwner(activeUser),
        packageTitle: selectedEvent.title,
        category: selectedEvent.category || 'Music Event',
        guests: Number(guests),
        date: bookingDate,
        status: 'Pending',
        timestamp: new Date().toLocaleString()
      };

      await eventBookingService.createBooking(bookingPayload);
      toast.success('🎉 Event booking submitted successfully! Pending admin approval.');
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Failed to submit booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-16 animate-in fade-in duration-500 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div
        className="relative rounded-3xl overflow-hidden bg-cover bg-center h-[350px] md:h-[450px] flex items-center p-8 md:p-12 shadow-xl"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1600')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30"></div>
        <div className="relative z-10 max-w-xl text-white space-y-3">
          <span className="bg-amber-500 text-black font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
            Live Showcase
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">Events & Cultural Festivals</h1>
          <p className="text-gray-200 text-sm md:text-base leading-relaxed">
            Savor exceptional flavors alongside outstanding rhythmic displays, festive packages, and traditional restaurant vibes.
          </p>
        </div>
      </div>

      {/* Events Schedule Layout */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 text-gray-900 dark:text-white">
            <span className="w-2 h-7 bg-amber-500 rounded-full"></span> Upcoming Event & Festival Calendar
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {events.map((evt) => {
            const evtId = evt._id || evt.id;
            return (
              <div key={evtId} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-amber-500/40 transition">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-3 py-1 rounded-full border border-amber-500/20">
                      <CalendarDaysIcon className="w-3.5 h-3.5"/> {evt.date}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                      <ClockIcon className="w-3.5 h-3.5"/> {evt.time || 'Evening Schedule'}
                    </span>
                    {evt.category && (
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-bold px-3 py-1 rounded-full">
                        {evt.category}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold text-gray-950 dark:text-white flex items-center gap-2">
                    <MusicalNoteIcon className="w-5 h-5 text-amber-500" /> {evt.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{evt.description}</p>
                </div>

                <div className="w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-gray-100 dark:border-gray-700 flex items-center justify-between md:flex-col md:items-end gap-3">
                  <span className="text-xs font-black text-gray-900 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800">
                    {evt.entry || 'Reservation Required'}
                  </span>
                  <button
                    onClick={() => handleOpenBookingModal(evt)}
                    className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs rounded-xl transition shadow-lg shadow-amber-500/20 whitespace-nowrap inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Book Event Package</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Booking Modal */}
      {isModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                Book Event / Package
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
                className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-xl cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookPackage} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1">
                  Selected Package
                </label>
                <input
                  type="text"
                  disabled
                  value={selectedEvent.title}
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1">
                  Number of Guests *
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1">
                  Preferred Date *
                </label>
                <input
                  type="date"
                  min={todayISO()}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-sm cursor-pointer hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-1/2 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl text-sm shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
