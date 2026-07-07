var cleaningService = require('../services/cleaningService');
var response = require('./response');

function handle(next, res, promise, created) {
  promise
    .then(function (data) {
      return created ? response.created(res, data, '操作成功') : response.ok(res, data);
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

function create(req, res, next) {
  handle(next, res, cleaningService.createCleaning(req.body || {}, req.user, req.ip), true);
}

function resolve(req, res, next) {
  handle(next, res, cleaningService.resolveCleaning(req.params.id, req.body || {}, req.user, req.ip));
}

function updateRemark(req, res, next) {
  handle(next, res, cleaningService.updateCleaningRemark(req.params.id, req.body || {}, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  resolve: resolve,
  updateRemark: updateRemark
};
