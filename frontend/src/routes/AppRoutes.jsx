import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Home from '../pages/Home';
import Menu from '../pages/Menu';
import Cart from '../pages/Cart';
import Reservation from '../pages/Reservation';
import Checkout from '../pages/Checkout';
import Orders from '../pages/Orders';
import Profile from '../pages/Profile';
import FunctionsPage from '../pages/FunctionsPage';
import EventsPage from '../pages/EventsPage';
import RoomsPage from '../pages/RoomsPage';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminRoute from '../components/AdminRoute';
import RoomBooking from '../pages/RoomBooking';
// Admin Imports
import AdminLogin from '../pages/AdminLogin';
import AdminLayout from '../components/AdminLayout';
import AdminDashboard from '../pages/AdminDashboard';
import AdminProducts from '../pages/AdminProducts';
import AdminOrders from '../pages/AdminOrders';
import AdminUsers from '../pages/AdminUsers';
import AdminEvents from '../pages/AdminEvents';
import AdminReservations from '../pages/AdminReservations';
import AdminMessages from '../pages/AdminMessages';
import AdminContent from '../pages/AdminContent';
import AdminRoomBookings from '../pages/AdminRoomBookings';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Not linked anywhere on the public site. Admins type or bookmark this address. */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Whole admin area: only a logged-in admin can open it */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="reservations" element={<AdminReservations />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="room-bookings" element={<AdminRoomBookings />} />
      </Route>

      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="cart" element={<Cart />} />

        <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="reservation" element={<ProtectedRoute><Reservation /></ProtectedRoute>} />

        <Route path="gallery" element={<Navigate to="/#gallery" replace />} />
        <Route path="about" element={<Navigate to="/#about" replace />} />
        <Route path="contact" element={<Navigate to="/#contact" replace />} />

        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        <Route path="functions-groups" element={<FunctionsPage />} />
        <Route path="music-events" element={<EventsPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="book-room" element={<ProtectedRoute><RoomBooking /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;