// dashboardController.js - Dashboard-related endpoints

import User from '../models/User.js'
import Appointment from '../models/Appointment.js'
import CabinBooking from '../models/CabinBooking.js'
import AmbulanceRequest from '../models/AmbulanceRequest.js'
import Rating from '../models/Rating.js'
import Transaction from '../models/Transaction.js'
import Notification from '../models/Notification.js'

// Get dashboard data
export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized - User ID not found' });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const warnings = [];

    const appointments = await Appointment.findAll({
      where: { userId },
      limit: 5,
      order: [['preferredDate', 'DESC']],
      attributes: ['id', 'fullName', 'doctor', 'preferredDate', 'preferredTime', 'department', 'status'],
    }).catch(err => {
      console.error('[ERROR] Fetching appointments:', err.message);
      warnings.push('Failed to load recent appointments');
      return [];
    });

    const transactions = await Transaction.findAll({
      where: { userId },
      limit: 5,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'type', 'amount', 'status', 'createdAt'],
    }).catch(err => {
      console.error('[ERROR] Fetching transactions:', err.message);
      warnings.push('Failed to load recent transactions');
      return [];
    });

    const appointmentCount = await Appointment.count({ where: { userId } }).catch(err => {
      console.error('[ERROR] Counting appointments:', err.message);
      warnings.push('Failed to load appointment count');
      return 0;
    });

    const cabinCount = await CabinBooking.count({ where: { userId } }).catch(err => {
      console.error('[ERROR] Counting cabins:', err.message);
      warnings.push('Failed to load cabin booking count');
      return 0;
    });

    const ambulanceCount = await AmbulanceRequest.count({ where: { userId } }).catch(err => {
      console.error('[ERROR] Counting ambulances:', err.message);
      warnings.push('Failed to load ambulance request count');
      return 0;
    });

    const totalSpent = transactions.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

    res.status(200).json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      stats: {
        totalAppointments: appointmentCount,
        totalCabinBookings: cabinCount,
        totalAmbulanceRequests: ambulanceCount,
        totalSpent: totalSpent,
      },
      recentAppointments: appointments,
      recentTransactions: transactions,
      ...(warnings.length > 0 && { warnings }),
    });
  } catch (error) {
    console.error('[ERROR] getDashboardData:', error.message);
    res.status(500).json({ success: false, message: 'Error loading dashboard', error: error.message });
  }
};

// Request ambulance
export const requestAmbulance = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullName, contact, pickupLocation, dropLocation, reason, ambulanceType } = req.body;

    if (!fullName || !contact || !pickupLocation || !dropLocation) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: fullName, contact, pickupLocation, dropLocation',
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const ambulanceRequest = await AmbulanceRequest.create({
      userId,
      fullName,
      contact,
      pickupLocation,
      dropLocation,
      reason,
      ambulanceType: ambulanceType || 'basic',
      status: 'pending',
    });

    // Create transaction
    await Transaction.create({
      userId,
      userName: fullName,
      type: 'ambulance',
      amount: 500,
      description: `Ambulance Request - Status: Pending`,
      relatedId: ambulanceRequest.id,
      status: 'pending',
    });

    // Create notification - handle failure gracefully so main operation doesn't break
    try {
      await Notification.create({
        userId,
        title: 'Ambulance Request Received',
        message: `Your ${ambulanceType || 'basic'} ambulance request from ${pickupLocation} has been received`,
        type: 'ambulance',
      });
    } catch (notificationError) {
      console.error('[WARNING] Notification creation failed:', notificationError.message);
      // Don't throw - notification failure should not block ambulance request
    }

    console.log('[OK] Ambulance request created:', ambulanceRequest.id);

    res.status(201).json({
      success: true,
      message: 'Ambulance request submitted and pending approval',
      data: ambulanceRequest,
    });
  } catch (error) {
    console.error('[ERROR] Request ambulance:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing ambulance request',
      error: error.message,
    });
  }
};

// Get appointments (for the authenticated user)
export const getAppointments = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const appointments = await Appointment.findAll({
      where: { userId },
      order: [['preferredDate', 'DESC']],
    });

    res.json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    console.error('[ERROR] Get appointments:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching appointments',
      error: error.message,
    });
  }
};

// Get single appointment by ID
export const getAppointmentById = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { appointmentId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const appointment = await Appointment.findByPk(appointmentId);

    if (!appointment || appointment.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error('[ERROR] Get appointment by ID:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching appointment',
      error: error.message,
    });
  }
};

// Update appointment (user can update pending appointments)
export const updateAppointment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { appointmentId } = req.params;
    const updates = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const appointment = await Appointment.findByPk(appointmentId);

    if (!appointment || appointment.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Only allow updating if status is pending
    if (appointment.status !== 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Can only update pending appointments',
      });
    }

    await appointment.update(updates);

    console.log('[OK] Appointment updated:', appointmentId);

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: appointment,
    });
  } catch (error) {
    console.error('[ERROR] Update appointment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error updating appointment',
      error: error.message,
    });
  }
};

// Cancel appointment
export const cancelAppointment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { appointmentId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const appointment = await Appointment.findByPk(appointmentId);

    if (!appointment || appointment.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Only allow cancelling pending or confirmed appointments
    if (!['pending', 'confirmed'].includes(appointment.status)) {
      return res.status(403).json({
        success: false,
        message: 'Cannot cancel this appointment',
      });
    }

    await appointment.update({ status: 'cancelled' });

    // Create notification - don't fail cancellation if notification fails
    try {
      await Notification.create({
        userId,
        title: 'Appointment Cancelled',
        message: `Your appointment with ${appointment.doctor} on ${appointment.preferredDate} has been cancelled.`,
        type: 'appointment',
      });
    } catch (notifError) {
      console.error('[WARNING] Cancel notification failed:', notifError.message);
    }

    console.log('[OK] Appointment cancelled:', appointmentId);

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment,
    });
  } catch (error) {
    console.error('[ERROR] Cancel appointment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error cancelling appointment',
      error: error.message,
    });
  }
};

// Book appointment
export const bookAppointment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullName, age, address, contact, department, doctor, preferredDate, preferredTime, notes } = req.body;

    console.log('[APPOINTMENT] Book appointment request:', { userId, fullName, age, contact });

    if (!fullName || !age || !address || !contact) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: fullName, age, address, contact',
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - User ID not found',
      });
    }

    const appointment = await Appointment.create({
      userId,
      fullName,
      age: parseInt(age),
      address,
      contact,
      department: department || 'General',
      doctor: doctor || 'Available Doctor',
      preferredDate: preferredDate || new Date().toISOString().split('T')[0],
      preferredTime: preferredTime || '10:00 AM',
      notes: notes || '',
      status: 'pending',
    });

    // Create notification - don't fail booking if notification fails
    try {
      await Notification.create({
        userId,
        title: 'Appointment Booked',
        message: `Your appointment with ${doctor || 'doctor'} has been booked for ${preferredDate}`,
        type: 'appointment',
      });
    } catch (notifError) {
      console.error('[WARNING] Booking notification failed:', notifError.message);
    }

    console.log('[OK] Appointment created:', appointment.id);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment,
    });
  } catch (error) {
    console.error('[ERROR] Book appointment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error booking appointment',
      error: error.message,
    });
  }
};

// Get transaction history
export const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const transactions = await Transaction.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: transactions || [],
      totalSpent: (transactions || []).reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0),
    });
  } catch (error) {
    console.error('[ERROR] Get transaction history:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching transaction history',
      error: error.message,
    });
  }
};


// Export only the functions we need
export const getUserAppointments = getAppointments;

// Submit rating (creates pending rating for admin approval)
export const submitRating = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { userName, rating, comment } = req.body;

    if (!userName || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userName, rating',
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    const newRating = await Rating.create({
      userId,
      userName,
      rating: parseInt(rating),
      comment: comment || '',
      status: 'pending', // Explicitly set to pending status
      submittedAt: new Date(),
    });

    // Try to send notification but don't fail if it errors
    try {
      await Notification.create({
        userId,
        type: 'rating_submitted',
        title: 'Rating Submitted',
        message: `Your rating has been submitted and is pending approval by admin`,
        relatedId: newRating.id,
        relatedType: 'rating',
      });
    } catch (notificationError) {
      console.error('[WARNING] Rating notification creation failed:', notificationError.message);
      // Don't throw - notification failure should not block rating submission
    }

    console.log('[OK] Rating submitted:', newRating.id);

    res.status(201).json({
      success: true,
      message: 'Thank you! Your rating has been submitted and is pending approval',
      data: newRating,
    });
  } catch (error) {
    console.error('[ERROR] Submit rating:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error submitting rating',
      error: error.message,
    });
  }
};

// Get user's ambulance requests
export const getUserAmbulanceRequests = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const requests = await AmbulanceRequest.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, data: requests });
  } catch (error) {
    console.error('[ERROR] Get ambulance requests:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching ambulance requests', error: error.message });
  }
};

// Get user's approved ratings
export const getUserApprovedRatings = async (req, res) => {
  try {
    const approvedRatings = await Rating.findAll({
      where: { status: 'approved' },
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, data: approvedRatings });
  } catch (error) {
    console.error('[ERROR] Get approved ratings:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching ratings', error: error.message });
  }
};

// Book a Cabin
export const bookCabin = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullName, age, contact, address, cabinType, checkInDate, checkOutDate, numberOfAttendants, reasonForStay, specialPreferences } = req.body;

    if (!fullName || !age || !contact || !address || !cabinType || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: fullName, age, contact, address, cabinType, checkInDate, checkOutDate',
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - User ID not found',
      });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const now = new Date();

    if (checkIn <= now) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date must be in the future',
      });
    }

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date',
      });
    }

    // Check availability
    const conflicts = await CabinBooking.findAll({
      where: { cabinType, status: ['pending', 'approved'] },
    });

    const isAvailable = !conflicts.some((booking) => {
      const bookingIn = new Date(booking.checkInDate);
      const bookingOut = new Date(booking.checkOutDate);
      return (checkIn < bookingOut && checkOut > bookingIn);
    });

    if (!isAvailable) {
      return res.status(409).json({
        success: false,
        message: `${cabinType} is not available for the selected dates. Please choose different dates.`,
      });
    }

    const cabinBooking = await CabinBooking.create({
      userId,
      fullName,
      age: parseInt(age),
      contact,
      address,
      cabinType,
      checkInDate,
      checkOutDate,
      numberOfAttendants: parseInt(numberOfAttendants) || 1,
      reasonForStay: reasonForStay || '',
      specialPreferences: specialPreferences || '',
      status: 'pending',
    });

    // Calculate transaction
    const stayDays = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const cabinPrices = {
      'Private Cabin': 5000,
      'Deluxe Cabin': 8000,
      'ICU Bed': 3000,
      'Shared Ward': 1500,
    };
    const pricePerDay = cabinPrices[cabinType] || 5000;
    const totalAmount = pricePerDay * stayDays;

    // Create transaction
    await Transaction.create({
      userId,
      userName: fullName,
      type: 'cabin_booking',
      amount: totalAmount,
      description: `${cabinType} - ${stayDays} night(s)`,
      relatedId: cabinBooking.id,
      status: 'pending',
    });

    // Create notification - don't fail booking if notification fails
    try {
      await Notification.create({
        userId,
        title: 'Cabin Booking Submitted',
        message: `Your ${cabinType} booking from ${checkInDate} to ${checkOutDate} has been submitted for approval`,
        type: 'cabin',
      });
    } catch (notifError) {
      console.error('[WARNING] Cabin booking notification failed:', notifError.message);
    }

    console.log('[OK] Cabin booking created:', cabinBooking.id);

    res.status(201).json({
      success: true,
      message: 'Cabin booking request submitted successfully',
      data: cabinBooking,
    });
  } catch (error) {
    console.error('[ERROR] Book cabin:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing cabin booking',
      error: error.message,
    });
  }
};

// Get user's cabin bookings
export const getUserCabinBookings = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const bookings = await CabinBooking.findAll({
      where: { userId },
      order: [['checkInDate', 'DESC']],
    });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error('[ERROR] Get cabin bookings:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching cabin bookings',
      error: error.message,
    });
  }
};

// Check cabin availability
export const checkCabinAvailability = async (req, res) => {
  try {
    const { cabinType, checkInDate, checkOutDate } = req.body;

    if (!cabinType || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: cabinType, checkInDate, checkOutDate',
      });
    }

    const conflicts = await CabinBooking.findAll({
      where: { cabinType, status: ['pending', 'approved'] },
    });

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    const isAvailable = !conflicts.some((booking) => {
      const bookingIn = new Date(booking.checkInDate);
      const bookingOut = new Date(booking.checkOutDate);
      return (checkIn < bookingOut && checkOut > bookingIn);
    });

    res.json({
      success: true,
      available: isAvailable,
      message: isAvailable ? 'Cabin is available' : 'Cabin is not available for the selected dates',
    });
  } catch (error) {
    console.error('[ERROR] Check availability:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error checking cabin availability',
      error: error.message,
    });
  }
};

// Get reports (placeholder - reports feature not yet fully implemented)
export const getReports = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    // Placeholder response - implement full reports feature as needed
    res.json({
      success: true,
      data: [],
      message: 'Reports feature coming soon',
    });
  } catch (error) {
    console.error('[ERROR] Get reports:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
      error: error.message,
    });
  }
};

// Get reminders (placeholder - reminders feature not yet fully implemented)
export const getReminders = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    // Return upcoming appointments as reminders
    const upcomingAppointments = await Appointment.findAll({
      where: { userId, status: 'confirmed' },
      order: [['preferredDate', 'ASC']],
      limit: 5,
    });

    const reminders = upcomingAppointments.map((apt) => ({
      id: apt.id,
      type: 'appointment',
      title: `Appointment with ${apt.doctor}`,
      message: `Your appointment is on ${apt.preferredDate} at ${apt.preferredTime}`,
      date: apt.preferredDate,
    }));

    res.json({
      success: true,
      data: reminders,
    });
  } catch (error) {
    console.error('[ERROR] Get reminders:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching reminders',
      error: error.message,
    });
  }
};
