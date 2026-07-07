var procedure = require('./procedure');

async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_clean_list(?, ?, ?)', [
    filters.keyword || null,
    filters.room_no || null,
    filters.clean_status || null
  ]);

  return procedure.firstResult(procedureResult);
}

async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_clean_find_by_id(?)', [id]);
  return procedure.firstRow(procedureResult);
}

async function create(data) {
  var procedureResult = await procedure.call('CALL proc_clean_create(?, ?, ?, ?)', [
    data.room_no,
    data.emp_id || null,
    data.clean_status || '待二次清理',
    data.remark || null
  ]);

  return procedure.firstRow(procedureResult);
}

async function resolve(id, data) {
  var procedureResult = await procedure.call('CALL proc_clean_resolve(?, ?, ?)', [
    id,
    data.emp_id || null,
    data.remark || null
  ]);

  return procedure.firstRow(procedureResult);
}

async function updateRemark(id, remark) {
  var procedureResult = await procedure.call('CALL proc_clean_update_remark(?, ?)', [
    id,
    remark || null
  ]);

  return procedure.firstRow(procedureResult);
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  resolve: resolve,
  updateRemark: updateRemark
};
