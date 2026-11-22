import { useState, useEffect, useCallback } from 'react';
import { orderService } from '../services/orderService';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ShoppingBagIcon, ClockIcon, MapPinIcon, CreditCardIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import OrderStatus from '../components/OrderStatus';
import { LoadingState, ErrorState } from '../components/StateViews';
import {
  getOrderId,
  buildOrderNumberMap,
  formatOrderDate,
  formatETB,
  getOrderItems,
  getItemName,
  getItemQty,
  getItemPrice,
  getTotalAmount,
  getPaymentLabel,
  orderBelongsToUser
} from '../utils/orderHelpers';

const Orders = () => {
  const [orders, setOrders] = useState([]); // [{ order, orderNumber }] for the logged-in user
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const allOrders = await orderService.getAllOrders();
      const numbers = buildOrderNumberMap(allOrders); // numbers come from ALL orders
      const mine = allOrders
        .filter((order) => orderBelongsToUser(order, user))
        .map((order) => ({ order, orderNumber: numbers.get(String(getOrderId(order))) }))
        .sort((a, b) => b.orderNumber - a.orderNumber);
      setOrders(mine);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setHasError(true);
      toast.error('Could not retrieve your orders');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to view your orders');
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [user, navigate, fetchOrders]);

  if (isLoading) return <LoadingState />;
  if (hasError) return <ErrorState onRetry={fetchOrders} />;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 animate-in fade-in duration-500">

      {/* Navigation Return */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 mb-6 transition-colors group"
      >
        <ArrowLeftIcon className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Home</span>
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Order History</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Track your past restaurant orders and local deliveries</p>
        </div>
        <div className="bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-4 py-2 rounded-2xl text-sm border border-amber-500/20">
          {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 text-center border border-gray-100 dark:border-gray-700 shadow-sm">
          <ShoppingBagIcon className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No orders placed yet</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 mb-6">Explore our menu and enjoy authentic meals delivered to your doorstep.</p>
          <Link
            to="/menu"
            className="inline-block py-3 px-6 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl transition shadow-md shadow-amber-500/20"
          >
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(({ order, orderNumber }) => {
            const items = getOrderItems(order);

            return (
              <div
                key={getOrderId(order)}
                className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700/80 transition hover:shadow-md"
              >
                {/* Header row with OrderStatus component */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-gray-900 dark:text-white text-base">
                      Order #{orderNumber}
                    </span>
                    <OrderStatus status={order.status || 'Pending'} />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <ClockIcon className="h-4 w-4" />
                    <span>{formatOrderDate(order)}</span>
                  </div>
                </div>

                {/* Items breakdown */}
                <div className="py-4 divide-y divide-gray-50 dark:divide-gray-700/50">
                  {items.length > 0 ? (
                    items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 text-sm">
                        <span className="text-gray-800 dark:text-gray-200 font-medium">
                          {getItemName(item)} <span className="text-gray-400 font-bold ml-1">x{getItemQty(item)}</span>
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {formatETB(getItemPrice(item) * getItemQty(item))}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">{order.itemsText || 'Food Order'}</p>
                  )}
                </div>

                {/* Delivery & Payment Info Footer */}
                <div className="bg-gray-50 dark:bg-gray-900/60 rounded-2xl p-4 mt-2 grid sm:grid-cols-2 gap-3 text-xs border border-gray-100 dark:border-gray-800">
                  <div className="flex items-start gap-2">
                    <MapPinIcon className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{order.city || '-'}</p>
                      <p className="text-gray-500 dark:text-gray-400 mt-0.5">{order.specificAddress || order.specific_address || order.address || ''}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CreditCardIcon className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white uppercase tracking-wider">{getPaymentLabel(order)}</p>
                      <p className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">Total: {formatETB(getTotalAmount(order))}</p>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default Orders;
