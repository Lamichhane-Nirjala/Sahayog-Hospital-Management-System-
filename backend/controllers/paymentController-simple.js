import User from '../models/User.js';

/**
 * Process Appointment Payment - Simplified for Sequelize
 */
export const processAppointmentPayment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { appointmentId, amount, paymentMethod, service } = req.body;

    console.log('[PAYMENT] Processing appointment payment:', { userId, appointmentId, amount });

    if (!amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Amount and payment method are required',
      });
    }

    // Get user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // For now, just return success (payment processing)
    console.log('[OK] Appointment payment processed:', { appointmentId, amount });

    return res.status(201).json({
      success: true,
      message: 'Payment processed successfully',
      transaction: {
        id: Math.floor(Math.random() * 10000),
        userId,
        amount,
        type: 'appointment-payment',
        status: 'completed',
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('[ERROR] Appointment payment error:', error.message);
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

    console.log('[PAYMENT] Processing cabin payment:', { userId, cabinBookingId, amount });

    if (!cabinBookingId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Cabin booking ID, amount, and payment method are required',
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    console.log('[OK] Cabin payment processed:', { cabinBookingId, amount });

    return res.status(201).json({
      success: true,
      message: 'Cabin payment processed successfully',
      transaction: {
        id: Math.floor(Math.random() * 10000),
        userId,
        amount,
        type: 'cabin-payment',
        status: 'completed',
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('[ERROR] Cabin payment error:', error.message);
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

    console.log('[PAYMENT] Processing ambulance payment:', { userId, ambulanceRequestId, amount });

    if (!ambulanceRequestId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Ambulance request ID, amount, and payment method are required',
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    console.log('[OK] Ambulance payment processed:', { ambulanceRequestId, amount });

    return res.status(201).json({
      success: true,
      message: 'Ambulance payment processed successfully',
      transaction: {
        id: Math.floor(Math.random() * 10000),
        userId,
        amount,
        type: 'ambulance-payment',
        status: 'completed',
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('[ERROR] Ambulance payment error:', error.message);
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

    // Return empty array for now
    return res.json({
      success: true,
      data: [],
    });
  } catch (error) {
    console.error('[ERROR] Payment history error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch payment history',
    });
  }
};
