var cleaningService = require('../services/cleaningService');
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
  handle(next, res, cleaningService.listCleaning(req.query));
}

function detail(req, res, next) {
  handle(next, res, cleaningService.getCleaning(req.params.id));
}

function resolve(req, res, next) {
  handle(next, res, cleaningService.resolveCleaning(req.params.id, req.body || {}, req.user));
}

function updateRemark(req, res, next) {
  handle(next, res, cleaningService.updateCleaningRemark(req.params.id, req.body || {}));
}

module.exports = {
  list: list,
  detail: detail,
  resolve: resolve,
  updateRemark: updateRemark
};
