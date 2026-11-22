import Order from '../models/Order.js';

export const processPaymentService = async (orderId, paymentDetails) => {
  // Use Sequelize's findByPk to fetch the order by its primary key (ID)
  const order = await Order.findByPk(orderId);
  
  if (!order) {
    throw new Error('Order not found for processing payment');
  }

  // Route depending on payment method
  if (order.paymentMethod === 'cash') {
    return { success: true, message: 'Payment will be collected via Cash on Delivery' };
  }

  try {
    // Example: External payment API request block (Chapa, Telebirr, Stripe, etc.)
    // const response = await externalPaymentGateway.initialize({ amount: order.total, email: paymentDetails.email });
    
    // Assuming payment went through successfully:
    order.status = 'confirmed'; // Auto-advance state out of 'pending'
    await order.save();

    return {
      success: true,
      transactionId: `TXN-${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
      message: 'Digital transaction processed and order confirmed successfully'
    };
  } catch (error) {
    throw new Error(`Payment gateway failed: ${error.message}`);
  }
};