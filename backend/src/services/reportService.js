const { Report, Notification } = require("../models");
const { findByPkOr404, findAllWithOrder } = require("../utils/serviceHelpers");

const RESOURCE_NAME = "Report";

const createReport = async (payload) => {
  const report = await Report.create(payload);
  await Notification.create({
    userId: report.userId,
    title: "New report available",
    message: "A medical report has been added to your account.",
    type: "report"
  });
  return report;
};

const updateReport = async (id, updates) => {
  const report = await findByPkOr404(Report, id, RESOURCE_NAME);
  await report.update(updates);
  return report;
};

const deleteReport = async (id) => {
  const report = await findByPkOr404(Report, id, RESOURCE_NAME);
  await report.destroy();
  return { message: "Report deleted" };
};

const getReportsForUser = async (userId) => {
  return findAllWithOrder(Report, { where: { userId }, include: [] });
};

const getAllReports = async () => {
  return findAllWithOrder(Report, { include: [] });
};

module.exports = {
  createReport,
  updateReport,
  deleteReport,
  getReportsForUser,
  getAllReports
};
