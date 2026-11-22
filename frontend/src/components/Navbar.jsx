import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageToggle from './LanguageToggle';
import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  UserCircleIcon,
  UserPlusIcon,
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  CalendarDaysIcon,
  MusicalNoteIcon,
  KeyIcon,
  PhotoIcon,
  InformationCircleIcon,
  PhoneIcon,
  ShoppingBagIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';

// The cart items use `qty` (Checkout) but some code used `quantity`.
// This accepts both so the badge never shows NaN.
const getItemQty = (item) => Number(item.qty ?? item.quantity ?? 1) || 1;

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const [isDark, setIsDark] = useState(false);
  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + getItemQty(item), 0);

  // Uses the translation if it exists, otherwise the plain English name
  const label = (key, fallback) => {
    const value = t(key);
    return value && value !== key ? value : fallback;
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Keep the search box in sync with the URL (for example after "Clear search")
  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  // While the person is on the menu page, filter the dishes as they type
  useEffect(() => {
    if (location.pathname !== '/menu') return;
    const id = setTimeout(() => {
      const next = searchTerm.trim();
      if (next === urlSearch) return;
      navigate(next ? `/menu?search=${encodeURIComponent(next)}` : '/menu', { replace: true });
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const toggleDark = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const next = searchTerm.trim();
    navigate(next ? `/menu?search=${encodeURIComponent(next)}` : '/menu');
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    if (path.includes('#')) {
      return location.pathname + location.hash === path;
    }
    return location.pathname === path && !location.hash;
  };

  const navLinks = [
    { name: 'Home', labelKey: 'nav.home', path: '/', icon: HomeIcon },
    { name: 'Menu', labelKey: 'nav.menu', path: '/menu', icon: ShoppingBagIcon },
    {
      name: 'Reserve',
      labelKey: 'nav.reserve',
      path: '/reservation',
      icon: CalendarDaysIcon,
      dropdownItems: [
        { name: 'Select Date', labelKey: 'res.date', hash: '#date' },
        { name: 'Time', labelKey: 'res.time', hash: '#time' },
        { name: 'Number of Guests', labelKey: 'res.guests', hash: '#guests' },
        { name: 'Special Request', labelKey: 'res.requests', hash: '#requests' },
        { name: 'Book Table', labelKey: 'res.book', hash: '#submit' }
      ]
    },
    { name: 'Events', labelKey: 'nav.events', path: '/music-events', icon: MusicalNoteIcon },
    { name: 'Rooms', labelKey: 'nav.rooms', path: '/rooms', icon: KeyIcon },
    { name: 'Gallery', labelKey: 'nav.gallery', path: '/#gallery', icon: PhotoIcon },
    { name: 'About', labelKey: 'nav.about', path: '/#about', icon: InformationCircleIcon },
    { name: 'Contact', labelKey: 'nav.contact', path: '/#contact', icon: PhoneIcon }
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-sm border-b border-gray-100 dark:border-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-3 sm:px-4 py-2">
        <div className="flex items-center justify-between gap-2 xl:gap-3">

          {/* Logo with Habesha Restaurant Brand Image */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <div className="h-9 w-9 xl:h-10 xl:w-10 rounded-lg overflow-hidden bg-emerald-50 dark:bg-emerald-950/40 p-0.5 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <img
                src="/images/habesha-logo.png"
                alt="Habesha Restaurant Logo"
                className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/home.jpg';
                }}
              />
            </div>
            <div className="flex flex-col">
              <span translate="no" className="text-sm xl:text-base font-black text-gray-900 dark:text-white tracking-tight leading-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Habesha
              </span>
              <span className="text-[9px] xl:text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Restaurant
              </span>
            </div>
          </Link>

          {/* Main Desktop Navigation Links */}
          <div className="hidden xl:flex items-center gap-4 2xl:gap-6">
            {navLinks.map((link) => {
              const Icon = link.icon;

              if (link.dropdownItems) {
                return (
                  <div key={link.name} className="relative group py-2">
                    <Link
                      to={link.path}
                      className={`flex items-center gap-1 text-[13px] 2xl:text-sm font-semibold whitespace-nowrap transition-colors ${
                        isActive(link.path)
                          ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                          : 'text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400'
                      }`}
                    >
                      <Icon className={`hidden 2xl:block h-5 w-5 ${isActive(link.path) ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500'}`} />
                      <span>{label(link.labelKey, link.name)}</span>
                      <ChevronDownIcon className="h-3 w-3 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                    </Link>

                    {/* Dropdown Menu Overlay */}
                    <div className="absolute left-0 mt-2 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform scale-95 group-hover:scale-100 border border-gray-100 dark:border-gray-700 z-50">
                      {link.dropdownItems.map((subItem) => (
                        <Link
                          key={subItem.name}
                          to={`${link.path}${subItem.hash}`}
                          className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-emerald-600 transition-colors"
                        >
                          <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full group-hover:bg-emerald-600"></span>
                          <span>{label(subItem.labelKey, subItem.name)}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center gap-1 text-[13px] 2xl:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive(link.path)
                      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                      : 'text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                >
                  <Icon className={`hidden 2xl:block h-5 w-5 ${isActive(link.path) ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500'}`} />
                  <span>{label(link.labelKey, link.name)}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop Utility Actions */}
          <div className="hidden xl:flex items-center gap-2 2xl:gap-4">
            <form onSubmit={handleSearch} role="search" className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-1 border border-transparent focus-within:border-emerald-500/30 transition-all">
              <input
                type="text"
                placeholder={t('nav.search')}
                aria-label={t('nav.search')}
                className="bg-transparent outline-none text-xs dark:text-white w-24 2xl:w-36"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" aria-label="Search" className="text-gray-500 hover:text-emerald-600 transition-colors cursor-pointer">
                <MagnifyingGlassIcon className="h-4 w-4" />
              </button>
            </form>

            <Link to="/cart" className="relative flex items-center gap-1 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition group">
              <ShoppingBagIcon className="h-5 w-5 text-gray-500 group-hover:scale-110 transition-transform" />
              <span className="hidden 2xl:inline">{t('nav.cart')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-emerald-600 text-white text-[10px] font-black rounded-full h-4 min-w-4 px-1 flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </Link>

            <LanguageToggle />

            <button onClick={toggleDark} aria-label="Toggle dark mode" className="p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer">
              {isDark ? <SunIcon className="h-4 w-4 text-yellow-400" /> : <MoonIcon className="h-4 w-4 text-gray-700" />}
            </button>

            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-1.5 text-gray-700 dark:text-gray-300 hover:text-emerald-600 transition cursor-pointer">
                  <UserCircleIcon className="h-6 w-6 text-emerald-600" />
                  <span translate="no" className="text-[13px] 2xl:text-sm font-semibold max-w-[90px] truncate">{user.name}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform scale-95 group-hover:scale-100 border border-gray-100 dark:border-gray-700 z-50">
                  <Link to="/profile" className="block px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.profile')}</Link>
                  <Link to="/profile" className="block px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.myOrders')}</Link>
                  {/* Only a logged-in admin ever sees this link */}
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.admin')}</Link>
                  )}
                  <div className="my-1 border-t border-gray-100 dark:border-gray-700"></div>
                  <button onClick={logout} className="block w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer">{t('nav.logout')}</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {/* Public visitors only see the normal user Login + Register.
                    The admin login page (/admin/login) is NOT linked anywhere on the site. */}
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 px-2.5 py-1.5 rounded-xl transition-colors"
                >
                  <UserCircleIcon className="h-4 w-4 text-gray-500" />
                  <span>{t('nav.login')}</span>
                </Link>

                <Link
                  to="/register"
                  className="flex items-center gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl transition shadow-md shadow-emerald-600/20"
                >
                  <UserPlusIcon className="h-3.5 w-3.5" />
                  <span>{t('nav.register')}</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile / Tablet Hamburger Controls */}
          <div className="xl:hidden flex items-center gap-2">
            <LanguageToggle />
            <button onClick={toggleDark} aria-label="Toggle dark mode" className="p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 cursor-pointer">
              {isDark ? <SunIcon className="h-4 w-4 text-yellow-400" /> : <MoonIcon className="h-4 w-4 text-gray-700" />}
            </button>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Menu" className="text-gray-700 dark:text-gray-300 p-1 cursor-pointer">
              {isMobileMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="xl:hidden pt-3 pb-2 space-y-3 border-t border-gray-100 dark:border-gray-800 mt-2 max-h-[calc(100vh-4.5rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-200">

            {/* Mobile Search Input */}
            <form onSubmit={handleSearch} role="search" className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl px-3.5 py-2">
              <input
                type="text"
                placeholder={t('nav.search')}
                aria-label={t('nav.search')}
                className="bg-transparent outline-none text-xs dark:text-white w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" aria-label="Search" className="text-gray-500 hover:text-emerald-600 cursor-pointer">
                <MagnifyingGlassIcon className="h-4 w-4" />
              </button>
            </form>

            {/* Mobile Nav Links List */}
            <div className="space-y-3">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <div key={link.name} className="space-y-1">
                    <Link
                      to={link.path}
                      onClick={() => !link.dropdownItems && setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-emerald-600"
                    >
                      <Icon className="h-5 w-5 text-gray-500" />
                      <span>{label(link.labelKey, link.name)}</span>
                    </Link>

                    {link.dropdownItems && (
                      <div className="pl-8 space-y-2 pt-1 border-l-2 border-gray-100 dark:border-gray-800 ml-2.5">
                        {link.dropdownItems.map((subItem) => (
                          <Link
                            key={subItem.name}
                            to={`${link.path}${subItem.hash}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-emerald-600"
                          >
                            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                            <span>{label(subItem.labelKey, subItem.name)}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Mobile Bottom Actions */}
            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-col space-y-3">
              <Link
                to="/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-2.5 rounded-xl"
              >
                <div className="flex items-center gap-2">
                  <ShoppingBagIcon className="h-5 w-5 text-gray-500" />
                  <span>{t('nav.shoppingCart')}</span>
                </div>
                <span className="bg-emerald-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {cartCount} {t('nav.items')}
                </span>
              </Link>

              {user ? (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold text-gray-400 px-1">{t('nav.loggedInAs')} <span translate="no">{user.name}</span></div>
                  <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('nav.profile')}</Link>
                  <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('nav.myOrders')}</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('nav.admin')}</Link>
                  )}
                  <button
                    onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                    className="w-full text-left text-sm font-bold text-red-500 pt-1 cursor-pointer"
                  >
                    {t('nav.logout')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 py-3 rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <UserCircleIcon className="w-4 h-4 text-emerald-600" />
                    <span>{t('nav.login')}</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center text-xs font-bold bg-emerald-600 text-white py-3 rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                  >
                    <UserPlusIcon className="w-4 h-4" />
                    <span>{t('nav.register')}</span>
                  </Link>
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;