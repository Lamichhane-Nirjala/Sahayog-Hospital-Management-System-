import Transaction from '../models/Transaction.sequelize.js';
import CabinBooking from '../models/CabinBooking.sequelize.js';
import User from '../models/User.sequelize.js';
import Notification from '../models/Notification.sequelize.js';

/**
 * Process Appointment Payment
 */
export const processAppointmentPayment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { appointmentId, amount, paymentMethod, service } = req.body;

    console.log('[PAYMENT] Processing appointment payment:', { userId, appointmentId, amount, paymentMethod });

    if (!amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Amount and payment method are required',
      });
    }

    // Get user data
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      user_id: userId,
      user_name: user.name,
      type: 'appointment-payment',
      description: `Appointment Payment - ${service || 'Doctor Visit'}`,
      amount,
      payment_method: paymentMethod,
      status: 'completed',
      reference_id: appointmentId,
      booking_details: {
        service: service || 'Medical Consultation',
        appointmentType: 'Doctor Appointment',
      },
    });

    // Create admin notification
    try {
      const admins = await User.findAll({ where: { role: 'admin' } });
      for (const admin of admins) {
        await Notification.create({
          user_id: admin.id,
          type: 'payment_received',
          title: 'Appointment Payment Received ✓',
          message: `Payment of NPR ${amount} received from ${user.name} for appointment (${service || 'Doctor Visit'})`,
          related_id: appointmentId,
          related_type: 'appointment',
        });
      }
    } catch (notifError) {
      console.warn('[WARN] Failed to create notification:', notifError.message);
    }

    console.log('[OK] Appointment payment processed:', { transactionId: transaction.id });

    return res.status(201).json({
      success: true,
      message: 'Appointment payment processed successfully',
      data: transaction,
    });
  } catch (error) {
    console.error('[ERROR] Appointment payment error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to process appointment payment',
    });
  }
};

/**
 * Process Cabin Payment
 */
export const processCabinPayment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { cabinBookingId, amount, paymentMethod } = req.body;

    console.log('[PAYMENT] Processing cabin payment:', { userId, cabinBookingId, amount, paymentMethod });

    if (!cabinBookingId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Cabin booking ID, amount, and payment method are required',
      });
    }

    // Verify cabin booking exists and belongs to user
    const cabinBooking = await CabinBooking.findByPk(cabinBookingId);
    if (!cabinBooking || cabinBooking.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Cabin booking not found',
      });
    }

    // Get user data
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      user_id: userId,
      user_name: user.name,
      type: 'cabin-payment',
      description: `Cabin Booking Payment - ${cabinBooking.cabin_type}`,
      amount,
      payment_method: paymentMethod,
      status: 'completed',
      reference_id: cabinBookingId,
      booking_details: {
        cabinType: cabinBooking.cabin_type,
        checkInDate: cabinBooking.check_in_date,
        checkOutDate: cabinBooking.check_out_date,
      },
    });

    // Update cabin booking status
    await cabinBooking.update({ status: 'approved' });

    // Create admin notification
    try {
      const admins = await User.findAll({ where: { role: 'admin' } });
      for (const admin of admins) {
        await Notification.create({
          user_id: admin.id,
          type: 'payment_received',
          title: 'Cabin Payment Received ✓',
          message: `Payment of NPR ${amount} received from ${user.name} for cabin booking (${cabinBooking.cabin_type})`,
          related_id: cabinBookingId,
          related_type: 'cabin-booking',
        });
      }
    } catch (notifError) {
      console.warn('[WARN] Failed to create notification:', notifError.message);
    }

    console.log('[OK] Cabin payment processed:', { transactionId: transaction.id });

    return res.status(201).json({
      success: true,
      message: 'Cabin payment processed successfully',
      data: transaction,
    });
  } catch (error) {
    console.error('[ERROR] Cabin payment error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to process cabin payment',
    });
  }
};

/**
 * Process Ambulance Payment
 */
export const processAmbulancePayment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { ambulanceRequestId, amount, paymentMethod, distance } = req.body;

    console.log('[PAYMENT] Processing ambulance payment:', { userId, ambulanceRequestId, amount, paymentMethod });

    if (!ambulanceRequestId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Ambulance request ID, amount, and payment method are required',
      });
    }

    // Get user data
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      user_id: userId,
      user_name: user.name,
      type: 'ambulance-payment',
      description: 'Ambulance Service Payment',
      amount,
      payment_method: paymentMethod,
      status: 'completed',
      reference_id: ambulanceRequestId,
      booking_details: {
        ambulanceType: 'Emergency/Non-Emergency',
        distance: distance || 'Not specified',
        serviceType: 'Ambulance Transportation',
      },
    });

    // Create admin notification
    try {
      const admins = await User.findAll({ where: { role: 'admin' } });
      for (const admin of admins) {
        await Notification.create({
          user_id: admin.id,
          type: 'payment_received',
          title: 'Ambulance Payment Received ✓',
          message: `Payment of NPR ${amount} received from ${user.name} for ambulance service`,
          related_id: ambulanceRequestId,
          related_type: 'ambulance-request',
        });
      }
    } catch (notifError) {
      console.warn('[WARN] Failed to create notification:', notifError.message);
    }

    console.log('[OK] Ambulance payment processed:', { transactionId: transaction.id });

    return res.status(201).json({
      success: true,
      message: 'Ambulance payment processed successfully',
      data: transaction,
    });
  } catch (error) {
    console.error('[ERROR] Ambulance payment error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to process ambulance payment',
    });
  }
};

/**
 * Get Payment History
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user?.id;

    console.log('[PAYMENT] Fetching payment history for user:', userId);

    const transactions = await Transaction.findAll({
      where: { user_id: userId },
      order: [['createdAt', 'DESC']],
    });

    const payments = transactions.filter(t => t.type.includes('payment'));

    return res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error('[ERROR] Payment history error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch payment history',
    });
  }
};
