var orderModel = require('../models/orderModel');
var auditService = require('./auditService');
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

function mapOrderInput(body) {
  var orderData = {};

  if (Object.prototype.hasOwnProperty.call(body, 'roomNo')) {
    orderData.room_no = body.roomNo || null;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'room_no')) {
    orderData.room_no = body.room_no || null;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'expectedCheckoutTime')) {
    orderData.expected_checkout_time = body.expectedCheckoutTime || null;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'expected_checkout_time')) {
    orderData.expected_checkout_time = body.expected_checkout_time || null;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'orderPrice')) {
    orderData.order_price = body.orderPrice;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'order_price')) {
    orderData.order_price = body.order_price;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'deposit')) {
    orderData.deposit = body.deposit;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    orderData.order_status = body.status;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'order_status')) {
    orderData.order_status = body.order_status;
  }

  return orderData;
}

async function updateOrder(id, body, user, ip) {
  var orderData = mapOrderInput(body || {});
  var order = await orderModel.update(id, orderData);
  if (!order) {
    throw new AppError(404, '订单不存在');
  }
  await auditService.record(user, ip, orderData.order_price !== undefined ? '改价' : '其他', '修改订单：' + id);
  return order;
}

async function cancelOrder(id, user, ip) {
  var order = await orderModel.cancel(id);
  if (!order) {
    throw new AppError(404, '订单不存在');
  }
  await auditService.record(user, ip, '其他', '取消订单：' + id);
  return order;
}

module.exports = {
  listOrders: listOrders,
  getOrder: getOrder,
  updateOrder: updateOrder,
  cancelOrder: cancelOrder
};
