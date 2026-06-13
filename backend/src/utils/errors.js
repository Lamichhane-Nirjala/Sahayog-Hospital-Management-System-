/**
 * Creates a standardized HTTP error with a status code.
 * @param {number} status - HTTP status code
 * @param {string} message - Error message
 * @returns {Error}
 */
const createHttpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

/**
 * Throws a 404 error with a resource-specific message.
 * @param {string} resourceName - Name of the resource (e.g. "Booking")
 */
const throwNotFound = (resourceName) => {
  throw createHttpError(404, `${resourceName} not found`);
};

/**
 * Throws a 403 error.
 * @param {string} [message] - Custom message
 */
const throwForbidden = (message = "Not authorized") => {
  throw createHttpError(403, message);
};

module.exports = {
  createHttpError,
  throwNotFound,
  throwForbidden
};
