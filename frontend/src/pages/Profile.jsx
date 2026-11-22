import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  UserIcon,
  EnvelopeIcon,
  ShoppingBagIcon,
  CalendarDaysIcon,
  ArrowLeftIcon,
  ArrowRightOnRectangleIcon,
  ShieldCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  TruckIcon,
  XCircleIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import { orderService } from '../services/orderService';
import {
  getOrderId,
  buildOrderNumberMap,
  formatOrderDate,
  formatETB,
  getCustomerName,
  getFoodText,
  getTotalAmount,
  orderBelongsToUser
} from '../utils/orderHelpers';

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('habesha_user')) || {};
  } catch (e) {
    return {};
  }
};

const Profile = () => {
  const auth = useAuth() || {};
  const currentUser = auth.user || readStoredUser();

  const currentUserName = currentUser.name || currentUser.fullName || 'Guest';
  const currentUserEmail = currentUser.email || '';

  const logout = auth.logout || (() => { localStorage.removeItem('habesha_user'); });
  const navigate = useNavigate();

  const [name, setName] = useState(currentUserName);
  const [email] = useState(currentUserEmail);
  const [isUpdating, setIsUpdating] = useState(false);
  const [orders, setOrders] = useState([]); // [{ order, orderNumber }] for THIS user only
  const [bookings, setBookings] = useState([]);

  // Keep the latest user available inside the polling timer
  const userRef = useRef(currentUser);
  userRef.current = currentUser;

  useEffect(() => {
    let active = true;

    const loadUserData = async () => {
      try {
        // 1. Food orders: same source and same numbers as the Admin Orders page
        const allOrders = await orderService.getAllOrders();
        if (!active) return;
        const numbers = buildOrderNumberMap(allOrders); // build from ALL orders first
        const mine = allOrders
          .filter((order) => orderBelongsToUser(order, userRef.current))
          .map((order) => ({ order, orderNumber: numbers.get(String(getOrderId(order))) }))
          .sort((a, b) => b.orderNumber - a.orderNumber);
        setOrders(mine);
      } catch (error) {
        console.warn('Profile orders load error:', error);
      }

      try {
        // 2. Event & function bookings from localStorage
        const storedBookings = localStorage.getItem('habesha_event_bookings');
        const allBookings = storedBookings ? JSON.parse(storedBookings) : [];
        if (active) {
          setBookings(
            Array.isArray(allBookings)
              ? allBookings.filter((b) => orderBelongsToUser(b, userRef.current))
              : []
          );
        }
      } catch (error) {
        console.warn('Profile bookings load error:', error);
        if (active) setBookings([]);
      }
    };

    loadUserData();
    const interval = setInterval(loadUserData, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setTimeout(() => {
      const updatedUser = { ...currentUser, name: name.trim() };
      localStorage.setItem('habesha_user', JSON.stringify(updatedUser));
      toast.success('Profile details updated successfully!');
      setIsUpdating(false);
    }, 500);
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('habesha_user');
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const getStatusBadge = (status) => {
    const currentStatus = status || 'Pending';
    switch (currentStatus.toLowerCase()) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-full border border-amber-500/25">
            <ClockIcon className="w-3.5 h-3.5" /> PENDING
          </span>
        );
      case 'preparing':
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-full border border-blue-500/25">
            <TruckIcon className="w-3.5 h-3.5" /> {currentStatus.toUpperCase()}
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/25">
            <CheckCircleIcon className="w-3.5 h-3.5" /> COMPLETED
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold rounded-full border border-red-500/25">
            <XCircleIcon className="w-3.5 h-3.5" /> REJECTED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-500/10 text-gray-600 text-xs font-bold rounded-full">
            {currentStatus.toUpperCase()}
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 animate-in fade-in duration-500 space-y-10">

      {/* Navigation Return */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors group"
      >
        <ArrowLeftIcon className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Home</span>
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Customer Profile & Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your account settings and track live food orders & event approvals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Left Sidebar Menu / Quick Links */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80 text-center">
            <div className="w-20 h-20 mx-auto bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center font-black text-2xl mb-4 border border-amber-500/20">
              {name ? name.charAt(0).toUpperCase() : 'U'}
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{name}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{email}</p>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
              <ShieldCheckIcon className="h-4 w-4" />
              <span>Verified Account</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-3 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80 space-y-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              <span>Logout Session</span>
            </button>
          </div>
        </div>

        {/* Right Main Profile, Orders & Event Bookings Feed */}
        <div className="md:col-span-2 space-y-8">

          {/* Account Information Form */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Account Information</h2>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 text-gray-900 dark:text-white text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-2">
                  Email Address <span className="text-xs text-gray-400 lowercase font-normal">(cannot be changed)</span>
                </label>
                <div className="relative">
                  <EnvelopeIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full pl-11 pr-4 py-3 bg-gray-100 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-500 dark:text-gray-400 text-sm font-medium cursor-not-allowed"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl transition shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50 mt-4 text-sm"
              >
                {isUpdating ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>

          {/* Live Food Orders History Section */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShoppingBagIcon className="w-6 h-6 text-amber-500" /> Live Food Orders History
              </h2>
              <span className="px-3 py-1 bg-amber-500/10 text-amber-600 font-extrabold rounded-full text-xs">
                {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
              </span>
            </div>

            <div className="space-y-4">
              {orders.map(({ order: ord, orderNumber }) => (
                <div key={getOrderId(ord)} className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-gray-900 dark:text-white text-sm">Order #{orderNumber}</span>
                      <p className="text-[11px] text-gray-400 mt-0.5">{formatOrderDate(ord)}</p>
                    </div>
                    {getStatusBadge(ord.status)}
                  </div>

                  <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    📦 {getFoodText(ord)}
                  </div>

                  {ord.specificAddress && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <MapPinIcon className="w-3.5 h-3.5 text-amber-500" /> {ord.city || 'Jimma'} - {ord.specificAddress}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-800 text-xs font-bold">
                    <span className="text-gray-500">Customer: {getCustomerName(ord)}</span>
                    <span className="text-gray-900 dark:text-white font-black text-sm">{formatETB(getTotalAmount(ord))}</span>
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="text-center py-8 text-gray-500 font-medium text-xs">
                  No food orders placed yet. Explore the menu and place your first order!
                </div>
              )}
            </div>
          </div>

          {/* Live Event & Function Bookings Status Section */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CalendarDaysIcon className="w-6 h-6 text-amber-500" /> Event & Function Bookings Status
              </h2>
              <span className="px-3 py-1 bg-amber-500/10 text-amber-600 font-extrabold rounded-full text-xs">
                {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
              </span>
            </div>

            <div className="space-y-4">
              {(bookings || []).map((b, index) => {
                const bookingId = b._id || b.id || (index + 1);

                return (
                  <div key={bookingId} className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-gray-900 dark:text-white text-sm">{b.packageTitle || 'Event Package'}</span>
                        <p className="text-[11px] text-gray-400 mt-0.5">Booked on: {b.timestamp || 'Recent'}</p>
                      </div>
                      {getStatusBadge(b.status)}
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>👥 {b.guests || 1} Guests</span>
                      <span>📅 Date: {b.date || 'TBD'}</span>
                      <span className="bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-md font-bold">{b.category || 'Event'}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-500">
                      <span>Ref ID: #{bookingId}</span>
                      <span className="text-amber-600 dark:text-amber-400 font-extrabold">Habesha Event Suite</span>
                    </div>
                  </div>
                );
              })}

              {bookings.length === 0 && (
                <div className="text-center py-8 text-gray-500 font-medium text-xs">
                  No event or function bookings found.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
