var roomModel = require('../models/roomModel');
var auditService = require('./auditService');
var AppError = require('./errors');

// 把前端传来的字段名转换成数据库字段名。
function mapRoomInput(body) {
  return {
    room_no: body.room_no || body.roomNo,
    room_type: body.room_type || body.roomType,
    room_status: body.room_status || body.status,
    floor: body.floor,
    room_area: body.room_area || body.area,
    room_price: body.room_price || body.price,
    room_facility: body.room_facility || body.facility,
    wifi: body.wifi,
    use_start_time: body.use_start_time,
    use_end_time: body.use_end_time,
    fault_desc: body.fault_desc || body.remark,
    clean_emp_id: body.clean_emp_id
  };
}

// 查询房间列表。
async function listRooms(query) {
  return roomModel.list(query);
}

// 根据房间号查询房间，不存在时抛出业务错误。
async function getRoom(roomNo) {
  var room = await roomModel.findByNo(roomNo);
  if (!room) {
    throw new AppError(404, '房间不存在');
  }
  return room;
}

// 新增房间，并检查必填字段。
async function createRoom(body, user, ip) {
  var roomData = mapRoomInput(body);
  if (!roomData.room_no || !roomData.room_type || roomData.room_price === undefined) {
    throw new AppError(400, '房间号、房型和房价不能为空');
  }
  var room = await roomModel.create(roomData);
  await auditService.record(user, ip, '其他', '新增房间：' + roomData.room_no);
  return room;
}

// 修改房间基础信息。
async function updateRoom(roomNo, body, user, ip) {
  await getRoom(roomNo);
  var room = await roomModel.update(roomNo, mapRoomInput(body));
  await auditService.record(user, ip, '改价', '修改房间信息：' + roomNo);
  return room;
}

// 修改房间状态或备注，支持把备注主动改为 null。
async function updateStatus(roomNo, body, user, ip) {
  await getRoom(roomNo);

  var roomStatusData = {};

  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    roomStatusData.room_status = body.status;
  } else if (Object.prototype.hasOwnProperty.call(body, 'room_status')) {
    roomStatusData.room_status = body.room_status;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'remark')) {
    roomStatusData.fault_desc = body.remark;
  } else if (Object.prototype.hasOwnProperty.call(body, 'fault_desc')) {
    roomStatusData.fault_desc = body.fault_desc;
  }

  var room = await roomModel.update(roomNo, roomStatusData);
  await auditService.record(user, ip, '其他', '修改房态：' + roomNo + ' -> ' + (roomStatusData.room_status || '仅备注'));
  return room;
}

// 删除房间，正在入住的房间不允许删除。
async function deleteRoom(roomNo, user, ip) {
  var room = await getRoom(roomNo);
  if (room.room_status === '已入住') {
    throw new AppError(409, '房间正在入住，不能删除');
  }

  var affectedRows = await roomModel.remove(roomNo);
  if (!affectedRows) {
    throw new AppError(404, '房间不存在');
  }
  await auditService.record(user, ip, '其他', '删除房间：' + roomNo);
  return { room_no: roomNo };
}

module.exports = {
  listRooms: listRooms,
  getRoom: getRoom,
  createRoom: createRoom,
  updateRoom: updateRoom,
  updateStatus: updateStatus,
  deleteRoom: deleteRoom
};
