const { Notification } = require("../models");
const { findByPkOr404, findAllWithOrder } = require("../utils/serviceHelpers");

const RESOURCE_NAME = "Notification";

const getNotificationsForUser = async (userId) => {
  return findAllWithOrder(Notification, { where: { userId }, include: [] });
};

const getUnreadCount = async (userId) => {
  const count = await Notification.count({ where: { userId, isRead: false } });
  return { unreadCount: count };
};

const markAsRead = async (id, userId) => {
  const notif = await findByPkOr404(Notification, id, RESOURCE_NAME);
  if (notif.userId && notif.userId !== userId) {
    const error = new Error("Notification not found");
    error.status = 404;
    throw error;
  }

  notif.isRead = true;
  await notif.save();
  return notif;
};

const markAllAsRead = async (userId) => {
  await Notification.update({ isRead: true }, { where: { userId } });
  return { message: "All notifications marked as read" };
};

const deleteNotification = async (id, userId) => {
  const notif = await findByPkOr404(Notification, id, RESOURCE_NAME);
  if (notif.userId && notif.userId !== userId) {
    const error = new Error("Notification not found");
    error.status = 404;
    throw error;
  }

  await notif.destroy();
  return { message: "Notification deleted" };
};

const deleteAllNotifications = async (userId) => {
  await Notification.destroy({ where: { userId } });
  return { message: "Notifications deleted" };
};

const getAllNotifications = async () => {
  return findAllWithOrder(Notification, { include: [] });
};

const getRemindersForUser = async (userId) => {
  return findAllWithOrder(Notification, { where: { userId, type: "reminder" }, include: [] });
};

module.exports = {
  getNotificationsForUser,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  getAllNotifications,
  getRemindersForUser
};
