export default class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = typeof statusCode === 'number' ? statusCode : 500;
    this.details = details;
    this.isOperational = true;
  }
}
