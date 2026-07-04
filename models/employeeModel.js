var procedure = require('./procedure');

// 调用 proc_employee_find_by_account，根据登录账号查询员工。
async function findByAccount(account) {
  var procedureResult = await procedure.call('CALL proc_employee_find_by_account(?)', [account]);
  return procedure.firstRow(procedureResult);
}

module.exports = {
  findByAccount: findByAccount
};
