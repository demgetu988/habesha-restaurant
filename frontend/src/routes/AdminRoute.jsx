import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Only a logged-in user whose role is "admin" can see the children.
//  - not logged in      -> sent to /admin/login
//  - logged in as user  -> sent back to the home page
// This protects what the browser shows. The server must ALSO check the role
// (the `protect` + `admin` middleware) on every admin API route.
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // If your AuthContext exposes `loading` while it restores the saved login, wait for it.
  // If it does not, `loading` is undefined and this line does nothing.
  if (loading) return null;

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
