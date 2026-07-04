var procedure = require('./procedure');

// 判断字段是否由前端传入；用于区分“不修改”和“主动改成 null”。
function hasValue(customerData, fieldName) {
  return Object.prototype.hasOwnProperty.call(customerData, fieldName) && customerData[fieldName] !== undefined;
}

// 存储过程使用 1/0 标记字段是否需要更新。
function hasFlag(customerData, fieldName) {
  return hasValue(customerData, fieldName) ? 1 : 0;
}

// 调用 proc_customer_list 查询客户列表。
async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_customer_list(?)', [filters.keyword || null]);
  return procedure.firstResult(procedureResult);
}

// 调用 proc_customer_find_by_id 查询单个客户。
async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_customer_find_by_id(?)', [id]);
  return procedure.firstRow(procedureResult);
}

// 调用 proc_customer_create 新增客户。
async function create(customerData) {
  var procedureResult = await procedure.call('CALL proc_customer_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
    customerData.cust_name,
    customerData.cust_age || null,
    customerData.cust_phone,
    customerData.cust_idcard,
    customerData.reserve_room_type || null,
    customerData.live_room_no || null,
    customerData.checkin_time || null,
    customerData.checkout_time || null,
    customerData.cust_sex || null,
    customerData.cust_remark || null,
    customerData.vip_level || '普通'
  ]);

  return procedure.firstRow(procedureResult);
}

// 调用 proc_customer_update 修改客户信息。
async function update(id, customerData) {
  var procedureResult = await procedure.call(
    'CALL proc_customer_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      id,
      hasFlag(customerData, 'cust_name'),
      customerData.cust_name,
      hasFlag(customerData, 'cust_age'),
      customerData.cust_age,
      hasFlag(customerData, 'cust_phone'),
      customerData.cust_phone,
      hasFlag(customerData, 'cust_idcard'),
      customerData.cust_idcard,
      hasFlag(customerData, 'reserve_room_type'),
      customerData.reserve_room_type,
      hasFlag(customerData, 'live_room_no'),
      customerData.live_room_no,
      hasFlag(customerData, 'checkin_time'),
      customerData.checkin_time,
      hasFlag(customerData, 'checkout_time'),
      customerData.checkout_time,
      hasFlag(customerData, 'cust_sex'),
      customerData.cust_sex,
      hasFlag(customerData, 'cust_remark'),
      customerData.cust_remark,
      hasFlag(customerData, 'vip_level'),
      customerData.vip_level
    ]
  );

  return procedure.firstRow(procedureResult);
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  update: update
};
