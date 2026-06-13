import axios from 'axios'
import { apiRequest, apiRequestSafe } from './apiHelpers'

/* =========================
   Custom API Error
========================= */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

/* =========================
   Normalize IDs (_id <-> id)
========================= */
const normalizeIds = (data) => {
  if (!data) return data

  if (Array.isArray(data)) {
    return data.map(item => normalizeIds(item))
  }

  if (typeof data === 'object') {
    const obj = { ...data }

    if (obj.id && !obj._id) obj._id = obj.id
    if (obj._id && !obj.id) obj.id = obj._id

    Object.keys(obj).forEach(key => {
      if (
        obj[key] &&
        typeof obj[key] === 'object' &&
        key !== 'password' &&
        key !== 'token'
      ) {
        obj[key] = normalizeIds(obj[key])
      }
    })

    return obj
  }

  return data
}

/* =========================
   Axios Instance
========================= */
const api = axios.create({
  baseURL: 'http://127.0.0.1:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

/* =========================
   Attach JWT Automatically
========================= */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/* =========================
   Normalize Response IDs
========================= */
api.interceptors.response.use(
  (response) => {
    if (response.data) {
      response.data = normalizeIds(response.data)
      if (response.data.data) {
        response.data.data = normalizeIds(response.data.data)
      }
    }
    return response
  },
  (error) => Promise.reject(error)
)

/* =========================
   AUTH API
========================= */
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
    localStorage.setItem('token', token)
  } else {
    delete api.defaults.headers.common.Authorization
    localStorage.removeItem('token')
  }
}

export const authAPI = {
  login: (email, password) =>
    apiRequest(() => api.post('/auth/login', { email, password }), 'Login failed'),

  signup: (payload) =>
    apiRequest(() => api.post('/auth/signup', payload), 'Signup failed'),

  forgotPassword: (email) =>
    apiRequest(() => api.post('/auth/forgot-password', { email }), 'Password reset failed'),

  verifyResetCode: (email, code) =>
    apiRequest(() => api.post('/auth/verify-reset-code', { email, code }), 'Code verification failed'),

  resetPassword: (email, code, newPassword) =>
    apiRequest(() => api.post('/auth/reset-password', { email, code, newPassword }), 'Password reset failed'),
}

/* =========================
   DASHBOARD / USER API
========================= */
export const dashboardAPI = {
  getDashboard: () =>
    apiRequest(() => api.get('/dashboard/data'), 'Failed to load dashboard'),

  bookAppointment: (payload) =>
    apiRequest(() => api.post('/appointments/book', payload), 'Failed to book appointment'),

  getAppointments: () =>
    apiRequest(() => api.get('/appointments/my-appointments'), 'Failed to load appointments'),

  getAppointmentById: (appointmentId) =>
    apiRequest(() => api.get(`/appointments/${appointmentId}`), 'Failed to load appointment'),

  updateAppointment: (appointmentId, updates) =>
    apiRequest(() => api.put(`/appointments/${appointmentId}`, updates), 'Failed to update appointment'),

  cancelAppointment: (appointmentId) =>
    apiRequest(() => api.delete(`/appointments/${appointmentId}`), 'Failed to cancel appointment'),

  getReports: () =>
    apiRequest(() => api.get('/dashboard/reports'), 'Failed to load reports'),

  getReminders: () =>
    apiRequest(() => api.get('/dashboard/reminders'), 'Failed to load reminders'),

  requestAmbulance: async (payload) => {
    try {
      const res = await api.post('/ambulance/request', payload)
      return res.data
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to request ambulance'
      const status = err.response?.status || 0
      if (status === 401) throw new ApiError('Please login to request ambulance', 401, err.response?.data)
      if (status === 403) throw new ApiError('Not authorized to request ambulance', 403, err.response?.data)
      throw new ApiError(errorMsg, status, err.response?.data || null)
    }
  },

  getUserAmbulanceRequests: async () => {
    try {
      const res = await api.get('/ambulance/my-requests')
      return res.data
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to load ambulance requests'
      const status = err.response?.status || 0
      if (status === 401) throw new ApiError('Please login to view ambulance requests', 401, err.response?.data)
      if (status === 403) throw new ApiError('Not authorized to view ambulance requests', 403, err.response?.data)
      throw new ApiError(errorMsg, status, err.response?.data || null)
    }
  },

  bookCabin: (cabinData) =>
    apiRequest(() => api.post('/dashboard/book-cabin', cabinData), 'Failed to book cabin'),

  getCabinBookings: () =>
    apiRequest(() => api.get('/dashboard/cabin-bookings'), 'Failed to load cabin bookings'),

  checkCabinAvailability: (cabinType, checkInDate, checkOutDate) =>
    apiRequest(
      () => api.post('/dashboard/check-cabin-availability', { cabinType, checkInDate, checkOutDate }),
      'Failed to check availability'
    ),

  submitRating: (payload) =>
    apiRequest(() => api.post('/dashboard/submit-rating', payload), 'Failed to submit rating'),

  getUserApprovedRatings: () =>
    apiRequest(() => api.get('/dashboard/approved-ratings'), 'Failed to load approved ratings'),
}

/* =========================
   ADMIN API
========================= */
export const adminAPI = {
  getAppointments: () =>
    apiRequest(() => api.get('/admin/appointments'), 'Failed to load appointments'),

  confirmAppointment: (appointmentId) =>
    apiRequest(() => api.put(`/admin/appointments/${appointmentId}/confirm`), 'Failed to confirm appointment'),

  updateAppointment: (appointmentId, updates) =>
    apiRequest(() => api.put(`/admin/appointments/${appointmentId}`, updates), 'Failed to update appointment'),

  deleteAppointment: (appointmentId) =>
    apiRequest(() => api.delete(`/admin/appointments/${appointmentId}`), 'Failed to delete appointment'),

  getReports: () =>
    apiRequest(() => api.get('/admin/reports'), 'Failed to load reports'),

  createReport: (payload) =>
    apiRequest(() => api.post('/admin/reports', payload), 'Failed to create report'),

  updateReport: (reportId, updates) =>
    apiRequest(() => api.put(`/admin/reports/${reportId}`, updates), 'Failed to update report'),

  deleteReport: (reportId) =>
    apiRequest(() => api.delete(`/admin/reports/${reportId}`), 'Failed to delete report'),

  getUsers: () =>
    apiRequest(() => api.get('/admin/users'), 'Failed to load users'),

  updateUser: (userId, updates) =>
    apiRequest(() => api.put(`/admin/users/${userId}`, updates), 'Failed to update user'),

  deleteUser: (userId) =>
    apiRequest(() => api.delete(`/admin/users/${userId}`), 'Failed to delete user'),

  getAmbulanceRequests: () =>
    apiRequestSafe(() => api.get('/ambulance')),

  getPendingAmbulanceRequests: () =>
    apiRequestSafe(() => api.get('/ambulance/pending')),

  approveAmbulanceRequest: async (id) => {
    try {
      const res = await api.put(`/ambulance/${id}/approve`)
      return res.data
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to approve ambulance request'
      const status = err.response?.status || 0
      if (status === 401) throw new ApiError('Please login to approve requests', 401, err.response?.data)
      if (status === 403) throw new ApiError('Admin access required', 403, err.response?.data)
      if (status === 404) throw new ApiError('Ambulance request not found', 404, err.response?.data)
      throw new ApiError(errorMsg, status, err.response?.data || null)
    }
  },

  rejectAmbulanceRequest: async (id) => {
    try {
      const res = await api.put(`/ambulance/${id}/reject`)
      return res.data
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to reject ambulance request'
      const status = err.response?.status || 0
      if (status === 401) throw new ApiError('Please login to reject requests', 401, err.response?.data)
      if (status === 403) throw new ApiError('Admin access required', 403, err.response?.data)
      if (status === 404) throw new ApiError('Ambulance request not found', 404, err.response?.data)
      throw new ApiError(errorMsg, status, err.response?.data || null)
    }
  },

  completeAmbulanceRequest: async (id) => {
    try {
      const res = await api.put(`/ambulance/${id}/complete`)
      return res.data
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to complete ambulance request'
      const status = err.response?.status || 0
      if (status === 401) throw new ApiError('Please login to complete requests', 401, err.response?.data)
      if (status === 403) throw new ApiError('Admin access required', 403, err.response?.data)
      if (status === 404) throw new ApiError('Ambulance request not found', 404, err.response?.data)
      throw new ApiError(errorMsg, status, err.response?.data || null)
    }
  },

  getCabinBookings: () =>
    apiRequest(() => api.get('/admin/cabin-bookings'), 'Failed to load cabin bookings'),

  getPendingCabinBookings: () =>
    apiRequest(() => api.get('/admin/cabin-bookings/pending'), 'Failed to load pending cabin bookings'),

  approveCabinBooking: (bookingId) =>
    apiRequest(() => api.put(`/admin/cabin-bookings/${bookingId}/approve`), 'Failed to approve cabin booking'),

  rejectCabinBooking: (bookingId) =>
    apiRequest(() => api.put(`/admin/cabin-bookings/${bookingId}/reject`), 'Failed to reject cabin booking'),

  getApprovedRatings: () =>
    apiRequest(() => api.get('/admin/ratings/approved'), 'Failed to load approved ratings'),

  getPendingRatings: () =>
    apiRequest(() => api.get('/admin/ratings/pending'), 'Failed to load pending ratings'),

  approveRating: (id) =>
    apiRequest(() => api.put(`/admin/ratings/${id}/approve`), 'Failed to approve rating'),

  rejectRating: (id) =>
    apiRequest(() => api.put(`/admin/ratings/${id}/reject`), 'Failed to reject rating'),

  getAllTransactions: () =>
    apiRequest(() => api.get('/admin/transactions'), 'Failed to load transactions'),

  getPendingTransactions: () =>
    apiRequest(() => api.get('/admin/transactions/pending'), 'Failed to load pending transactions'),

  approveTransaction: (transactionId) =>
    apiRequest(() => api.put(`/admin/transactions/${transactionId}/approve`), 'Failed to approve transaction'),

  completeTransaction: (transactionId) =>
    apiRequest(() => api.put(`/admin/transactions/${transactionId}/complete`), 'Failed to complete transaction'),
}

/* =========================
   PAYMENT API
========================= */
export const paymentAPI = {
  validatePaymentAmount: (type, checkInDate, checkOutDate, distance) =>
    apiRequest(
      () => api.post('/payment/validate', { type, checkInDate, checkOutDate, distance }),
      'Failed to validate amount'
    ),

  processCabinPayment: (cabinBookingId, amount, paymentMethod) =>
    apiRequest(
      () => api.post('/payment/cabin', { cabinBookingId, amount, paymentMethod }),
      'Failed to process payment'
    ),

  processAmbulancePayment: (ambulanceRequestId, amount, paymentMethod, distance) =>
    apiRequest(
      () => api.post('/payment/ambulance', { ambulanceRequestId, amount, paymentMethod, distance }),
      'Failed to process payment'
    ),

  processAppointmentPayment: (appointmentId, amount, paymentMethod, service) =>
    apiRequest(
      () => api.post('/payment/appointment', { appointmentId, amount, paymentMethod, service }),
      'Failed to process payment'
    ),

  getPaymentHistory: () =>
    apiRequest(() => api.get('/payment/history'), 'Failed to load payment history'),
}

/* =========================
   NOTIFICATION API
========================= */
export const notificationAPI = {
  getNotifications: () =>
    apiRequest(() => api.get('/notifications'), 'Failed to load notifications'),

  getUnreadCount: () =>
    apiRequest(() => api.get('/notifications/unread'), 'Failed to get unread count'),

  markAsRead: (notificationId) =>
    apiRequest(() => api.put(`/notifications/${notificationId}/read`), 'Failed to mark as read'),

  markAllAsRead: () =>
    apiRequest(() => api.put('/notifications/read-all'), 'Failed to mark all as read'),

  deleteNotification: (notificationId) =>
    apiRequest(() => api.delete(`/notifications/${notificationId}`), 'Failed to delete notification'),

  deleteAllNotifications: () =>
    apiRequest(() => api.delete('/notifications'), 'Failed to delete notifications'),
}

/* =========================
   USER API
========================= */
export const userAPI = {
  getUserProfile: () =>
    apiRequest(() => api.get('/user/profile'), 'Failed to load profile'),

  updateUserProfile: (profileData) =>
    apiRequest(() => api.put('/user/profile', profileData), 'Failed to update profile'),

  deleteUserProfile: () =>
    apiRequest(() => api.delete('/user/profile'), 'Failed to delete profile'),
}

export default api
