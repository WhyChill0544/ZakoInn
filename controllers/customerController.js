var customerService = require('../services/customerService');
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

// GET /customers：查询客户列表。
function list(req, res, next) {
  handle(next, res, customerService.listCustomers(req.query));
}

// GET /customers/:id：查询客户详情。
function detail(req, res, next) {
  handle(next, res, customerService.getCustomer(req.params.id));
}

// POST /customers：新增客户。
function create(req, res, next) {
  handle(next, res, customerService.createCustomer(req.body, req.user, req.ip), true);
}

// PATCH /customers/:id：修改客户信息。
function update(req, res, next) {
  handle(next, res, customerService.updateCustomer(req.params.id, req.body, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  update: update
};
