var customerModel = require('../models/customerModel');
var AppError = require('./errors');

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

async function listCustomers(query) {
  return customerModel.list(query);
}

async function getCustomer(id) {
  var customer = await customerModel.findById(id);
  if (!customer) {
    throw new AppError(404, '客户不存在');
  }
  return customer;
}

async function createCustomer(body) {
  var data = mapCustomerInput(body);
  if (!data.cust_name || !data.cust_phone || !data.cust_idcard) {
    throw new AppError(400, '客户姓名、电话和身份证号不能为空');
  }
  return customerModel.create(data);
}

async function updateCustomer(id, body) {
  await getCustomer(id);
  return customerModel.update(id, mapCustomerInput(body));
}

module.exports = {
  listCustomers: listCustomers,
  getCustomer: getCustomer,
  createCustomer: createCustomer,
  updateCustomer: updateCustomer
};
