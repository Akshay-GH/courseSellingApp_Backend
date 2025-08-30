// Middleware for handling auth
const jwt = require("jsonwebtoken");
const { Secret_key } = require("../config.js");
async function adminMiddleware(req, res, next) {
  // Implement admin auth logic
  // You need to check the headers and validate the admin from the admin DB. Check readme for the exact headers to be expected

const token = req.headers.authorization;

if (!token) {
  return res.status(401).json({ message: "Unauthorized" });
}

try {
  const decoded = jwt.verify(token, Secret_key);
  req.admin = decoded;
  next();
} catch (error) {
  res.status(403).json({ message: "Invalid token" });
}
}

module.exports = adminMiddleware;
