var procedure = require('./procedure');

async function list(filters) {
  var result = await procedure.call('CALL proc_complaint_list(?)', [filters.customerId || null]);
  return procedure.firstResult(result);
}

async function findById(id) {
  var result = await procedure.call('CALL proc_complaint_find_by_id(?)', [id]);
  return procedure.firstRow(result);
}

async function create(data) {
  var result = await procedure.call('CALL proc_complaint_create(?, ?, ?, ?, ?)', [
    data.cust_id || null,
    data.cust_name || null,
    data.comp_desc,
    data.emp_id || null,
    data.res_desc || null
  ]);

  return procedure.firstRow(result);
}

async function handle(id, data) {
  var result = await procedure.call('CALL proc_complaint_handle(?, ?, ?)', [
    id,
    data.emp_id || null,
    data.res_desc
  ]);

  return procedure.firstRow(result);
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  handle: handle
};
