var feeService = require('../services/feeService');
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
  handle(next, res, feeService.listFees(req.query));
}

function create(req, res, next) {
  handle(next, res, feeService.createFee(req.body), true);
}

function update(req, res, next) {
  handle(next, res, feeService.updateFee(req.params.id, req.body));
}

function remove(req, res, next) {
  handle(next, res, feeService.deleteFee(req.params.id));
}

module.exports = {
  list: list,
  create: create,
  update: update,
  remove: remove
};
