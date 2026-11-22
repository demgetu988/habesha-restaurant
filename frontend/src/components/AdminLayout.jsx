import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  UsersIcon,
  CalendarDaysIcon,
  EnvelopeIcon,
  SparklesIcon,
  PencilSquareIcon,
  BuildingOffice2Icon,
  ArrowRightOnRectangleIcon,
  ShieldCheckIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useState } from 'react';

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/admin', icon: HomeIcon },
    { name: 'Products / Menu', path: '/admin/products', icon: ShoppingBagIcon },
    { name: 'Orders Management', path: '/admin/orders', icon: ClipboardDocumentListIcon },
    { name: 'Reservations', path: '/admin/reservations', icon: CalendarDaysIcon },
    { name: 'Messages', path: '/admin/messages', icon: EnvelopeIcon },
    { name: 'Events & Functions', path: '/admin/events', icon: SparklesIcon },
    { name: 'Site Content', path: '/admin/content', icon: PencilSquareIcon },
    { name: 'Users Control', path: '/admin/users', icon: UsersIcon },
    { name: 'Room Bookings', path: '/admin/room-bookings', icon: BuildingOffice2Icon }
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex-col shadow-sm">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
              Habesha <span className="text-amber-500">Admin</span>
            </h1>
            <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[180px]">{user?.email}</p>
          </div>
          <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
            <ShieldCheckIcon className="w-5 h-5" />
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-black' : 'text-gray-400'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-2xl font-bold text-sm transition-colors cursor-pointer"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Top Navbar */}
        <header className="md:hidden flex items-center justify-between bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h1 className="text-lg font-black text-gray-900 dark:text-white">Habesha Admin</h1>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-600 dark:text-gray-300 rounded-xl bg-gray-100 dark:bg-gray-800"
          >
            {mobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </header>

        {mobileMenuOpen && (
          <div className="md:hidden absolute inset-x-0 top-[65px] bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 space-y-2 z-50 shadow-xl max-h-[80vh] overflow-y-auto">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm ${
                    isActive ? 'bg-amber-500 text-black' : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
            <button
              onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-red-600 font-bold text-sm"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" /> Logout
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;