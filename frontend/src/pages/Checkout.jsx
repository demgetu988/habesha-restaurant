import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MapPinIcon, CreditCardIcon, CheckCircleIcon, ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const ETHIOPIAN_CITIES = [
  'Addis Ababa',
  'Jimma',
  'Adama',
  'Hawassa',
  'Bahir Dar',
  'Dire Dawa',
  'Mekelle',
  'Gondar',
  'Bishoftu',
  'Dessie'
];

// No online payment is processed. Every method means: pay physically at the hotel.
const PAY_AT_HOTEL_NOTE =
  'No online payment is taken. Please pay physically at the hotel (cash, Telebirr, CBE Birr, etc.) when you receive or collect your order.';

const PAYMENT_METHODS = [
  { id: 'pay_at_hotel', name: 'Pay at Hotel (Cash)', icon: '💵', description: 'Pay with cash at the hotel' },
  { id: 'telebirr', name: 'Telebirr', icon: '📱', description: 'Pay by Telebirr at the hotel' },
  { id: 'cbe_birr', name: 'CBE Birr', icon: '🏦', description: 'Pay by CBE Birr at the hotel' },
  { id: 'mpesa', name: 'M-Pesa (Safaricom)', icon: '💚', description: 'Pay by M-Pesa at the hotel' },
  { id: 'ebirr', name: 'E-Birr', icon: '💳', description: 'Pay by E-Birr at the hotel' },
  { id: 'awash', name: 'Awash Bank', icon: '🦁', description: 'Pay by Awash mobile banking at the hotel' },
  { id: 'dashen', name: 'Dashen Bank (Amole)', icon: '💳', description: 'Pay by Amole at the hotel' }
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'w-full p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 text-gray-900 dark:text-white';

const labelClass = 'block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-2';

/* ------------------------------------------------------------------
   Helpers: read the real values from the cart (which comes from the menu)
   ------------------------------------------------------------------ */

// "350", 350 or "350 ETB"  ->  350
const parsePrice = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const n = parseFloat(value.replace(/[^0-9.]/g, ''));
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
};

const getFoodName = (item) => item.name || item.title || item.foodName || 'Menu Item';
const getQty = (item) => Number(item.qty ?? item.quantity ?? 1) || 1;

// Real account name of the logged-in user
const getAccountName = (user) => {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem('habesha_user')) || {};
  } catch (e) {
    stored = {};
  }

  const fullFromParts = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();

  const candidates = [
    user?.name,
    user?.fullName,
    fullFromParts,
    user?.username,
    stored.name,
    stored.fullName,
    stored.username,
    user?.email ? user.email.split('@')[0] : null
  ];

  return candidates.find((c) => typeof c === 'string' && c.trim()) || 'Customer';
};

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [selectedCity, setSelectedCity] = useState('Jimma');
  const [specificAddress, setSpecificAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState('pay_at_hotel');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill the email (and phone, if the account has one) from the signed-in account
  useEffect(() => {
    if (!user) return;
    setCustomerEmail((prev) => prev || user.email || '');
    setCustomerPhone((prev) => prev || user.phone || '');
  }, [user]);

  // Total calculated from the real menu price x quantity of each food
  const calculatedTotal = cart.reduce(
    (sum, item) => sum + parsePrice(item.price) * getQty(item),
    0
  );

  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === payment);

  const emailOk = EMAIL_RE.test(customerEmail.trim());
  const step1Valid = specificAddress.trim() && customerPhone.trim().length >= 7 && emailOk;

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;

    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      navigate('/menu');
      return;
    }

    if (!step1Valid) {
      toast.error('Please add your address, phone and a valid email.');
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Real customer name from the user's account
      const officialCustomerName = getAccountName(user);

      // 2. Real food names from the menu, with quantities
      const menuFoodItemsText = cart
        .map((item) => `${getFoodName(item)} (x${getQty(item)})`)
        .join(', ');

      const orderData = {
        // customer info (old fields kept so Profile page still works)
        customer: officialCustomerName,
        customerName: officialCustomerName,
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        user: {
          id: user?._id || user?.id || null,
          name: officialCustomerName,
          email: customerEmail.trim() || user?.email || null
        },

        // food info: name + real menu price + quantity
        itemsText: menuFoodItemsText,
        orderItems: cart.map((item) => ({
          menuItemId: item._id || item.id || null,
          name: getFoodName(item),
          price: parsePrice(item.price),
          quantity: getQty(item)
        })),

        // amount: real menu prices added together
        total: `${calculatedTotal} ETB`,
        totalPrice: calculatedTotal,

        city: selectedCity,
        specificAddress: specificAddress.trim(),
        notes: notes.trim(),

        // payment: nothing is paid online, staff mark it Paid after collecting money
        paymentMethod: payment,
        paymentMode: 'pay_at_hotel',
        paymentStatus: 'Unpaid',
        status: 'Pending'
        // orderNumber, createdAt and date are added by orderService.create
      };

      await orderService.create(orderData);
      clearCart();
      toast.success('🎉 Food order sent! Please pay physically at the hotel. We will confirm it soon.');
      navigate('/profile');
    } catch (error) {
      console.error('Order submission error:', error);
      // Show the real reason from the server, like RoomBooking does
      toast.error(error.response?.data?.message || 'Could not send the order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-8 text-center">Checkout</h1>

      {/* Modern Stepper */}
      <div className="flex justify-between items-center mb-10 relative">
        {[
          { id: 1, label: 'Address', icon: MapPinIcon },
          { id: 2, label: 'Payment', icon: CreditCardIcon },
          { id: 3, label: 'Confirm', icon: CheckCircleIcon }
        ].map((s) => (
          <div key={s.id} className="relative z-10 flex flex-col items-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${step >= s.id ? 'bg-amber-500 border-amber-500 text-black font-bold' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400'}`}>
              <s.icon className="h-6 w-6" />
            </div>
            <span className={`text-xs mt-2 font-bold ${step >= s.id ? 'text-amber-600 dark:text-amber-400' : 'text-gray-400'}`}>{s.label}</span>
          </div>
        ))}
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700 -z-0" />
      </div>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Contact, Delivery Address & Region</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Phone</label>
                <input
                  type="tel"
                  maxLength={30}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="09..."
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  maxLength={150}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className={inputClass}
                />
                {customerEmail && !emailOk && (
                  <p className="text-xs text-red-500 mt-1">Please enter a valid email.</p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Select Regional City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className={`${inputClass} font-medium`}
              >
                {ETHIOPIAN_CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Specific Location / Neighborhood / Street Address</label>
              <textarea
                value={specificAddress}
                onChange={(e) => setSpecificAddress(e.target.value)}
                rows="3"
                className={inputClass}
                placeholder="e.g., Mendera Kochi, near University main gate, house #142"
                required
              ></textarea>
            </div>

            <div>
              <label className={labelClass}>Special request (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="2"
                maxLength={500}
                className={inputClass}
                placeholder="e.g., less spicy, no onions"
              ></textarea>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!step1Valid}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-black rounded-xl font-extrabold transition disabled:opacity-50 cursor-pointer shadow-md"
            >
              Continue to Payment
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Select Payment Method</h2>
            <div className="grid gap-3 max-h-[380px] overflow-y-auto pr-1">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPayment(method.id)}
                  className={`p-4 rounded-xl border-2 transition text-left flex items-start gap-3 cursor-pointer ${payment === method.id ? 'border-amber-500 bg-amber-500/10' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                >
                  <span className="text-2xl">{method.icon}</span>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{method.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{method.description}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              <strong>Pay at the hotel:</strong>{' '}
              <span>{PAY_AT_HOTEL_NOTE}</span>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3.5 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center justify-center cursor-pointer text-gray-800 dark:text-white"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-3.5 bg-amber-500 hover:bg-amber-600 text-black rounded-xl font-extrabold transition flex items-center justify-center cursor-pointer shadow-md"
              >
                Review Order <ArrowRightIcon className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Review & Confirm Order</h2>

            <div className="divide-y dark:divide-gray-700 max-h-48 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item._id || item.id} className="flex justify-between py-3 text-sm">
                  <span className="text-gray-800 dark:text-gray-200 font-medium">
                    {getFoodName(item)} <span className="text-gray-400">x{getQty(item)}</span>
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {(parsePrice(item.price) * getQty(item)).toFixed(2)} ETB
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-lg font-black border-t border-gray-200 dark:border-gray-700 pt-4 text-gray-900 dark:text-white">
              <span>Total Amount</span>
              <span className="text-amber-600 dark:text-amber-400">{calculatedTotal.toFixed(2)} ETB</span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-xl text-xs space-y-2 border border-gray-100 dark:border-gray-800">
              <p className="text-gray-700 dark:text-gray-300"><strong>Customer:</strong>{' '}<span>{getAccountName(user)}</span></p>
              <p className="text-gray-700 dark:text-gray-300"><strong>Phone:</strong>{' '}<span>{customerPhone}</span></p>
              <p className="text-gray-700 dark:text-gray-300"><strong>Email:</strong>{' '}<span>{customerEmail}</span></p>
              <p className="text-gray-700 dark:text-gray-300"><strong>City:</strong>{' '}<span>{selectedCity}</span></p>
              <p className="text-gray-700 dark:text-gray-300"><strong>Specific Address:</strong>{' '}<span>{specificAddress}</span></p>
              {notes.trim() && (
                <p className="text-gray-700 dark:text-gray-300"><strong>Special request:</strong>{' '}<span>{notes}</span></p>
              )}
              <p className="text-gray-700 dark:text-gray-300"><strong>Payment Method:</strong>{' '}<span>{selectedMethod?.name || payment}</span></p>
              <p className="text-amber-700 dark:text-amber-300">
                <strong>Payment:</strong>{' '}
                <span>Pay physically at the hotel. Nothing is charged online.</span>
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(2)}
                disabled={isSubmitting}
                className="flex-1 py-3.5 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition cursor-pointer text-gray-800 dark:text-white"
              >
                Back
              </button>
              <button
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
                className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold transition cursor-pointer shadow-lg shadow-emerald-600/20 disabled:opacity-50"
              >
                {isSubmitting ? 'Sending Order...' : 'Confirm & Place Order'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Checkout;
