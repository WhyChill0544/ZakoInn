var orderModel = require('../models/orderModel');
var AppError = require('./errors');

async function listOrders(query) {
  return orderModel.list(query);
}

async function getOrder(id) {
  var order = await orderModel.findById(id);
  if (!order) {
    throw new AppError(404, '订单不存在');
  }
  return order;
}

module.exports = {
  listOrders: listOrders,
  getOrder: getOrder
};
