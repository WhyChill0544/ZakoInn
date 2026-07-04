var feeModel = require('../models/feeModel');
var AppError = require('./errors');

async function listFees(query) {
  return feeModel.list(query);
}

async function createFee(body) {
  var data = {
    order_id: body.order_id || body.orderId || body.checkinId,
    room_no: body.room_no || body.roomNo,
    goods_id: body.goods_id || body.goodsId,
    consume_num: body.consume_num || body.quantity || 1
  };

  if (!data.order_id || !data.room_no || !data.goods_id || !data.consume_num) {
    throw new AppError(400, '订单号、房间号、商品编号和数量不能为空');
  }

  return feeModel.addRoomConsume(data);
}

async function updateFee(id, body) {
  var fee = await feeModel.update(id, {
    consume_num: body.consume_num || body.quantity,
    consume_money: body.consume_money || body.amount
  });

  if (!fee) {
    throw new AppError(404, '费用记录不存在');
  }
  return fee;
}

async function deleteFee(id) {
  var affectedRows = await feeModel.remove(id);
  if (!affectedRows) {
    throw new AppError(404, '费用记录不存在');
  }
  return { consume_id: id };
}

module.exports = {
  listFees: listFees,
  createFee: createFee,
  updateFee: updateFee,
  deleteFee: deleteFee
};
