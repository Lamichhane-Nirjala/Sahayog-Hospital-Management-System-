import { ApiError } from './api'

/**
 * Wraps an axios API call with standard error handling.
 * Eliminates the repetitive try/catch/throw ApiError pattern.
 *
 * @param {Function} requestFn - Async function that performs the axios request (should return response)
 * @param {string} fallbackMessage - Default error message if none is returned from the server
 * @returns {Promise<any>} The response data
 */
export const apiRequest = async (requestFn, fallbackMessage = 'Request failed') => {
  try {
    const res = await requestFn()
    return res.data
  } catch (err) {
    throw new ApiError(
      err.response?.data?.message || fallbackMessage,
      err.response?.status || 0,
      err.response?.data || null
    )
  }
}

/**
 * Wraps an axios API call with graceful error handling (returns fallback instead of throwing).
 * Useful for admin endpoints where auth failures should return empty data.
 *
 * @param {Function} requestFn - Async function that performs the axios request
 * @param {any} fallbackValue - Value to return on error
 * @returns {Promise<any>}
 */
export const apiRequestSafe = async (requestFn, fallbackValue = { success: false, data: [] }) => {
  try {
    const res = await requestFn()
    return res.data
  } catch (err) {
    const status = err.response?.status || 0
    if (status === 401) return { ...fallbackValue, message: 'Please login' }
    if (status === 403) return { ...fallbackValue, message: 'Admin access required' }
    console.log('API request failed:', err.response?.data?.message || err.message)
    return fallbackValue
  }
}
