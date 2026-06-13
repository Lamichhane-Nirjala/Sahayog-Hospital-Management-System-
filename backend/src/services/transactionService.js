const { Transaction, Notification } = require("../models");
const { findByPkOr404, findAllForUser, findAllWithOrder, USER_INCLUDE } = require("../utils/serviceHelpers");

const RESOURCE_NAME = "Transaction";

const createTransaction = async (userId, payload) => {
  const transaction = await Transaction.create({
    userId,
    bookingType: payload.bookingType,
    bookingId: payload.bookingId || null,
    amount: payload.amount,
    paymentMethod: payload.paymentMethod,
    status: payload.status || "paid",
    metadata: payload.metadata || null
  });

  await Notification.create({
    userId,
    title: "Payment received",
    message: `Your payment of ₹${payload.amount} has been received.`,
    type: "payment"
  });

  return transaction;
};

const formatTransaction = (transaction) => {
  if (!transaction) return transaction;
  const data = transaction.toJSON ? transaction.toJSON() : transaction;
  return {
    ...data,
    userName: data.user?.name || data.userName || "",
    type: data.bookingType || data.type || "",
    description: data.description || `Payment for ${data.bookingType}`
  };
};

const getTransactionsForUser = async (userId) => {
  const list = await findAllForUser(Transaction, userId);
  return list.map(formatTransaction);
};

const getAllTransactions = async () => {
  const list = await findAllWithOrder(Transaction);
  return list.map(formatTransaction);
};

const getPendingTransactions = async () => {
  const list = await findAllWithOrder(Transaction, { where: { status: "pending" } });
  return list.map(formatTransaction);
};

const updateStatus = async (id, status) => {
  const transaction = await findByPkOr404(Transaction, id, RESOURCE_NAME);

  transaction.status = status;
  await transaction.save();

  await Notification.create({
    userId: transaction.userId,
    title: "Payment update",
    message: `Your payment status is now ${status}.`,
    type: "payment"
  });

  return formatTransaction(transaction);
};

module.exports = {
  createTransaction,
  getTransactionsForUser,
  getAllTransactions,
  getPendingTransactions,
  updateStatus
};
