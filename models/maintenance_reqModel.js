var procedure = require('./procedure');

async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_repair_list(?, ?, ?, ?, ?, ?)', [
    filters.keyword || null,
    filters.room_no || null,
    filters.status_code || null,
    filters.category_code || null,
    filters.priority_code || null,
    filters.cust_id || null
  ]);

  return procedure.firstResult(procedureResult);
}

async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_repair_find_by_id(?)', [id]);
  return procedure.firstRow(procedureResult);
}

async function create(repairData) {
  var procedureResult = await procedure.call('CALL proc_repair_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
    repairData.room_no,
    repairData.cust_id || null,
    repairData.reporter_emp_id || null,
    repairData.category_id || null,
    repairData.category_code || null,
    repairData.priority_code || 'normal',
    repairData.fault_title,
    repairData.fault_desc,
    repairData.contact_phone || null,
    repairData.repair_emp_id || null
  ]);

  return procedure.firstRow(procedureResult);
}

async function handle(id, handleData) {
  var procedureResult = await procedure.call('CALL proc_repair_handle(?, ?, ?, ?)', [
    id,
    handleData.status_code,
    handleData.repair_emp_id || null,
    handleData.result_desc || null
  ]);

  return procedure.firstRow(procedureResult);
}

async function updateRemark(id, remark) {
  var procedureResult = await procedure.call('CALL proc_repair_update_remark(?, ?)', [
    id,
    remark || ''
  ]);

  return procedure.firstRow(procedureResult);
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  handle: handle,
  updateRemark: updateRemark
};
