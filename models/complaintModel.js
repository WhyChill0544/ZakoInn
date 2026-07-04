var procedure = require('./procedure');

// 调用 proc_complaint_list 查询投诉列表。
async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_complaint_list(?)', [filters.customerId || null]);
  return procedure.firstResult(procedureResult);
}

// 调用 proc_complaint_find_by_id 查询投诉详情。
async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_complaint_find_by_id(?)', [id]);
  return procedure.firstRow(procedureResult);
}

// 调用 proc_complaint_create 新增投诉。
async function create(complaintData) {
  var procedureResult = await procedure.call('CALL proc_complaint_create(?, ?, ?, ?, ?)', [
    complaintData.cust_id || null,
    complaintData.cust_name || null,
    complaintData.comp_desc,
    complaintData.emp_id || null,
    complaintData.res_desc || null
  ]);

  return procedure.firstRow(procedureResult);
}

// 调用 proc_complaint_handle 处理投诉。
async function handle(id, handleData) {
  var procedureResult = await procedure.call('CALL proc_complaint_handle(?, ?, ?)', [
    id,
    handleData.emp_id || null,
    handleData.res_desc
  ]);

  return procedure.firstRow(procedureResult);
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  handle: handle
};
