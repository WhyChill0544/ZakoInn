var orderService = require('../services/orderService');
var response = require('./response');

// 统一处理 controller 中的 Promise，避免每个接口重复写 try/catch。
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

// GET /orders：查询订单列表。
function list(req, res, next) {
  handle(next, res, orderService.listOrders(req.query));
}

// GET /orders/:id：查询订单详情。
function detail(req, res, next) {
  handle(next, res, orderService.getOrder(req.params.id));
}

// PATCH /orders/:id：修改订单基础信息。
function update(req, res, next) {
  handle(next, res, orderService.updateOrder(req.params.id, req.body, req.user, req.ip));
}

// POST /orders/:id/cancel：取消错误订单。
function cancel(req, res, next) {
  handle(next, res, orderService.cancelOrder(req.params.id, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  update: update,
  cancel: cancel
};
