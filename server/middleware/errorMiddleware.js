const { ZodError } = require("zod");
const { isProduction } = require("../config/env");

class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const notFound = (req, res, next) => {
  next(new AppError(404, "Route not found"));
};

const errorHandler = (err, req, res, next) => {
  void next;
  let status = err.status || err.statusCode || 500;
  let message = err.message || "Server error";

  if (err instanceof ZodError) {
    status = 400;
    message = err.issues.map((issue) => issue.message).join("; ");
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid identifier";
  } else if (err.code === 11000) {
    status = 409;
    message = "A record with that value already exists";
  }

  if (!isProduction() && status >= 500) console.error(err);
  else if (status >= 500) console.error("Internal server error");

  res.status(status).json({ message: status >= 500 ? "Server error" : message });
};

module.exports = { AppError, errorHandler, notFound };
