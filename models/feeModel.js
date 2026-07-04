var procedure = require('./procedure');

function hasValue(data, key) {
  return Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined;
}

function hasFlag(data, key) {
  return hasValue(data, key) ? 1 : 0;
}

async function list(filters) {
  var result = await procedure.call('CALL proc_room_consume_list(?)', [
    filters.checkinId || filters.orderId || null
  ]);

  return procedure.firstResult(result);
}

async function addRoomConsume(data) {
  var result = await procedure.call('CALL proc_add_room_consume(?, ?, ?, ?)', [
    data.order_id,
    data.room_no,
    data.goods_id,
    data.consume_num
  ]);

  return procedure.firstRow(result);
}

async function update(id, data) {
  var result = await procedure.call('CALL proc_room_consume_update(?, ?, ?, ?, ?)', [
    id,
    hasFlag(data, 'consume_num'),
    data.consume_num,
    hasFlag(data, 'consume_money'),
    data.consume_money
  ]);

  return procedure.firstRow(result);
}

async function remove(id) {
  var result = await procedure.call('CALL proc_room_consume_delete(?)', [id]);
  var row = procedure.firstRow(result);
  return row ? row.affectedRows : 0;
}

module.exports = {
  list: list,
  addRoomConsume: addRoomConsume,
  update: update,
  remove: remove
};
