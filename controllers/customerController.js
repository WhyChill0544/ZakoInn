var customerService = require('../services/customerService');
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
  handle(next, res, customerService.listCustomers(req.query));
}

function detail(req, res, next) {
  handle(next, res, customerService.getCustomer(req.params.id));
}

function create(req, res, next) {
  handle(next, res, customerService.createCustomer(req.body), true);
}

function update(req, res, next) {
  handle(next, res, customerService.updateCustomer(req.params.id, req.body));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  update: update
};
