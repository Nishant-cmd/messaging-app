export function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function errorMiddleware(err, req, res, next) {
  console.error(err);

  if (err.code === "P2002") {
    return res.status(409).json({
      message: "A record with that value already exists",
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      message: "Record not found",
    });
  }

  res.status(err.status || 500).json({
    message: err.status ? err.message : "Internal server error",
  });
}
