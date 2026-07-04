var checkinService = require('../services/checkinService');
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

function create(req, res, next) {
  handle(next, res, checkinService.createCheckIn(req.body, req.user), true);
}

function list(req, res, next) {
  handle(next, res, checkinService.listCheckIns(req.query));
}

function detail(req, res, next) {
  handle(next, res, checkinService.getCheckIn(req.params.id));
}

function checkout(req, res, next) {
  handle(next, res, checkinService.checkout(req.params.id, req.body || {}, req.user));
}

module.exports = {
  create: create,
  list: list,
  detail: detail,
  checkout: checkout
};
