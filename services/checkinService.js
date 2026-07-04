var checkinModel = require('../models/checkinModel');
var orderModel = require('../models/orderModel');
var AppError = require('./errors');

function mapCheckInInput(body, user) {
  return {
    cust_name: body.cust_name || body.customerName || body.name,
    cust_sex: body.cust_sex || body.customerSex || body.sex,
    cust_age: body.cust_age || body.customerAge || body.age,
    cust_phone: body.cust_phone || body.customerPhone || body.phone,
    cust_idcard: body.cust_idcard || body.customerIdcard || body.idNo,
    room_no: body.room_no || body.roomNo || body.roomId,
    checkin_time: body.checkin_time || body.checkInAt || new Date(),
    checkout_time: body.checkout_time || body.expectedCheckOutAt,
    deposit: body.deposit || body.depositAmount || 0,
    emp_id: body.emp_id || (user && user.id)
  };
}

async function createCheckIn(body, user) {
  var data = mapCheckInInput(body, user);
  if (!data.cust_name || !data.cust_phone || !data.cust_idcard || !data.room_no || !data.checkout_time) {
    throw new AppError(400, '客户姓名、电话、身份证号、房间号和预计退房时间不能为空');
  }
  return checkinModel.callCheckIn(data);
}

async function listCheckIns(query) {
  var mapped = {
    keyword: query.keyword || query.roomNo,
    status: query.status
  };
  return orderModel.list(mapped);
}

async function getCheckIn(id) {
  var order = await orderModel.findById(id);
  if (!order) {
    throw new AppError(404, '入住记录不存在');
  }
  return order;
}

async function checkout(id, body, user) {
  await getCheckIn(id);
  return checkinModel.callCheckOut(id, body.checkoutAt || new Date(), body.emp_id || (user && user.id));
}

module.exports = {
  createCheckIn: createCheckIn,
  listCheckIns: listCheckIns,
  getCheckIn: getCheckIn,
  checkout: checkout
};
