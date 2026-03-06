const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];
      console.log("JWT_SECRET length:", process.env.JWT_SECRET?.length);

      if (!token || token === "null" || token === "undefined") {
        console.error("Invalid token format received:", token);
        res.status(401);
        throw new Error("Not authorized, invalid token format");
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        res.status(401);
        throw new Error("Not authorized, user not found");
      }

      console.log(
        `Protected Request: User ${req.user.id} (${req.user.role}) - ${req.method} ${req.originalUrl}`,
      );
      return next();
    } catch (error) {
      console.error("JWT Verification Error:", error.message);
      if (token) {
        console.error("Malformed token was:", token);
        const fs = require("fs");
        try {
          fs.appendFileSync(
            "malformed_tokens.log",
            `[${new Date().toISOString()}] Token: ${token}\nError: ${error.message}\n---\n`,
          );
        } catch (fsErr) {
          console.error("Failed to write to log file:", fsErr.message);
        }
      }

      res.status(401);
      throw new Error("Not authorized, token failed");
    }
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token");
  }
});

module.exports = { protect };
