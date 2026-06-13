const asyncHandler = require("../utils/asyncHandler");
const transactionService = require("../services/transactionService");
const { CABIN_PRICES, AMBULANCE_PRICES, calculateCabinPrice, calculateAmbulancePrice } = require("../utils/pricing");

const validatePaymentAmount = asyncHandler(async (req, res) => {
  const { type, distance, cabinType, checkInDate, checkOutDate, ambulanceType } = req.body;
  
  if (type === "ambulance") {
    const result = calculateAmbulancePrice(ambulanceType || "basic", parseInt(distance || 10, 10));
    return res.json({ amount: result.totalAmount, pricePerKm: result.pricePerKm, distance: result.distance });
  }
  
  if (type === "cabin") {
    const result = calculateCabinPrice(cabinType, checkInDate, checkOutDate);
    return res.json({ amount: result.totalAmount, pricePerDay: result.pricePerDay, numberOfDays: result.numberOfDays });
  }
  
  return res.json({ amount: 0 });
});

const processCabinPayment = asyncHandler(async (req, res) => {
  const { cabinBookingId, amount, paymentMethod } = req.body;
  const transaction = await transactionService.createTransaction(req.user.id, {
    bookingType: "cabin",
    bookingId: cabinBookingId,
    amount,
    paymentMethod,
    metadata: { cabinBookingId }
  });
  return res.json({ success: true, data: transaction });
});

const processAmbulancePayment = asyncHandler(async (req, res) => {
  const { ambulanceRequestId, amount, paymentMethod, distance } = req.body;
  const transaction = await transactionService.createTransaction(req.user.id, {
    bookingType: "ambulance",
    bookingId: ambulanceRequestId,
    amount,
    paymentMethod,
    metadata: { distance }
  });
  return res.json({ success: true, data: transaction });
});

const processAppointmentPayment = asyncHandler(async (req, res) => {
  const { appointmentId, amount, paymentMethod, service } = req.body;
  const transaction = await transactionService.createTransaction(req.user.id, {
    bookingType: "appointment",
    bookingId: appointmentId,
    amount,
    paymentMethod,
    metadata: { service }
  });
  return res.json({ success: true, data: transaction });
});

const getPaymentHistory = asyncHandler(async (req, res) => {
  const list = await transactionService.getTransactionsForUser(req.user.id);
  return res.json({ data: list });
});

module.exports = {
  validatePaymentAmount,
  processCabinPayment,
  processAmbulancePayment,
  processAppointmentPayment,
  getPaymentHistory
};
