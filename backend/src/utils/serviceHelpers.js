/**
 * Shared service-layer helpers to eliminate repeated Sequelize query patterns.
 */

const { throwNotFound } = require("./errors");
const { User, Notification } = require("../models");

const USER_INCLUDE = { model: User, as: "user", attributes: ["id", "name", "email", "phone"] };
const DEFAULT_ORDER = [["createdAt", "DESC"]];

/**
 * Find a record by primary key or throw 404.
 * @param {import('sequelize').Model} Model
 * @param {number|string} id
 * @param {string} resourceName - Friendly name for error messages
 * @param {object} [options] - Additional findByPk options (include, etc.)
 * @returns {Promise<object>}
 */
const findByPkOr404 = async (Model, id, resourceName, options = {}) => {
  const record = await Model.findByPk(id, options);
  if (!record) {
    throwNotFound(resourceName);
  }
  return record;
};

/**
 * Find all records for a user with standard includes and ordering.
 * @param {import('sequelize').Model} Model
 * @param {number|string} userId
 * @param {object} [extraOptions] - Additional where clauses or overrides
 * @returns {Promise<Array>}
 */
const findAllForUser = async (Model, userId, extraOptions = {}) => {
  const { where = {}, include, order, ...rest } = extraOptions;
  return Model.findAll({
    where: { userId, ...where },
    include: include || [USER_INCLUDE],
    order: order || DEFAULT_ORDER,
    ...rest
  });
};

/**
 * Find all records with standard ordering and includes.
 * @param {import('sequelize').Model} Model
 * @param {object} [options]
 * @returns {Promise<Array>}
 */
const findAllWithOrder = async (Model, options = {}) => {
  const { where, include, order, ...rest } = options;
  return Model.findAll({
    where,
    include: include || [USER_INCLUDE],
    order: order || DEFAULT_ORDER,
    ...rest
  });
};

/**
 * Update the status of a record and optionally create a notification.
 * @param {import('sequelize').Model} Model
 * @param {number|string} id
 * @param {string} status
 * @param {string} resourceName - Friendly name for 404 error
 * @param {{ title: string, message: string, type: string }|null} [notification] - If provided, creates a notification
 * @returns {Promise<object>}
 */
const updateStatusById = async (Model, id, status, resourceName, notification = null) => {
  const record = await findByPkOr404(Model, id, resourceName);

  record.status = status;
  await record.save();

  if (notification && record.userId) {
    await Notification.create({
      userId: record.userId,
      title: notification.title,
      message: notification.message,
      type: notification.type || "booking"
    });
  }

  return record;
};

module.exports = {
  USER_INCLUDE,
  DEFAULT_ORDER,
  findByPkOr404,
  findAllForUser,
  findAllWithOrder,
  updateStatusById
};
