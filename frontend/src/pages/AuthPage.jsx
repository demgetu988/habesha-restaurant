import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to target destination after login, or default to home
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Pass user payload to AuthContext
    const userData = {
      name: isLogin ? (formData.name || 'Customer') : formData.name,
      email: formData.email,
    };
    
    login(userData);
    navigate(from, { replace: true });
  };

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    setFormData({ name: '', email: '', password: '' });
  };

  return (
    <div className="max-w-md mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
      <h2 className="text-2xl font-black text-center mb-2 text-gray-900 dark:text-white">
        {isLogin ? 'Sign In to Continue' : 'Create an Account'}
      </h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-6">
        {isLogin
          ? 'Please login to place your order or book a table.'
          : 'Register to complete your reservation or order.'}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="block text-xs font-bold uppercase mb-1 text-gray-700 dark:text-gray-300">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              required={!isLogin}
              placeholder="Abebe Bikila"
              className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              onChange={handleChange}
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-gray-700 dark:text-gray-300">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            required
            placeholder="name@example.com"
            className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase mb-1 text-gray-700 dark:text-gray-300">
            Password
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            required
            placeholder="••••••••"
            className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
            onChange={handleChange}
          />
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition shadow-lg shadow-emerald-600/20 active:scale-[0.98]"
        >
          {isLogin ? 'Sign In & Continue' : 'Register & Continue'}
        </button>
      </form>

      <div className="text-center mt-6">
        <button
          type="button"
          onClick={toggleMode}
          className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
        >
          {isLogin
            ? "Don't have an account? Register here"
            : 'Already have an account? Sign In'}
        </button>
      </div>
    </div>
  );
};

export default AuthPage;