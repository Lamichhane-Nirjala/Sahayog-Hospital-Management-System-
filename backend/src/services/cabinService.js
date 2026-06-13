const { Op } = require("sequelize");
const { Cabin, Notification } = require("../models");
const { calculateCabinPrice } = require("../utils/pricing");
const { findByPkOr404, findAllForUser, findAllWithOrder, updateStatusById, USER_INCLUDE } = require("../utils/serviceHelpers");

const RESOURCE_NAME = "Cabin booking";

const checkAvailability = async ({ cabinType, checkInDate, checkOutDate }) => {
  const overlap = await Cabin.findOne({
    where: {
      cabinType,
      status: { [Op.ne]: "rejected" },
      [Op.or]: [
        {
          checkInDate: { [Op.between]: [checkInDate, checkOutDate] }
        },
        {
          checkOutDate: { [Op.between]: [checkInDate, checkOutDate] }
        }
      ]
    }
  });

  const pricing = calculateCabinPrice(cabinType, checkInDate, checkOutDate);
  return { available: !overlap, ...pricing };
};

const bookCabin = async (userId, payload) => {
  const pricing = calculateCabinPrice(
    payload.cabinType,
    payload.checkInDate,
    payload.checkOutDate
  );

  const booking = await Cabin.create({
    userId,
    fullName: payload.fullName,
    age: payload.age,
    contact: payload.contact,
    address: payload.address,
    cabinType: payload.cabinType,
    checkInDate: payload.checkInDate,
    checkOutDate: payload.checkOutDate,
    numberOfAttendants: payload.numberOfAttendants || 1,
    reasonForStay: payload.reasonForStay || null,
    specialPreferences: payload.specialPreferences || null,
    pricePerDay: pricing.pricePerDay,
    numberOfDays: pricing.numberOfDays,
    totalAmount: pricing.totalAmount
  });

  await Notification.create({
    userId,
    title: "Cabin booking requested",
    message: "Your cabin booking is pending approval.",
    type: "booking"
  });

  return booking;
};

const getCabinById = async (id) => {
  return findByPkOr404(Cabin, id, RESOURCE_NAME, { include: [USER_INCLUDE] });
};

const getBookingsForUser = async (userId) => {
  return findAllForUser(Cabin, userId);
};

const getAllBookings = async () => {
  return findAllWithOrder(Cabin);
};

const getPendingBookings = async () => {
  return findAllWithOrder(Cabin, { where: { status: "pending" } });
};

const updateStatus = async (id, status) => {
  return updateStatusById(Cabin, id, status, RESOURCE_NAME, {
    title: "Cabin booking update",
    message: `Your cabin booking status is now ${status}.`,
    type: "booking"
  });
};

module.exports = {
  checkAvailability,
  bookCabin,
  getCabinById,
  getBookingsForUser,
  getAllBookings,
  getPendingBookings,
  updateStatus
};
