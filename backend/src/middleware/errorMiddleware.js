import { ZodError } from "zod";

const isProd = process.env.NODE_ENV === "production";

export default function errorMiddleware(err, req, res, next) {
  // Validation errors from Zod
  if (err instanceof ZodError) {
    return res.status(400).json({
      status: "fail",
      errors: err.issues,
    });
  }

  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (isProd) {
    // In production: never leak internal error details or stack traces.
    // Operational errors (created via AppError) are safe to forward.
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    }

    // Programming / unknown errors → generic message
    console.error("UNHANDLED ERROR:", err);
    return res.status(500).json({
      status: "error",
      message: "Something went wrong. Please try again later.",
    });
  }

  // Development: include full error and stack trace for debugging
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });
}
