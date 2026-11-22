import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { ContentProvider } from './context/ContentContext';
import AppRoutes from './routes/AppRoutes';
import DomTranslator from './components/DomTranslator';

const App = () => {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <ContentProvider>
            <CartProvider>
              <AppRoutes />
              <DomTranslator />
              <ToastContainer position="top-right" autoClose={3000} />
            </CartProvider>
          </ContentProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
};

export default App;