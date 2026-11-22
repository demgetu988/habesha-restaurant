// src/pages/AdminDashboard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { foodService } from '../services/foodService';
import OrderStatus from '../components/OrderStatus';
import { toast } from 'react-toastify';
import { useLanguage } from '../context/LanguageContext';
import { adminTexts } from '../i18n/AdminTexts';
import { 
  CurrencyDollarIcon, 
  UsersIcon, 
  ShoppingBagIcon,
  SparklesIcon,
  CalendarDaysIcon,
  ShieldCheckIcon,
  KeyIcon,
  ArrowRightIcon,
  ClipboardDocumentListIcon,
  RectangleStackIcon
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const t = (key) => {
    if (language === 'en') return key;
    const col = language === 'am' ? 1 : language === 'om' ? 2 : 0;
    const found = adminTexts.find((row) => row[0].toLowerCase() === key.toLowerCase());
    return found ? found[col] : key;
  };

  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, totalUsers: 42, revenue: 0 });
  
  const [eventMetrics] = useState({ activeGroups: 12, upcomingEvents: 4 });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      toast.error("Unauthorized access. Admin privileges required.");
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const ordersRes = await orderService.getAll();
        const foodsRes = await foodService.getAll();
        
        const fetchedOrders = ordersRes.data || ordersRes || [];
        const fetchedFoods = foodsRes.data || foodsRes || [];

        setOrders(fetchedOrders);
        setFoods(fetchedFoods);
        setStats({
          totalOrders: fetchedOrders.length,
          totalUsers: 42,
          revenue: fetchedOrders.reduce((acc, o) => acc + (Number(o.total || o.total_price) || 0), 0),
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      }
    };
    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const StatCard = ({ title, value, icon: Icon, color, onClick }) => (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-gray-700/80 flex items-center justify-between cursor-pointer hover:border-amber-500/50 hover:scale-[1.02] transition-all group"
    >
      <div className="flex items-center space-x-4">
        <div className={`p-4 rounded-2xl shadow-md ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-gray-400 dark:text-gray-400 text-xs font-bold uppercase tracking-wider">{title}</p>
          <p className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mt-0.5">{value}</p>
        </div>
      </div>
      <ArrowRightIcon className="w-5 h-5 text-gray-300 group-hover:text-amber-500 group-hover:translate-x-1.5 transition-all" />
    </div>
  );

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 px-4 sm:px-6 py-6 max-w-7xl mx-auto pb-28">
      
      {/* 🔐 ADMIN CREDENTIALS QUICK REFERENCE BANNER */}
      <div className="bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/30 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-amber-500 text-black rounded-2xl font-black shadow-md shadow-amber-500/20">
            <KeyIcon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-black text-gray-900 dark:text-white">Admin Credentials Reference</h4>
            <p className="text-xs text-gray-600 dark:text-gray-300 font-mono mt-0.5">
              Email: <span className="text-amber-600 dark:text-amber-400 font-bold">demisgetu12@gmail.com</span> | Password: <span className="text-amber-600 dark:text-amber-400 font-bold">123456</span>
            </p>
          </div>
        </div>
        <span className="text-xs bg-amber-500/20 text-amber-700 dark:text-amber-300 font-extrabold px-3.5 py-1.5 rounded-xl border border-amber-500/30">
          {t('Active Session Verified') || 'Active Session Verified'}
        </span>
      </div>

      {/* 🌟 PREMIUM HERO BANNER: FUNCTIONS, GROUPS & EVENTS */}
      <div 
        className="relative rounded-3xl overflow-hidden bg-cover bg-center min-h-[280px] flex items-center shadow-2xl border border-gray-100 dark:border-gray-800"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80')` 
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/40 backdrop-blur-[1px]"></div>
        
        <div className="relative z-10 p-6 sm:p-8 md:p-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-black tracking-widest uppercase bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20">
              <SparklesIcon className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
              Habesha Operations Center
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              Functions, Groups & <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">Events Hub</span>
            </h1>
            <p className="text-gray-200 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
              Oversee high-volume banquets, track specialized catering schedules, group seating configurations, and large party assignments smoothly.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4 w-full">
            <div 
              onClick={() => navigate('/admin/events')}
              className="bg-white/10 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/15 hover:bg-white/20 transition-all duration-200 shadow-xl group cursor-pointer"
            >
              <h4 className="text-amber-400 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <UsersIcon className="w-3.5 h-3.5" /> Groups
              </h4>
              <p className="text-2xl sm:text-3xl font-black text-white mt-1 group-hover:translate-x-1 transition-transform">{eventMetrics.activeGroups}</p>
              <span className="text-[11px] text-gray-300 font-medium block mt-1">Manage Packages →</span>
            </div>

            <div 
              onClick={() => navigate('/admin/events')}
              className="bg-white/10 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/15 hover:bg-white/20 transition-all duration-200 shadow-xl group cursor-pointer"
            >
              <h4 className="text-emerald-400 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <CalendarDaysIcon className="w-3.5 h-3.5" /> Events
              </h4>
              <p className="text-2xl sm:text-3xl font-black text-white mt-1 group-hover:translate-x-1 transition-transform">{eventMetrics.upcomingEvents}</p>
              <span className="text-[11px] text-gray-300 font-medium block mt-1">Manage Events →</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-wider">{t('Dashboard') || 'Restaurant Overview'}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-0.5">Real-time indicators tracking standard restaurant performance patterns.</p>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 self-start sm:self-auto">
          <ShieldCheckIcon className="w-4 h-4" /> {t('Admin Portal') || 'Admin Authorized'}
        </div>
      </div>

      {/* QUICK STATS CARDS WITH NAVIGATION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          title={t('Orders Management Center') || 'Total Orders'} 
          value={stats.totalOrders} 
          icon={ShoppingBagIcon} 
          color="bg-emerald-600 shadow-emerald-600/30" 
          onClick={() => navigate('/admin/orders')} 
        />
        <StatCard 
          title={t('Total Amount') || 'Revenue'} 
          value={`${stats.revenue.toFixed(2)} ETB`} 
          icon={CurrencyDollarIcon} 
          color="bg-amber-600 shadow-amber-600/30" 
          onClick={() => navigate('/admin/orders')} 
        />
        <StatCard 
          title={t('Users') || 'Total Users'} 
          value={stats.totalUsers} 
          icon={UsersIcon} 
          color="bg-purple-600 shadow-purple-600/30" 
          onClick={() => navigate('/admin/users')} 
        />
        <StatCard 
          title={t('Products') || 'Menu Items'} 
          value={foods.length} 
          icon={RectangleStackIcon} 
          color="bg-blue-600 shadow-blue-600/30" 
          onClick={() => navigate('/admin/products')} 
        />
      </div>

      {/* QUICK ACTIONS & RECENT ORDERS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2.5">
              <ClipboardDocumentListIcon className="w-5 h-5 text-amber-500" /> {t('Orders Management Center') || 'Recent Orders'}
            </h2>
            <button 
              onClick={() => navigate('/admin/orders')}
              className="text-xs font-extrabold text-amber-600 hover:text-amber-700 dark:text-amber-400 hover:underline"
            >
              {t('View All Orders') || 'View All Orders →'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-400 uppercase text-[11px] font-black tracking-wider">
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left pb-4">{t('Order ID')}</th>
                  <th className="text-left pb-4">{t('Total Amount')}</th>
                  <th className="text-right pb-4">{t('Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
                {orders.slice(0, 6).map(order => (
                  <tr key={order._id || order.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/40 transition">
                    <td className="py-4 font-mono font-bold text-gray-700 dark:text-gray-300">#{order._id ? order._id.slice(-6) : order.id}</td>
                    <td className="py-4 font-extrabold text-emerald-600 dark:text-emerald-400">{order.total || order.total_price} ETB</td>
                    <td className="py-4 text-right"><OrderStatus status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* QUICK MANAGEMENT SHORTCUTS CARD */}
        <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-1.5">{t('Management Suite') || 'Management Suite'}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">Quickly access dedicated admin control panels for full operations.</p>
            
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/admin/products')}
                className="w-full py-3.5 px-4 bg-gray-50 dark:bg-gray-800/60 hover:bg-amber-500/10 hover:text-amber-500 text-gray-800 dark:text-gray-200 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-between transition cursor-pointer border border-gray-100 dark:border-gray-700/50"
              >
                <span>📦 {t('Products')} & Menu Control</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <button 
                onClick={() => navigate('/admin/orders')}
                className="w-full py-3.5 px-4 bg-gray-50 dark:bg-gray-800/60 hover:bg-amber-500/10 hover:text-amber-500 text-gray-800 dark:text-gray-200 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-between transition cursor-pointer border border-gray-100 dark:border-gray-700/50"
              >
                <span>📋 {t('Orders Management')}</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <button 
                onClick={() => navigate('/admin/users')}
                className="w-full py-3.5 px-4 bg-gray-50 dark:bg-gray-800/60 hover:bg-amber-500/10 hover:text-amber-500 text-gray-800 dark:text-gray-200 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-between transition cursor-pointer border border-gray-100 dark:border-gray-700/50"
              >
                <span>👥 {t('Users')} & Accounts Control</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <button 
                onClick={() => navigate('/admin/events')}
                className="w-full py-3.5 px-4 bg-gray-50 dark:bg-gray-800/60 hover:bg-amber-500/10 hover:text-amber-500 text-gray-800 dark:text-gray-200 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-between transition cursor-pointer border border-gray-100 dark:border-gray-700/50"
              >
                <span>✨ {t('Live Entertainment') || 'Events & Functions Hub'}</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
            <span className="text-[11px] text-gray-400 font-bold tracking-wide">Habesha Restaurant Control Panel v2.5</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;