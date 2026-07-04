var procedure = require('./procedure');

async function findByAccount(account) {
  var result = await procedure.call('CALL proc_employee_find_by_account(?)', [account]);
  return procedure.firstRow(result);
}

module.exports = {
  findByAccount: findByAccount
};
