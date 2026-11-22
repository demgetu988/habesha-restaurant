import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { TrashIcon, ShoppingBagIcon, PlusIcon, MinusIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();

  if (!cart || cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 animate-in fade-in duration-500">
        <div className="bg-gray-100 dark:bg-gray-800 p-8 rounded-full mb-6 border border-gray-200 dark:border-gray-700">
          <ShoppingBagIcon className="h-16 w-16 text-gray-400" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">Looks like you haven't added any delicious meals to your cart yet.</p>
        <Link 
          to="/menu" 
          className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl transition shadow-lg shadow-amber-500/20"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      
      {/* Header return & Title */}
      <Link 
        to="/menu" 
        className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 mb-6 transition-colors group"
      >
        <ArrowLeftIcon className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span>Continue Shopping</span>
      </Link>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Your Order Cart</h1>
        <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-4 py-2 rounded-2xl text-sm border border-amber-500/20">
          {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
        </span>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const itemId = item._id || item.id;
            return (
              <div 
                key={itemId} 
                className="bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80 flex items-center gap-4 transition hover:shadow-md"
              >
                {item.image && (
                  <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-2xl shrink-0" />
                )}
                
                <div className="flex-grow">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">{item.name}</h3>
                  <p className="text-amber-600 dark:text-amber-400 font-extrabold text-sm mt-1">
                    ${(item.price * item.qty).toFixed(2)} <span className="text-xs text-gray-400 font-normal">(${item.price} each)</span>
                  </p>
                </div>
                
                {/* Quantity Controls */}
                <div className="flex items-center bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-1">
                  <button 
                    onClick={() => updateQuantity(itemId, item.qty - 1)} 
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition cursor-pointer text-gray-700 dark:text-gray-300"
                  >
                    <MinusIcon className="h-4 w-4" />
                  </button>
                  <span className="px-3 font-bold text-sm text-gray-900 dark:text-white">{item.qty}</span>
                  <button 
                    onClick={() => updateQuantity(itemId, item.qty + 1)} 
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition cursor-pointer text-gray-700 dark:text-gray-300"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
                
                {/* Remove item button */}
                <button 
                  onClick={() => removeFromCart(itemId)} 
                  className="p-2.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition cursor-pointer"
                  title="Remove item"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 sticky top-24">
            <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Order Summary</h2>
            
            <div className="space-y-3 mb-6 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal ({totalItems} items)</span>
                <span className="font-semibold text-gray-900 dark:text-white">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery Fee</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Free</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 dark:border-gray-700 pt-4 text-base">
                <span className="font-black text-gray-900 dark:text-white">Total Amount</span>
                <span className="font-black text-amber-600 dark:text-amber-400 text-lg">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <Link 
              to="/checkout" 
              className="w-full block text-center py-4 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl transition shadow-lg shadow-amber-500/25 cursor-pointer"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Cart;