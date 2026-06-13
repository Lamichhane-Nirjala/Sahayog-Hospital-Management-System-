import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import CabinBooking from '../models/CabinBooking.js';
import Appointment from '../models/Appointment.js';
import Notification from '../models/Notification.js';
import AmbulanceRequest from '../models/AmbulanceRequest.js';

/**
 * Process Appointment Payment
 */
export const processAppointmentPayment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { appointmentId, amount, paymentMethod } = req.body;

    console.log('[PAYMENT] Processing appointment payment:', { userId, appointmentId, amount, paymentMethod });

    if (!appointmentId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID, amount, and payment method are required',
      });
    }

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment || appointment.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const transaction = await Transaction.create({
      userId,
      userName: user.name,
      type: 'appointment-payment',
      amount,
      description: `Appointment Payment - ${appointment.doctor || 'Doctor'}`,
      relatedId: appointmentId,
      status: 'completed',
      completedAt: new Date(),
    });

    await appointment.update({ status: 'confirmed', confirmedDate: new Date() });

    try {
      await Notification.create({
        userId,
        title: 'Payment Successful',
        message: `Your appointment payment of ₹${amount} has been processed successfully`,
        type: 'payment',
      });
    } catch (notifError) {
      console.error('[WARNING] Payment notification failed:', notifError.message);
    }

    console.log('[OK] Appointment payment processed:', transaction.id);

    res.status(201).json({
      success: true,
      message: 'Appointment payment processed successfully',
      transaction,
    });
  } catch (error) {
    console.error('[ERROR] Appointment payment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing appointment payment',
      error: error.message,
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

    const cabinBooking = await CabinBooking.findByPk(cabinBookingId);
    if (!cabinBooking || cabinBooking.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Cabin booking not found',
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const transaction = await Transaction.create({
      userId,
      userName: user.name,
      type: 'cabin-payment',
      amount,
      description: `Cabin Booking Payment - ${cabinBooking.cabinType}`,
      relatedId: cabinBookingId,
      status: 'completed',
      completedAt: new Date(),
    });

    await cabinBooking.update({ status: 'approved', approvedAt: new Date() });

    try {
      await Notification.create({
        userId,
        title: 'Payment Successful',
        message: `Your cabin booking payment of ₹${amount} has been processed successfully`,
        type: 'payment',
      });
    } catch (notifError) {
      console.error('[WARNING] Payment notification failed:', notifError.message);
    }

    console.log('[OK] Cabin payment processed:', transaction.id);

    res.status(201).json({
      success: true,
      message: 'Cabin payment processed successfully',
      transaction,
    });
  } catch (error) {
    console.error('[ERROR] Cabin payment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing cabin payment',
      error: error.message,
    });
  }
};

/**
 * Process Ambulance Payment
 */
export const processAmbulancePayment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { ambulanceRequestId, amount, paymentMethod } = req.body;

    console.log('[PAYMENT] Processing ambulance payment:', { userId, ambulanceRequestId, amount, paymentMethod });

    if (!ambulanceRequestId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Ambulance request ID, amount, and payment method are required',
      });
    }

    const ambulanceRequest = await AmbulanceRequest.findByPk(ambulanceRequestId);
    if (!ambulanceRequest || ambulanceRequest.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Ambulance request not found',
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const transaction = await Transaction.create({
      userId,
      userName: user.name,
      type: 'ambulance-payment',
      amount,
      description: `Ambulance Service Payment - ${ambulanceRequest.ambulanceType}`,
      relatedId: ambulanceRequestId,
      status: 'completed',
      completedAt: new Date(),
    });

    await ambulanceRequest.update({ status: 'accepted', acceptedAt: new Date() });

    try {
      await Notification.create({
        userId,
        title: 'Payment Successful',
        message: `Your ambulance service payment of ₹${amount} has been processed successfully`,
        type: 'payment',
      });
    } catch (notifError) {
      console.error('[WARNING] Payment notification failed:', notifError.message);
    }

    console.log('[OK] Ambulance payment processed:', transaction.id);

    res.status(201).json({
      success: true,
      message: 'Ambulance payment processed successfully',
      transaction,
    });
  } catch (error) {
    console.error('[ERROR] Ambulance payment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing ambulance payment',
      error: error.message,
    });
  }
};

/**
 * Get payment history
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const transactions = await Transaction.findAll({
      where: { userId, status: 'completed' },
      order: [['completedAt', 'DESC']],
    });

    res.json({
      success: true,
      data: transactions,
      total: transactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0),
    });
  } catch (error) {
    console.error('[ERROR] Get payment history:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message,
    });
  }
};

/**
 * Validate payment amount
 */
export const validatePaymentAmount = async (req, res) => {
  try {
    const { type, cabinType, numberOfNights, distance } = req.body;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'Payment type is required',
      });
    }

    let amount = 0;

    switch (type) {
      case 'cabin':
        if (!cabinType || !numberOfNights) {
          return res.status(400).json({
            success: false,
            message: 'Cabin type and number of nights are required',
          });
        }

        const cabinPrices = {
          'Private Cabin': 5000,
          'Deluxe Cabin': 8000,
          'ICU Bed': 3000,
          'Shared Ward': 1500,
        };

        const pricePerDay = cabinPrices[cabinType] || 5000;
        amount = pricePerDay * numberOfNights;
        break;

      case 'ambulance':
        if (!distance) {
          return res.status(400).json({
            success: false,
            message: 'Distance is required for ambulance payment',
          });
        }

        // Calculate ambulance fare: base 500 + 20 per km
        amount = 500 + distance * 20;
        break;

      case 'appointment':
        // Standard consultation fee
        amount = 500;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid payment type',
        });
    }

    res.json({
      success: true,
      amount,
      type,
      message: 'Amount validated successfully',
    });
  } catch (error) {
    console.error('[ERROR] Validate payment amount:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error validating amount',
      error: error.message,
    });
  }
};
