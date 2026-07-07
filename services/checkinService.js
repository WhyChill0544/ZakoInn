var checkinModel = require('../models/checkinModel');
var orderModel = require('../models/orderModel');
var auditService = require('./auditService');
var AppError = require('./errors');

// 把前端入住字段转换成办理入住存储过程需要的字段。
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

// 办理入住，实际会调用 proc_check_in 存储过程。
async function createCheckIn(body, user, ip) {
  var checkInData = mapCheckInInput(body, user);
  if (!checkInData.cust_idcard || !checkInData.room_no || !checkInData.checkout_time) {
    throw new AppError(400, '身份证号、房间号和预计退房时间不能为空');
  }
  var order = await checkinModel.callCheckIn(checkInData);
  await auditService.record(user, ip, '开单', '办理入住：房间 ' + checkInData.room_no + '，客户 ' + (checkInData.cust_name || checkInData.cust_idcard));
  return order;
}

// 查询入住记录，本系统入住记录复用订单表数据。
async function listCheckIns(query) {
  var orderQuery = {
    keyword: query.keyword || query.roomNo,
    status: query.status
  };
  return orderModel.list(orderQuery);
}

// 查询单条入住记录详情。
async function getCheckIn(id) {
  var order = await orderModel.findById(id);
  if (!order) {
    throw new AppError(404, '入住记录不存在');
  }
  return order;
}

// 办理退房，实际会调用 proc_check_out 存储过程。
async function checkout(id, body, user, ip) {
  await getCheckIn(id);
  var order = await checkinModel.callCheckOut(id, body.checkoutAt || new Date(), body.emp_id || (user && user.id));
  await auditService.record(user, ip, '收款', '退房结算：订单 ' + id);
  return order;
}

module.exports = {
  createCheckIn: createCheckIn,
  listCheckIns: listCheckIns,
  getCheckIn: getCheckIn,
  checkout: checkout
};
