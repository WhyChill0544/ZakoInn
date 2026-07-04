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

// 调用 proc_order_list 查询订单列表。
async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_order_list(?, ?, ?, ?)', [
    filters.keyword || null,
    filters.status ? normalizeStatus(filters.status) : null,
    filters.startDate || null,
    filters.endDate || null
  ]);

  return procedure.firstResult(procedureResult);
}

// 调用 proc_order_detail 查询订单详情，并组装收入流水和消费明细。
async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_order_detail(?)', [id]);
  var resultSets = procedureResult[0];
  var orderRows = resultSets[0] || [];
  var incomeRows = resultSets[1] || [];
  var consumeRows = resultSets[2] || [];
  var orderDetail = orderRows[0] || null;

  if (!orderDetail) {
    return null;
  }

  orderDetail.incomes = incomeRows;
  orderDetail.consumes = consumeRows;
  return orderDetail;
}

module.exports = {
  normalizeStatus: normalizeStatus,
  list: list,
  findById: findById
};
