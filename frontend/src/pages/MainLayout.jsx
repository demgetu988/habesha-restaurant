import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/**
 * MainLayout
 * This component acts as the global wrapper for the customer-facing side of the application.
 * It includes global providers, toast notifications, and scroll management.
 */
const MainLayout = () => {
  const { pathname } = useLocation();

  // Scroll to top on route change to maintain professional feel
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Global Navbar */}
      <Navbar />

      {/* Global Toast Container for notifications (e.g., "Added to Cart") */}
      <ToastContainer 
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      {/* Main Content Area */}
      {/* animate-in fade-in provides a professional feel during page transitions */}
      <main className="flex-grow container mx-auto px-4 py-8 animate-in fade-in duration-500">
        <Outlet />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
};

export default MainLayout; 
