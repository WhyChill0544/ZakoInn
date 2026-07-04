var roomModel = require('../models/roomModel');
var AppError = require('./errors');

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

async function listRooms(query) {
  return roomModel.list(query);
}

async function getRoom(roomNo) {
  var room = await roomModel.findByNo(roomNo);
  if (!room) {
    throw new AppError(404, '房间不存在');
  }
  return room;
}

async function createRoom(body) {
  var data = mapRoomInput(body);
  if (!data.room_no || !data.room_type || data.room_price === undefined) {
    throw new AppError(400, '房间号、房型和房价不能为空');
  }
  return roomModel.create(data);
}

async function updateRoom(roomNo, body) {
  await getRoom(roomNo);
  return roomModel.update(roomNo, mapRoomInput(body));
}

async function updateStatus(roomNo, body) {
  await getRoom(roomNo);

  var data = {};

  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    data.room_status = body.status;
  } else if (Object.prototype.hasOwnProperty.call(body, 'room_status')) {
    data.room_status = body.room_status;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'remark')) {
    data.fault_desc = body.remark;
  } else if (Object.prototype.hasOwnProperty.call(body, 'fault_desc')) {
    data.fault_desc = body.fault_desc;
  }

  return roomModel.update(roomNo, data);
}

async function deleteRoom(roomNo) {
  var room = await getRoom(roomNo);
  if (room.room_status === '已入住') {
    throw new AppError(409, '房间正在入住，不能删除');
  }

  var affectedRows = await roomModel.remove(roomNo);
  if (!affectedRows) {
    throw new AppError(404, '房间不存在');
  }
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
