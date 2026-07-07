var customerModel = require('../models/customerModel');
var auditService = require('./auditService');
var AppError = require('./errors');

// 把前端客户字段转换成数据库客户表字段。
function mapCustomerInput(body) {
  return {
    cust_name: body.cust_name || body.name,
    cust_age: body.cust_age || body.age,
    cust_phone: body.cust_phone || body.phone,
    cust_idcard: body.cust_idcard || body.idNo || body.id_card,
    reserve_room_type: body.reserve_room_type || body.reserveRoomType,
    live_room_no: body.live_room_no || body.liveRoomNo,
    checkin_time: body.checkin_time,
    checkout_time: body.checkout_time,
    cust_sex: body.cust_sex || body.sex,
    cust_remark: body.cust_remark || body.remark,
    vip_level: body.vip_level || body.vipLevel
  };
}

// 查询客户列表。
async function listCustomers(query) {
  return customerModel.list(query);
}

// 根据客户编号查询客户，不存在时抛出业务错误。
async function getCustomer(id) {
  var customer = await customerModel.findById(id);
  if (!customer) {
    throw new AppError(404, '客户不存在');
  }
  return customer;
}

// 新增客户，并检查姓名、电话、身份证号。
async function createCustomer(body, user, ip) {
  var customerData = mapCustomerInput(body);
  if (!customerData.cust_name || !customerData.cust_phone || !customerData.cust_idcard) {
    throw new AppError(400, '客户姓名、电话和身份证号不能为空');
  }
  var customer = await customerModel.create(customerData);
  await auditService.record(user, ip, '其他', '新增客户信息：' + customerData.cust_name);
  return customer;
}

// 修改客户信息。
async function updateCustomer(id, body, user, ip) {
  await getCustomer(id);
  var customer = await customerModel.update(id, mapCustomerInput(body));
  await auditService.record(user, ip, '其他', '修改客户信息：客户 ' + id);
  return customer;
}

module.exports = {
  listCustomers: listCustomers,
  getCustomer: getCustomer,
  createCustomer: createCustomer,
  updateCustomer: updateCustomer
};
