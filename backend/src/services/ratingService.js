const { Rating } = require("../models");
const { findByPkOr404, findAllWithOrder } = require("../utils/serviceHelpers");

const RESOURCE_NAME = "Rating";

const submitRating = async (userId, payload) => {
  const rating = await Rating.create({
    userId,
    userName: payload.userName,
    rating: payload.rating,
    comment: payload.comment,
    status: "pending"
  });
  return rating;
};

const getApprovedRatings = async () => {
  return findAllWithOrder(Rating, { where: { status: "approved" }, include: [] });
};

const getPendingRatings = async () => {
  return findAllWithOrder(Rating, { where: { status: "pending" }, include: [] });
};

const approveRating = async (id) => {
  const rating = await findByPkOr404(Rating, id, RESOURCE_NAME);
  rating.status = "approved";
  await rating.save();
  return rating;
};

const rejectRating = async (id) => {
  const rating = await findByPkOr404(Rating, id, RESOURCE_NAME);
  rating.status = "rejected";
  await rating.save();
  return rating;
};

module.exports = {
  submitRating,
  getApprovedRatings,
  getPendingRatings,
  approveRating,
  rejectRating
};
