var procedure = require('./procedure');

async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_log_list(?, ?, ?)', [
    filters.keyword || null,
    filters.operate_type || null,
    filters.emp_id || null
  ]);

  return procedure.firstResult(procedureResult);
}

async function create(logData) {
  var procedureResult = await procedure.call('CALL proc_log_create(?, ?, ?, ?)', [
    logData.emp_id || null,
    logData.operate_type,
    logData.operate_content,
    logData.ip_addr || null
  ]);

  return procedure.firstRow(procedureResult);
}

module.exports = {
  list: list,
  create: create
};
