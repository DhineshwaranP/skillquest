export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  let status = error.statusCode || 500;
  let message = error.message || "Server error";

  if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyPattern || {})[0];
    message = field === "email"
      ? "This email is already registered. Please login or use another email."
      : "Duplicate record found";
  }

  if (error.name === "ZodError") {
    status = 400;
    message = error.errors?.[0]?.message || "Please check the form values.";
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== "production" && { stack: error.stack })
  });
}
