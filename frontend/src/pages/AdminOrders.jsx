import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  TruckIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { orderService } from '../services/orderService';
import {
  getOrderId,
  buildOrderNumberMap,
  formatOrderDate,
  formatETB,
  getCustomerName,
  getFoodText,
  getTotalAmount
} from '../utils/orderHelpers';

/* ------------------------------------------------------------------------- */

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await orderService.getAllOrders();
      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // refresh every 5 seconds
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleUpdateStatus = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await orderService.updateStatus(id, newStatus);

      // Update screen immediately
      setOrders((prev) =>
        prev.map((order) =>
          String(getOrderId(order)) === String(id) ? { ...order, status: newStatus } : order
        )
      );

      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders(); // sync with the server / storage
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Could not update the order. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Same numbers as the customer's "Live Food Orders History" (shared helper).
  // Newest order first.
  const numberedOrders = useMemo(() => {
    const numbers = buildOrderNumberMap(orders);
    return orders
      .map((order) => ({ order, orderNumber: numbers.get(String(getOrderId(order))) }))
      .sort((a, b) => b.orderNumber - a.orderNumber);
  }, [orders]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => !o.status || o.status === 'Pending').length;
  const approvedOrders = orders.filter(
    (o) => o.status === 'Approved' || o.status === 'Preparing'
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'Completed').length;
  const rejectedOrders = orders.filter((o) => o.status === 'Rejected').length;

  const getStatusBadge = (status) => {
    const currentStatus = status || 'Pending';
    switch (currentStatus) {
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-600 text-xs font-bold rounded-full">
            <ClockIcon className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case 'Approved':
      case 'Preparing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-600 text-xs font-bold rounded-full">
            <TruckIcon className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 text-xs font-bold rounded-full">
            <CheckCircleIcon className="w-3.5 h-3.5" /> Completed
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-600 text-xs font-bold rounded-full">
            <XCircleIcon className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-500/10 text-gray-600 text-xs font-bold rounded-full">
            {currentStatus}
          </span>
        );
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            Orders Management Center
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
            Habesha Restaurant Admin Control • Review, Accept, and Fulfill Customer Orders
          </p>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Orders</p>
          <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-xs font-bold text-amber-500 uppercase tracking-wider">Waiting / Pending</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{pendingOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-xs font-bold text-blue-500 uppercase tracking-wider">Approved</p>
          <p className="text-2xl font-black text-blue-600 mt-1">{approvedOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Completed</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{completedOrders}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-xs font-bold text-red-500 uppercase tracking-wider">Rejected</p>
          <p className="text-2xl font-black text-red-600 mt-1">{rejectedOrders}</p>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Customer Name</th>
                <th className="py-4 px-6">Food Name</th>
                <th className="py-4 px-6">Total Amount</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
              {numberedOrders.map(({ order, orderNumber }, index) => {
                const orderId = getOrderId(order);
                const currentStatus = order.status || 'Pending';
                const isUpdating = String(updatingId) === String(orderId);

                return (
                  <tr
                    key={orderId || index}
                    className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                          <ClipboardDocumentListIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-extrabold text-gray-900 dark:text-white">
                            #{orderNumber}
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium">
                            {formatOrderDate(order)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 font-bold text-gray-800 dark:text-gray-200">
                      {getCustomerName(order)}
                    </td>

                    <td
                      className="py-4 px-6 text-gray-600 dark:text-gray-300 text-xs font-medium max-w-xs truncate"
                      title={getFoodText(order)}
                    >
                      {getFoodText(order)}
                    </td>

                    <td className="py-4 px-6 font-black text-gray-900 dark:text-white whitespace-nowrap">
                      {formatETB(getTotalAmount(order))}
                    </td>

                    <td className="py-4 px-6">{getStatusBadge(currentStatus)}</td>

                    <td className="py-4 px-6 text-right space-x-1.5 whitespace-nowrap">
                      {currentStatus === 'Pending' && (
                        <>
                          <button
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(orderId, 'Approved')}
                            className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            Accept
                          </button>
                          <button
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(orderId, 'Rejected')}
                            className="px-3 py-1.5 bg-red-100 text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {(currentStatus === 'Approved' || currentStatus === 'Preparing') && (
                        <button
                          disabled={isUpdating}
                          onClick={() => handleUpdateStatus(orderId, 'Completed')}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-1"
                        >
                          Mark Complete
                        </button>
                      )}
                      {currentStatus === 'Completed' && (
                        <span className="text-xs font-bold text-emerald-600 italic">Fulfilled</span>
                      )}
                      {currentStatus === 'Rejected' && (
                        <span className="text-xs font-bold text-red-400 italic">Cancelled</span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-500 text-sm font-medium">
                    No customer orders found in the system.
                  </td>
                </tr>
              )}

              {loading && orders.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-400 text-sm font-medium">
                    Loading orders...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
