var procedure = require('./procedure');

// 判断字段是否由前端传入；用于区分“不修改”和“主动改成 null”。
function hasValue(consumeData, fieldName) {
  return Object.prototype.hasOwnProperty.call(consumeData, fieldName) && consumeData[fieldName] !== undefined;
}

// 存储过程使用 1/0 标记字段是否需要更新。
function hasFlag(consumeData, fieldName) {
  return hasValue(consumeData, fieldName) ? 1 : 0;
}

// 调用 proc_room_consume_list 查询客房消费列表。
async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_room_consume_list(?)', [
    filters.checkinId || filters.orderId || null
  ]);

  return procedure.firstResult(procedureResult);
}

// 调用 proc_add_room_consume 新增客房小商品消费。
async function addRoomConsume(consumeData) {
  var procedureResult = await procedure.call('CALL proc_add_room_consume(?, ?, ?, ?)', [
    consumeData.order_id,
    consumeData.room_no,
    consumeData.goods_id,
    consumeData.consume_num
  ]);

  return procedure.firstRow(procedureResult);
}

// 调用 proc_room_consume_update 修改消费数量或金额。
async function update(id, consumeData) {
  var procedureResult = await procedure.call('CALL proc_room_consume_update(?, ?, ?, ?, ?)', [
    id,
    hasFlag(consumeData, 'consume_num'),
    consumeData.consume_num,
    hasFlag(consumeData, 'consume_money'),
    consumeData.consume_money
  ]);

  return procedure.firstRow(procedureResult);
}

// 调用 proc_room_consume_delete 删除消费记录，并返回影响行数。
async function remove(id) {
  var procedureResult = await procedure.call('CALL proc_room_consume_delete(?)', [id]);
  var deleteResult = procedure.firstRow(procedureResult);
  return deleteResult ? deleteResult.affectedRows : 0;
}

module.exports = {
  list: list,
  addRoomConsume: addRoomConsume,
  update: update,
  remove: remove
};
