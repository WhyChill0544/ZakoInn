var procedure = require('./procedure');

var STATUS_MAP = {
  living: '已入住',
  checked_out: '已退房',
  cancelled: '取消',
  pending: '待入住'
};

function normalizeStatus(status) {
  return STATUS_MAP[status] || status;
}

async function list(filters) {
  var result = await procedure.call('CALL proc_order_list(?, ?, ?, ?)', [
    filters.keyword || null,
    filters.status ? normalizeStatus(filters.status) : null,
    filters.startDate || null,
    filters.endDate || null
  ]);

  return procedure.firstResult(result);
}

async function findById(id) {
  var result = await procedure.call('CALL proc_order_detail(?)', [id]);
  var resultSets = result[0];
  var orderRows = resultSets[0] || [];
  var incomeRows = resultSets[1] || [];
  var consumeRows = resultSets[2] || [];
  var order = orderRows[0] || null;

  if (!order) {
    return null;
  }

  order.incomes = incomeRows;
  order.consumes = consumeRows;
  return order;
}

module.exports = {
  normalizeStatus: normalizeStatus,
  list: list,
  findById: findById
};
