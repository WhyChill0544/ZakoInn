var procedure = require('./procedure');

var STATUS_MAP = {
  living: '已入住',
  checked_out: '已退房',
  cancelled: '取消',
  pending: '待入住'
};

// 把接口里使用的英文订单状态转换成数据库里的中文状态。
function normalizeStatus(status) {
  return STATUS_MAP[status] || status;
}

// 存储过程返回 status/status_name，这里补成前端常用的 order_status/status_code。
function attachOrderStatusFields(order) {
  if (!order) {
    return order;
  }

  var statusText = order.order_status || order.status_name || order.status || null;
  order.order_status = statusText;
  order.status_code = statusText;
  return order;
}

function hasFlag(data, key) {
  return Object.prototype.hasOwnProperty.call(data, key) ? 1 : 0;
}

function firstOrderFromProcedure(procedureResult) {
  var resultSets = procedureResult[0];
  var orderRows = resultSets[0] || [];
  var incomeRows = resultSets[1] || [];
  var consumeRows = resultSets[2] || [];
  var orderDetail = orderRows[0] || null;

  if (!orderDetail) {
    return null;
  }

  attachOrderStatusFields(orderDetail);
  orderDetail.incomes = incomeRows;
  orderDetail.consumes = consumeRows;
  return orderDetail;
}

// 调用 proc_order_list 查询订单列表。
async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_order_list(?, ?, ?, ?)', [
    filters.keyword || null,
    filters.status ? normalizeStatus(filters.status) : null,
    filters.startDate || null,
    filters.endDate || null
  ]);

  return procedure.firstResult(procedureResult).map(attachOrderStatusFields);
}

// 调用 proc_order_detail 查询订单详情，并组装收入流水和消费明细。
async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_order_detail(?)', [id]);
  return firstOrderFromProcedure(procedureResult);
}

// 调用 proc_order_update 修改订单基础信息。
async function update(id, orderData) {
  var procedureResult = await procedure.call(
    'CALL proc_order_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      id,
      hasFlag(orderData, 'room_no'),
      orderData.room_no || null,
      hasFlag(orderData, 'expected_checkout_time'),
      orderData.expected_checkout_time || null,
      hasFlag(orderData, 'order_price'),
      orderData.order_price,
      hasFlag(orderData, 'deposit'),
      orderData.deposit,
      hasFlag(orderData, 'order_status'),
      orderData.order_status ? normalizeStatus(orderData.order_status) : null
    ]
  );

  return firstOrderFromProcedure(procedureResult);
}

// 调用 proc_order_cancel 取消错误订单。
async function cancel(id) {
  var procedureResult = await procedure.call('CALL proc_order_cancel(?)', [id]);
  return firstOrderFromProcedure(procedureResult);
}

module.exports = {
  normalizeStatus: normalizeStatus,
  list: list,
  findById: findById,
  update: update,
  cancel: cancel
};
