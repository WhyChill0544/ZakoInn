var feeModel = require('../models/feeModel');
var AppError = require('./errors');

// 查询客房消费列表。
async function listFees(query) {
  return feeModel.list(query);
}

// 新增客房小商品消费，并检查订单、房间、商品和数量。
async function createFee(body) {
  var consumeData = {
    order_id: body.order_id || body.orderId || body.checkinId,
    room_no: body.room_no || body.roomNo,
    goods_id: body.goods_id || body.goodsId,
    consume_num: body.consume_num || body.quantity || 1
  };

  if (!consumeData.order_id || !consumeData.room_no || !consumeData.goods_id || !consumeData.consume_num) {
    throw new AppError(400, '订单号、房间号、商品编号和数量不能为空');
  }

  return feeModel.addRoomConsume(consumeData);
}

// 修改客房消费数量或金额。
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

// 删除客房消费记录。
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
