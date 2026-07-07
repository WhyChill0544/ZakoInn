var logService = require('../services/logService');
var response = require('./response');

function handle(next, res, promise) {
  promise
    .then(function (data) {
      return response.ok(res, data);
    })
    .catch(function (err) {
      if (err.status) {
        return response.fail(res, err.status, err.message);
      }
      return response.handleError(next, err);
    });
}

function list(req, res, next) {
  handle(next, res, logService.listLogs(req.query, req.user));
}

module.exports = {
  list: list
};
