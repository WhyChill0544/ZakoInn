var procedure = require('./procedure');

function hasValue(data, key) {
  return Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined;
}

function hasFlag(data, key) {
  return hasValue(data, key) ? 1 : 0;
}

async function list(filters) {
  var result = await procedure.call('CALL proc_customer_list(?)', [filters.keyword || null]);
  return procedure.firstResult(result);
}

async function findById(id) {
  var result = await procedure.call('CALL proc_customer_find_by_id(?)', [id]);
  return procedure.firstRow(result);
}

async function create(data) {
  var result = await procedure.call('CALL proc_customer_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
    data.cust_name,
    data.cust_age || null,
    data.cust_phone,
    data.cust_idcard,
    data.reserve_room_type || null,
    data.live_room_no || null,
    data.checkin_time || null,
    data.checkout_time || null,
    data.cust_sex || null,
    data.cust_remark || null,
    data.vip_level || '普通'
  ]);

  return procedure.firstRow(result);
}

async function update(id, data) {
  var result = await procedure.call(
    'CALL proc_customer_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      id,
      hasFlag(data, 'cust_name'),
      data.cust_name,
      hasFlag(data, 'cust_age'),
      data.cust_age,
      hasFlag(data, 'cust_phone'),
      data.cust_phone,
      hasFlag(data, 'cust_idcard'),
      data.cust_idcard,
      hasFlag(data, 'reserve_room_type'),
      data.reserve_room_type,
      hasFlag(data, 'live_room_no'),
      data.live_room_no,
      hasFlag(data, 'checkin_time'),
      data.checkin_time,
      hasFlag(data, 'checkout_time'),
      data.checkout_time,
      hasFlag(data, 'cust_sex'),
      data.cust_sex,
      hasFlag(data, 'cust_remark'),
      data.cust_remark,
      hasFlag(data, 'vip_level'),
      data.vip_level
    ]
  );

  return procedure.firstRow(result);
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  update: update
};
