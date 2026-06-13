const jwt = require("jsonwebtoken");

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is required");
  }
  return secret;
};

const signToken = (payload) => {
  return jwt.sign(payload, getSecret(), { expiresIn: process.env.JWT_EXPIRE || "7d" });
};

const verifyToken = (token) => {
  return jwt.verify(token, getSecret());
};

module.exports = {
  signToken,
  verifyToken
};
