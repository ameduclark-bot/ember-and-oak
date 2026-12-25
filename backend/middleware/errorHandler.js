function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = error.status || (error.name === "ValidationError" ? 400 : 500);
  const message = status === 500 ? "An unexpected server error occurred." : error.message;

  if (status === 500) console.error(error);
  return res.status(status).json({ message });
}

module.exports = errorHandler;
