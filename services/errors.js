function AppError(status, message) {
  this.name = 'AppError';
  this.status = status;
  this.message = message;
}

AppError.prototype = Object.create(Error.prototype);
AppError.prototype.constructor = AppError;

module.exports = AppError;
