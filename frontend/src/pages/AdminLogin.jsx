import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { ShieldCheckIcon, EnvelopeIcon, LockClosedIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

// Admin sign-in. The password is checked ONLY by the server (/api/auth/login).
// No email or password is stored in this file, and the browser can no longer
// "make itself" an admin: the account must really have role = "admin" in the database.
const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Normal backend authentication
      const result = await login({ email: email.trim(), password });

      // Use what login returned; fall back to the saved session if it returns nothing
      let loggedIn = result && typeof result === 'object' ? result : null;
      if (!loggedIn) {
        try {
          loggedIn = JSON.parse(localStorage.getItem('user') || 'null');
        } catch (err) {
          loggedIn = null;
        }
      }

      // A normal customer must never stay signed in through the admin door
      if (!loggedIn || loggedIn.role !== 'admin') {
        if (typeof logout === 'function') logout();
        toast.error('This account does not have admin access.');
        return;
      }

      toast.success('Admin Portal Access Granted!');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Invalid admin credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12 bg-gray-950 overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-gray-900/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-gray-800 relative z-10">

        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-amber-400 mb-6 transition-colors group">
          <ArrowLeftIcon className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-amber-500/10 text-amber-400 rounded-2xl mb-3 border border-amber-500/20">
            <ShieldCheckIcon className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Admin Portal</h2>
          <p className="text-gray-400 text-xs mt-1 uppercase tracking-widest font-bold">
            Restricted Management Access
          </p>
        </div>

        <form onSubmit={handleAdminSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Admin Email
            </label>
            <div className="relative">
              <EnvelopeIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                className="w-full pl-11 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-xl outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 text-white text-sm font-medium transition-all"
                placeholder="Admin email"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Admin Password
            </label>
            <div className="relative">
              <LockClosedIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full pl-11 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-xl outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 text-white text-sm font-medium transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:opacity-60 disabled:cursor-not-allowed text-black font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-amber-500/25 active:scale-[0.98] text-sm tracking-wide cursor-pointer mt-2"
          >
            {isLoading ? 'Verifying Admin...' : 'Access Admin Dashboard'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center">
          <p className="text-xs text-gray-500">
            Customer? <Link to="/login" className="text-amber-400 font-bold hover:underline">Go to User Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;