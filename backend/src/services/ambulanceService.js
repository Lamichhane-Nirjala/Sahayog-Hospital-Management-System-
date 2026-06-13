const { Ambulance, Notification } = require("../models");
const { calculateAmbulancePrice } = require("../utils/pricing");
const { findByPkOr404, findAllForUser, findAllWithOrder, updateStatusById, USER_INCLUDE } = require("../utils/serviceHelpers");

const RESOURCE_NAME = "Ambulance request";

const requestAmbulance = async (userId, payload) => {
  const pricing = calculateAmbulancePrice(
    payload.ambulanceType || "basic",
    payload.distance
  );

  const request = await Ambulance.create({
    userId,
    fullName: payload.fullName,
    contact: payload.contact,
    pickupLocation: payload.pickupLocation,
    dropLocation: payload.dropLocation,
    reason: payload.reason || null,
    ambulanceType: payload.ambulanceType || "basic",
    distance: pricing.distance,
    pricePerKm: pricing.pricePerKm,
    totalAmount: pricing.totalAmount
  });

  await Notification.create({
    userId,
    title: "Ambulance requested",
    message: "Your ambulance request is pending approval.",
    type: "booking"
  });

  return request;
};

const getAmbulanceById = async (id) => {
  return findByPkOr404(Ambulance, id, RESOURCE_NAME, { include: [USER_INCLUDE] });
};

const getRequestsForUser = async (userId) => {
  return findAllForUser(Ambulance, userId);
};

const getAllRequests = async () => {
  return findAllWithOrder(Ambulance);
};

const getPendingRequests = async () => {
  return findAllWithOrder(Ambulance, { where: { status: "pending" } });
};

const updateStatus = async (id, status) => {
  return updateStatusById(Ambulance, id, status, RESOURCE_NAME, {
    title: "Ambulance update",
    message: `Your ambulance request status is now ${status}.`,
    type: "booking"
  });
};

module.exports = {
  requestAmbulance,
  getAmbulanceById,
  getRequestsForUser,
  getAllRequests,
  getPendingRequests,
  updateStatus
};
