import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import {
  Squares2X2Icon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  CalendarDaysIcon,
  EnvelopeIcon,
  MusicalNoteIcon,
  UserGroupIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { orderService } from '../services/orderService';
import { contactService } from '../services/contactService';
import { reservationService } from '../services/reservationService';

const AdminLayout = () => {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [badges, setBadges] = useState({ orders: 0, reservations: 0, messages: 0 });

  // Counts shown next to the sidebar links: new orders, pending bookings, unread messages
  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;

    const refresh = async () => {
      try {
        const [orders, reservations, messages] = await Promise.all([
          orderService.getAllOrders(),
          reservationService.getAll(),
          contactService.getAll()
        ]);
        if (!active) return;
        setBadges({
          orders: (orders || []).filter((o) => !o.status || o.status === 'Pending').length,
          reservations: (reservations || []).filter((r) => (r.status || 'Pending') === 'Pending').length,
          messages: (messages || []).filter((m) => !m.read).length
        });
      } catch (e) {
        // badges are optional; ignore errors
      }
    };

    refresh();
    const interval = setInterval(refresh, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user?.role]);

  // 1. Wait for auth check to finish before redirecting
  if (loading) return <div className="flex h-screen items-center justify-center bg-gray-900 text-white">Loading...</div>;

  // 2. Protect route
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

  const navLinks = [
    { name: 'Dashboard', path: '/admin', icon: Squares2X2Icon },
    { name: 'Products', path: '/admin/products', icon: ShoppingBagIcon },
    { name: 'Orders', path: '/admin/orders', icon: ClipboardDocumentListIcon, badge: badges.orders },
    { name: 'Reservations', path: '/admin/reservations', icon: CalendarDaysIcon, badge: badges.reservations },
    { name: 'Messages', path: '/admin/messages', icon: EnvelopeIcon, badge: badges.messages },
    { name: 'Events', path: '/admin/events', icon: MusicalNoteIcon },
    { name: 'Users', path: '/admin/users', icon: UserGroupIcon }
  ];

  const renderBadge = (link, isActive) =>
    link.badge > 0 ? (
      <span
        className={`ml-auto text-[10px] font-black rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center ${
          isActive ? 'bg-white text-emerald-700' : 'bg-amber-500 text-black'
        }`}
      >
        {link.badge > 99 ? '99+' : link.badge}
      </span>
    ) : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col md:flex-row">

      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <img src="/images/habesha-logo.png" alt="Logo" className="h-8 w-8 object-contain" />
          <span className="font-black text-gray-900 dark:text-white">Admin Portal</span>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Menu"
          className="text-gray-700 dark:text-gray-300 p-1 cursor-pointer"
        >
          {isMobileOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {isMobileOpen && (
        <div className="md:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4 space-y-2 z-30 animate-in slide-in-from-top-2 duration-200">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium text-sm">{link.name}</span>
                {renderBadge(link, isActive)}
              </Link>
            );
          })}
          <button
            onClick={() => { logout(); setIsMobileOpen(false); }}
            className="flex w-full items-center space-x-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col justify-between shrink-0 min-h-screen sticky top-0">
        <div>
          <div className="p-6 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700/50">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-1 border border-emerald-500/20 flex items-center justify-center">
              <img src="/images/habesha-logo.png" alt="Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900 dark:text-white leading-tight">Habesha</h2>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Admin Portal</span>
            </div>
          </div>
          <nav className="mt-6 px-4 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 font-bold'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium text-sm">{link.name}</span>
                  {renderBadge(link, isActive)}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700/50">
          <button
            onClick={logout}
            className="flex w-full items-center space-x-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 hidden md:flex items-center justify-between px-8 sticky top-0 z-30">
          <h1 className="text-lg font-black text-gray-800 dark:text-white capitalize">
            {location.pathname.split('/').pop() || 'Dashboard'}
          </h1>
          <div className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 px-3 py-1.5 rounded-xl">
            Welcome, {user.name}
          </div>
        </header>

        <div className="p-4 md:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
