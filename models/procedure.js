var db = require('./db');

// 取得存储过程返回的第一个结果集，常用于列表查询。
function getFirstResultSet(procedureResult) {
  return procedureResult[0][0] || [];
}

// 取得存储过程返回的第一行数据，常用于详情查询。
function getFirstRow(procedureResult) {
  return getFirstResultSet(procedureResult)[0] || null;
}

// 统一调用 MySQL 存储过程，models 里只需要传 CALL 语句和参数。
async function callProcedure(callSql, parameters) {
  return db.query(callSql, parameters || []);
}

module.exports = {
  call: callProcedure,
  firstResult: getFirstResultSet,
  firstRow: getFirstRow
};
