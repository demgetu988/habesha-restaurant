import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UsersIcon, SparklesIcon, ShieldCheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { eventBookingService } from '../services/eventBookingService';
import { toast } from 'react-toastify';
import { savePending, takePending, dateInDays, todayISO, bookingOwner } from '../utils/Bookinghelpers';

const PENDING_KEY = 'habesha_pending_package';

const packages = [
  {
    id: 1,
    name: "Traditional Family Ma'add Platter",
    capacity: "4 - 8 People",
    price: "Custom Pricing",
    description: "A massive ceremonial shared platter featuring a variety of premium wats, fully loaded injera, and a private tableside coffee ceremony.",
    features: ["Private local seating area", "Complimentary Popcorn & Buna setup", "Customizable dish proportions"]
  },
  {
    id: 2,
    name: "Corporate & Large Gatherings",
    capacity: "15 - 50 People",
    price: "Contact for Quote",
    description: "Perfect for university departments, milestone celebrations, or company dinners with tailored buffet setups.",
    features: ["Dedicated servers", "Audio system access", "Flexible multi-course menu options"]
  }
];

const FunctionsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Only a REAL signed-in account counts (from AuthContext).
  // The old code also trusted a leftover "habesha_user" value in the browser,
  // which let visitors without an account open the booking window.
  const { user: activeUser } = useAuth() || {};

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [guests, setGuests] = useState(4);
  const [bookingDate, setBookingDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openModalFor = (pkg) => {
    setSelectedPackage(pkg);
    setBookingDate(dateInDays(7));
    setGuests(pkg.capacity.includes('15') ? 15 : 4);
    setIsModalOpen(true);
  };

  // Reopen the package window after the visitor has just registered / signed in
  useEffect(() => {
    if (!activeUser) return;
    const pendingPkg = takePending(PENDING_KEY);
    if (pendingPkg) openModalFor(pendingPkg);
  }, [activeUser]);

  const sendToRegister = (pkg, message) => {
    toast.info(message);
    savePending(PENDING_KEY, pkg);
    navigate('/register', { state: { from: location.pathname } });
  };

  const handleOpenModal = (pkg) => {
    if (!activeUser) {
      sendToRegister(pkg, 'Please create an account first to book group packages.');
      return;
    }
    openModalFor(pkg);
  };

  const handleBookPackage = async (e) => {
    e.preventDefault();
    if (!selectedPackage) return;

    if (!activeUser) {
      setIsModalOpen(false);
      sendToRegister(selectedPackage, 'Please sign in to complete your booking.');
      return;
    }

    setIsSubmitting(true);
    try {
      const bookingPayload = {
        ...bookingOwner(activeUser),
        packageTitle: selectedPackage.name,
        category: 'Functions & Groups',
        guests: Number(guests),
        date: bookingDate,
        status: 'Pending',
        timestamp: new Date().toLocaleString()
      };

      await eventBookingService.createBooking(bookingPayload);
      toast.success('Group package booking submitted successfully! Pending admin review.');
      setIsModalOpen(false);
      navigate('/profile');
    } catch (error) {
      toast.error('Failed to submit package booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-16 animate-in fade-in duration-500 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div
        className="relative rounded-3xl overflow-hidden bg-cover bg-center h-[350px] md:h-[450px] flex items-center p-8 md:p-12 shadow-xl"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=1600')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30"></div>
        <div className="relative z-10 max-w-xl text-white space-y-3">
          <span className="bg-amber-500 text-black text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Premium Hosting
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">Functions & Groups</h1>
          <p className="text-gray-200 text-sm md:text-base leading-relaxed">
            Bring your community, friends, and family together around our rich, collaborative traditional dining setups.
          </p>
        </div>
      </div>

      {/* Quick Status Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-xl"><UsersIcon className="w-6 h-6"/></div>
          <div><h4 className="text-xs text-gray-400 font-bold uppercase">Max Capacity</h4><p className="text-xl font-black text-gray-900 dark:text-white">Up to 80 Guests</p></div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="p-3 bg-rose-100 dark:bg-rose-900/30 text-amber-500 rounded-xl"><SparklesIcon className="w-6 h-6"/></div>
          <div><h4 className="text-xs text-gray-400 font-bold uppercase">Setup Styles</h4><p className="text-xl font-black text-gray-900 dark:text-white">Traditional Mesob</p></div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl"><ShieldCheckIcon className="w-6 h-6"/></div>
          <div><h4 className="text-xs text-gray-400 font-bold uppercase">Booking Deposit</h4><p className="text-xl font-black text-gray-900 dark:text-white">Flexible Options</p></div>
        </div>
      </div>

      {/* Available Custom Packages Grid */}
      <section className="space-y-6">
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 text-gray-900 dark:text-white">
          <span className="w-2 h-7 bg-amber-500 rounded-full"></span> Available Group Packages
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-black tracking-tight text-gray-900 dark:text-white">{pkg.name}</h3>
                  <span className="text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full whitespace-nowrap border border-amber-500/20">{pkg.capacity}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{pkg.description}</p>
                <ul className="space-y-2 pt-2">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="text-xs flex items-center gap-2 text-gray-600 dark:text-gray-300 font-medium">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span> {feat}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-8 flex items-center justify-between border-t border-gray-50 dark:border-gray-700/50 mt-6">
                <span className="text-lg font-black text-amber-500">{pkg.price}</span>
                <button
                  onClick={() => handleOpenModal(pkg)}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs rounded-xl transition shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  Inquire Package
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Booking Modal */}
      {isModalOpen && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                Book Group Package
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
                  value={selectedPackage.name}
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
                  max="80"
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

export default FunctionsPage;
