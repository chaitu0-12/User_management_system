// backend/middleware/errorMiddleware.js

// 404 handler
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Central error handler
export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  const response = {
    message: err.message,
    // Show stack only in development
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  };

  // Mongoose duplicate key error
  if (err.code && err.code === 11000) {
    statusCode = 400;
    response.message = 'Duplicate field value entered';
    response.errors = err.keyValue;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    response.message = 'Validation error';
    response.errors = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    response.message = 'Invalid resource ID';
  }

  // Multer upload errors (e.g. file too large)
  if (err.name === 'MulterError') {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
  }

  res.status(statusCode).json(response);
};
