/**
 * Shared pricing constants and calculators for cabin and ambulance services.
 */

const CABIN_PRICES = {
  "General Ward": 500,
  "Semi-Private": 1000,
  "Private": 2000,
  "ICU": 5000,
  "Deluxe": 3000
};

const AMBULANCE_PRICES = {
  basic: 50,
  advanced: 100,
  emergency: 150
};

/**
 * Calculate cabin booking price.
 * @param {string} cabinType
 * @param {string|Date} checkInDate
 * @param {string|Date} checkOutDate
 * @returns {{ pricePerDay: number, numberOfDays: number, totalAmount: number }}
 */
const calculateCabinPrice = (cabinType, checkInDate, checkOutDate) => {
  const pricePerDay = CABIN_PRICES[cabinType] || 1000;
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const timeDiff = checkOut.getTime() - checkIn.getTime();
  const numberOfDays = Math.ceil(timeDiff / (1000 * 3600 * 24)) || 1;
  const totalAmount = pricePerDay * numberOfDays;

  return { pricePerDay, numberOfDays, totalAmount };
};

/**
 * Calculate ambulance fare.
 * @param {string} ambulanceType
 * @param {number} [distance=10]
 * @returns {{ pricePerKm: number, distance: number, totalAmount: number }}
 */
const calculateAmbulancePrice = (ambulanceType, distance) => {
  const pricePerKm = AMBULANCE_PRICES[ambulanceType] || 50;
  const dist = distance || 10;
  const totalAmount = pricePerKm * dist;
  return { pricePerKm, distance: dist, totalAmount };
};

module.exports = {
  CABIN_PRICES,
  AMBULANCE_PRICES,
  calculateCabinPrice,
  calculateAmbulancePrice
};
