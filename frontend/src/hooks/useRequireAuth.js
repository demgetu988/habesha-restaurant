import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

// Same rule the Menu page uses before ordering:
// a visitor who is not signed in is sent to the login page (which also has "Create an account"),
// and after signing in or registering is brought back to the page they came from.
//
//   const requireAuth = useRequireAuth();
//   <button onClick={() => requireAuth(() => openBooking(pkg))}>Inquire Package</button>
export const useRequireAuth = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (action, { message = 'Please sign in or create an account to book.' } = {}) => {
    if (isAuthenticated) return action();

    toast.info(message);
    navigate('/login', {
      state: { from: { pathname: location.pathname } }
    });
    return undefined;
  };
};

export default useRequireAuth;
