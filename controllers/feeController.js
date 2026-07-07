var feeService = require('../services/feeService');
var response = require('./response');

// 统一处理 controller 中的 Promise，避免每个接口重复写 try/catch。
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

// GET /fees：查询客房消费列表。
function list(req, res, next) {
  handle(next, res, feeService.listFees(req.query));
}

// POST /fees：新增客房小商品消费。
function create(req, res, next) {
  handle(next, res, feeService.createFee(req.body, req.user, req.ip), true);
}

// PATCH /fees/:id：修改消费记录。
function update(req, res, next) {
  handle(next, res, feeService.updateFee(req.params.id, req.body, req.user, req.ip));
}

// DELETE /fees/:id：删除消费记录。
function remove(req, res, next) {
  handle(next, res, feeService.deleteFee(req.params.id, req.user, req.ip));
}

module.exports = {
  list: list,
  create: create,
  update: update,
  remove: remove
};
