import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { orderService } from '../services/orderService';
import OrderStatus from '../components/OrderStatus';
import LoadingSpinner from '../components/LoadingSpinner';

const TrackOrder = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await orderService.getById(orderId);
        setOrder(res);
      } catch (error) {
        console.error("Order not found", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (loading) return <LoadingSpinner />;
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found.</div>;

  const steps = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];
  const currentStep = steps.indexOf(order.status);

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
        
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Order Status</h2>
          <span className="font-mono text-gray-500">#{order._id.slice(-6)}</span>
        </div>

        {/* Visual Progress Bar */}
        <div className="mb-10">
          <div className="flex justify-between mb-2">
            {steps.map((step, i) => (
              <div key={step} className={`w-1/5 h-2 rounded-full mx-1 ${i <= currentStep ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`} />
            ))}
          </div>
          <div className="text-center font-bold text-lg mt-4">
            <OrderStatus status={order.status} />
          </div>
        </div>

        {/* Order Details */}
        <div className="border-t dark:border-gray-700 pt-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Order Items</h3>
          <ul className="space-y-3">
            {order.items?.map((item, idx) => (
              <li key={idx} className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>{item.food?.name || 'Item'} x {item.quantity}</span>
                <span>${(item.food?.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          
          <div className="flex justify-between font-bold text-xl mt-6 border-t pt-4">
            <span>Total</span>
            <span className="text-primary">${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;