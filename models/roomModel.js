var procedure = require('./procedure');

var STATUS_MAP = {
  available: '空闲',
  occupied: '已入住',
  cleaning: '待打扫',
  maintenance: '维修中',
  disabled: '停用'
};

// 把接口里使用的英文房态转换成数据库里的中文房态。
function normalizeStatus(status) {
  return STATUS_MAP[status] || status;
}

// 判断某个字段是否由前端传入；用于区分“不修改”和“主动改成 null”。
function hasValue(roomData, fieldName) {
  return Object.prototype.hasOwnProperty.call(roomData, fieldName) && roomData[fieldName] !== undefined;
}

// 存储过程使用 1/0 标记字段是否需要更新。
function hasFlag(roomData, fieldName) {
  return hasValue(roomData, fieldName) ? 1 : 0;
}

// 调用 proc_room_list 查询房间列表。
async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_room_list(?, ?, ?)', [
    filters.keyword || null,
    filters.status ? normalizeStatus(filters.status) : null,
    filters.floor || null
  ]);

  return procedure.firstResult(procedureResult);
}

// 调用 proc_room_find_by_no 查询单个房间。
async function findByNo(roomNo) {
  var procedureResult = await procedure.call('CALL proc_room_find_by_no(?)', [roomNo]);
  return procedure.firstRow(procedureResult);
}

// 调用 proc_room_create 新增房间。
async function create(roomData) {
  var procedureResult = await procedure.call('CALL proc_room_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
    roomData.room_no,
    roomData.room_type,
    roomData.room_status ? normalizeStatus(roomData.room_status) : '空闲',
    roomData.floor || null,
    roomData.room_area || null,
    roomData.room_price,
    roomData.room_facility || null,
    roomData.wifi || null,
    roomData.use_start_time || null,
    roomData.fault_desc || null,
    roomData.clean_emp_id || null
  ]);

  return procedure.firstRow(procedureResult);
}

// 调用 proc_room_update 修改房间；hasFlag 参数决定具体修改哪些字段。
async function update(roomNo, roomData) {
  var procedureResult = await procedure.call(
    'CALL proc_room_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      roomNo,
      hasFlag(roomData, 'room_type'),
      roomData.room_type,
      hasFlag(roomData, 'room_status'),
      hasValue(roomData, 'room_status') ? normalizeStatus(roomData.room_status) : null,
      hasFlag(roomData, 'floor'),
      roomData.floor,
      hasFlag(roomData, 'room_area'),
      roomData.room_area,
      hasFlag(roomData, 'room_price'),
      roomData.room_price,
      hasFlag(roomData, 'room_facility'),
      roomData.room_facility,
      hasFlag(roomData, 'wifi'),
      roomData.wifi,
      hasFlag(roomData, 'use_start_time'),
      roomData.use_start_time,
      hasFlag(roomData, 'use_end_time'),
      roomData.use_end_time,
      hasFlag(roomData, 'fault_desc'),
      roomData.fault_desc,
      hasFlag(roomData, 'clean_emp_id'),
      roomData.clean_emp_id
    ]
  );

  return procedure.firstRow(procedureResult);
}

// 调用 proc_room_delete 删除房间，并返回影响行数。
async function remove(roomNo) {
  var procedureResult = await procedure.call('CALL proc_room_delete(?)', [roomNo]);
  var deleteResult = procedure.firstRow(procedureResult);
  return deleteResult ? deleteResult.affectedRows : 0;
}

module.exports = {
  normalizeStatus: normalizeStatus,
  list: list,
  findByNo: findByNo,
  create: create,
  update: update,
  remove: remove
};
