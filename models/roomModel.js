var procedure = require('./procedure');

var STATUS_MAP = {
  available: '空闲',
  occupied: '已入住',
  cleaning: '打扫中',
  maintenance: '维修中',
  disabled: '停用'
};

function normalizeStatus(status) {
  return STATUS_MAP[status] || status;
}

function hasValue(data, key) {
  return Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined;
}

function hasFlag(data, key) {
  return hasValue(data, key) ? 1 : 0;
}

async function list(filters) {
  var result = await procedure.call('CALL proc_room_list(?, ?, ?)', [
    filters.keyword || null,
    filters.status ? normalizeStatus(filters.status) : null,
    filters.floor || null
  ]);

  return procedure.firstResult(result);
}

async function findByNo(roomNo) {
  var result = await procedure.call('CALL proc_room_find_by_no(?)', [roomNo]);
  return procedure.firstRow(result);
}

async function create(data) {
  var result = await procedure.call('CALL proc_room_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
    data.room_no,
    data.room_type,
    data.room_status ? normalizeStatus(data.room_status) : '空闲',
    data.floor || null,
    data.room_area || null,
    data.room_price,
    data.room_facility || null,
    data.wifi || null,
    data.use_start_time || null,
    data.fault_desc || null,
    data.clean_emp_id || null
  ]);

  return procedure.firstRow(result);
}

async function update(roomNo, data) {
  var result = await procedure.call(
    'CALL proc_room_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      roomNo,
      hasFlag(data, 'room_type'),
      data.room_type,
      hasFlag(data, 'room_status'),
      hasValue(data, 'room_status') ? normalizeStatus(data.room_status) : null,
      hasFlag(data, 'floor'),
      data.floor,
      hasFlag(data, 'room_area'),
      data.room_area,
      hasFlag(data, 'room_price'),
      data.room_price,
      hasFlag(data, 'room_facility'),
      data.room_facility,
      hasFlag(data, 'wifi'),
      data.wifi,
      hasFlag(data, 'use_start_time'),
      data.use_start_time,
      hasFlag(data, 'use_end_time'),
      data.use_end_time,
      hasFlag(data, 'fault_desc'),
      data.fault_desc,
      hasFlag(data, 'clean_emp_id'),
      data.clean_emp_id
    ]
  );

  return procedure.firstRow(result);
}

async function remove(roomNo) {
  var result = await procedure.call('CALL proc_room_delete(?)', [roomNo]);
  var row = procedure.firstRow(result);
  return row ? row.affectedRows : 0;
}

module.exports = {
  normalizeStatus: normalizeStatus,
  list: list,
  findByNo: findByNo,
  create: create,
  update: update,
  remove: remove
};
