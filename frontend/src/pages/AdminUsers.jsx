import { useState, useEffect } from 'react';
import { 
  UsersIcon, 
  ShieldCheckIcon, 
  UserIcon, 
  TrashIcon, 
  ArrowPathIcon,
  ShoppingBagIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import api from '../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    foodCustomers: 0,
    eventBookings: 0
  });

  useEffect(() => {
    fetchUsersAndMetrics();
    const interval = setInterval(fetchUsersAndMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchUsersAndMetrics = async () => {
    let fetchedUsers = [];
    
    // 1. Fetch registered users from backend or fallback to localStorage registry
    try {
      const res = await api.get('/users');
      fetchedUsers = res.data || res || [];
      if (fetchedUsers.length === 0) throw new Error("Empty backend list");
    } catch (error) {
      const storedUsers = localStorage.getItem('habesha_users');
      if (storedUsers) {
        fetchedUsers = JSON.parse(storedUsers);
      } else {
        // Default initial registered users if none exist yet
        fetchedUsers = [
          { id: 1, name: 'Demis Getu', email: 'demisgetu12@gmail.com', role: 'admin', joined: '2026-02-15' },
          { id: 2, name: 'Abebe Kebede', email: 'abebe.k@gmail.com', role: 'customer', joined: '2026-03-10' }
        ];
        localStorage.setItem('habesha_users', JSON.stringify(fetchedUsers));
      }
    }

    setUsers(fetchedUsers);

    // 2. Calculate platform analytics metrics (Total accounts, Food menu orders, Event bookings)
    try {
      const ordersStored = localStorage.getItem('habesha_orders');
      const orders = ordersStored ? JSON.parse(ordersStored) : [];
      const uniqueFoodCustomers = new Set(orders.map(o => o.customer || o.customerName)).size;

      const bookingsStored = localStorage.getItem('habesha_event_bookings');
      const bookings = bookingsStored ? JSON.parse(bookingsStored) : [];

      setMetrics({
        totalUsers: fetchedUsers.length,
        foodCustomers: uniqueFoodCustomers > 0 ? uniqueFoodCustomers : orders.length,
        eventBookings: bookings.length
      });
    } catch (err) {
      console.warn("Metrics calculation error:", err);
    }
  };

  const handleToggleRole = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    try {
      await api.put(`/users/${id}/role`, { role: newRole });
    } catch (error) {
      // Handled locally
    }
    const updatedUsers = users.map(u => (u._id === id || u.id === id) ? { ...u, role: newRole } : u);
    setUsers(updatedUsers);
    localStorage.setItem('habesha_users', JSON.stringify(updatedUsers));
    toast.success(`User role updated to ${newRole}`);
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to remove this user account?')) {
      try {
        await api.delete(`/users/${id}`);
      } catch (error) {
        // Handled locally
      }
      const updatedUsers = users.filter(u => (u._id || u.id) !== id);
      setUsers(updatedUsers);
      localStorage.setItem('habesha_users', JSON.stringify(updatedUsers));
      toast.success('User account removed successfully.');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            Users & Account Control Center
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
            Oversee registered customer accounts, platform metrics, and roles
          </p>
        </div>
      </div>

      {/* Platform Analytics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-amber-500/10 text-amber-600 rounded-2xl">
            <UsersIcon className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Registered Accounts</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{metrics.totalUsers}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-blue-500/10 text-blue-600 rounded-2xl">
            <ShoppingBagIcon className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-blue-500 uppercase tracking-wider">Menu Food Orders</p>
            <p className="text-3xl font-black text-blue-600 mt-1">{metrics.foodCustomers}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-emerald-500/10 text-emerald-600 rounded-2xl">
            <CalendarDaysIcon className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Events & Functions Bookings</p>
            <p className="text-3xl font-black text-emerald-600 mt-1">{metrics.eventBookings}</p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                <th className="py-4 px-6">User Details</th>
                <th className="py-4 px-6">Email Address</th>
                <th className="py-4 px-6">Role</th>
                <th className="py-4 px-6">Registered Date</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
              {users.map((user) => {
                const userId = user._id || user.id;
                return (
                  <tr key={userId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-4 px-6 font-bold text-gray-900 dark:text-white flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${user.role === 'admin' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-600'}`}>
                        {user.role === 'admin' ? <ShieldCheckIcon className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                      </div>
                      {user.name}
                    </td>
                    <td className="py-4 px-6 text-gray-600 dark:text-gray-300 font-medium text-xs">
                      {user.email}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full inline-flex items-center gap-1 ${
                        user.role === 'admin' 
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' 
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                      }`}>
                        {user.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-500 dark:text-gray-400 text-xs font-medium">
                      {user.joined || '2026-01-01'}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button 
                        onClick={() => handleToggleRole(userId, user.role)}
                        className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-amber-500 hover:text-black rounded-xl transition-all cursor-pointer inline-flex"
                        title="Toggle Role"
                      >
                        <ArrowPathIcon className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(userId)}
                        className="p-2 bg-red-50 dark:bg-red-950/30 text-red-600 hover:bg-red-600 hover:text-white rounded-xl transition-all cursor-pointer inline-flex"
                        title="Delete User"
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
      </div>
    </div>
  );
};

export default AdminUsers;