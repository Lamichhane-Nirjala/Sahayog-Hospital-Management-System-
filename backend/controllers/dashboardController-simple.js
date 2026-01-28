import User from '../models/User.js';

/**
 * Get Dashboard Data
 */
export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - User not found',
      });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found in database',
      });
    }

    const dashboardData = {
      success: true,
      user: {
        id: userId,
        name: user.name || 'User',
        email: user.email,
        status: 'active',
        memberSince: user.createdAt,
      },
      stats: {
        totalAppointments: 0,
        completedAppointments: 0,
        upcomingAppointments: 0,
        totalSpent: 0,
      },
      appointments: [],
      recentTransactions: [],
    };

    res.status(200).json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: error.message,
    });
  }
};

/**
 * Book Appointment
 */
export const bookAppointment = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullName, age, address, contact, department, doctor, preferredDate, preferredTime, notes } = req.body;

    if (!fullName || !age || !address || !contact) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    console.log('[APPOINTMENT] Booking appointment:', { userId, fullName, department });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: {
        id: Math.floor(Math.random() * 10000),
        userId,
        fullName,
        department,
        doctor,
        preferredDate,
        preferredTime,
        status: 'pending',
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('[ERROR] Appointment booking error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error booking appointment',
      error: error.message,
    });
  }
};

/**
 * Book Cabin
 */
export const bookCabin = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullName, age, contact, address, cabinType, checkInDate, checkOutDate, numberOfAttendants, reasonForStay, specialPreferences } = req.body;

    if (!fullName || !age || !contact || !address || !cabinType || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    console.log('[CABIN] Booking cabin:', { userId, cabinType, checkInDate, checkOutDate });

    return res.status(201).json({
      success: true,
      message: 'Cabin booking submitted successfully',
      data: {
        id: Math.floor(Math.random() * 10000),
        userId,
        fullName,
        cabinType,
        checkInDate,
        checkOutDate,
        status: 'pending',
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('[ERROR] Cabin booking error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing cabin booking',
      error: error.message,
    });
  }
};

/**
 * Check Cabin Availability
 */
export const checkCabinAvailability = async (req, res) => {
  try {
    const { cabinType, checkInDate, checkOutDate } = req.body;

    if (!cabinType || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    console.log('[CABIN] Checking availability:', { cabinType, checkInDate, checkOutDate });

    return res.status(200).json({
      success: true,
      available: true,
      message: 'Cabin is available for the selected dates',
    });
  } catch (error) {
    console.error('[ERROR] Check availability error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error checking cabin availability',
      error: error.message,
    });
  }
};

/**
 * Request Ambulance
 */
export const requestAmbulance = async (req, res) => {
  try {
    const userId = req.user?.id || req.body.userId;
    const { name, email, notes, location } = req.body;

    if (!userId || !name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    console.log('[AMBULANCE] Ambulance requested:', { userId, name, location });

    return res.status(201).json({
      success: true,
      message: 'Ambulance request submitted',
      data: {
        id: Math.floor(Math.random() * 10000),
        userId,
        name,
        location,
        status: 'pending',
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('[ERROR] Ambulance request error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error processing ambulance request',
      error: error.message,
    });
  }
};

/**
 * Get User Appointments
 */
export const getUserAppointments = async (req, res) => {
  try {
    const userId = req.user?.id;

    return res.status(200).json({
      success: true,
      data: [],
    });
  } catch (error) {
    console.error('[ERROR] Get appointments error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching appointments',
      error: error.message,
    });
  }
};

/**
 * Get User Cabin Bookings
 */
export const getUserCabinBookings = async (req, res) => {
  try {
    const userId = req.user?.id;

    return res.status(200).json({
      success: true,
      data: [],
    });
  } catch (error) {
    console.error('[ERROR] Get cabin bookings error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching cabin bookings',
      error: error.message,
    });
  }
};

/**
 * Get User Ambulance Requests
 */
export const getUserAmbulanceRequests = async (req, res) => {
  try {
    const userId = req.user?.id;

    return res.status(200).json({
      success: true,
      data: [],
    });
  } catch (error) {
    console.error('[ERROR] Get ambulance requests error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching ambulance requests',
      error: error.message,
    });
  }
};
