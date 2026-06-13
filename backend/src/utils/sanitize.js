/**
 * Basic input sanitization to prevent XSS via stored data.
 * Strips HTML tags and trims whitespace.
 */
const sanitize = (value) => {
  if (typeof value !== "string") return value;
  return value.replace(/[<>]/g, "").trim();
};

const sanitizeObject = (obj, keys) => {
  const sanitized = {};
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) {
      sanitized[key] = sanitize(String(obj[key]));
    }
  }
  return sanitized;
};

module.exports = { sanitize, sanitizeObject };
