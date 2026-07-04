var orderService = require('../services/orderService');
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
  handle(next, res, orderService.listOrders(req.query));
}

function detail(req, res, next) {
  handle(next, res, orderService.getOrder(req.params.id));
}

module.exports = {
  list: list,
  detail: detail
};
