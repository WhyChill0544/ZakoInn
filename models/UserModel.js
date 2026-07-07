var procedure = require('./procedure');

function hasValue(data, fieldName) {
  return Object.prototype.hasOwnProperty.call(data, fieldName) && data[fieldName] !== undefined;
}

function hasFlag(data, fieldName) {
  return hasValue(data, fieldName) ? 1 : 0;
}

async function list(filters) {
  var procedureResult = await procedure.call('CALL proc_user_list(?, ?, ?)', [
    filters.keyword || null,
    filters.emp_post || null,
    filters.emp_status || null
  ]);

  return procedure.firstResult(procedureResult);
}

async function findById(id) {
  var procedureResult = await procedure.call('CALL proc_user_find_by_id(?)', [id]);
  return procedure.firstRow(procedureResult);
}

async function create(userData) {
  var procedureResult = await procedure.call('CALL proc_user_create(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
    userData.emp_name,
    userData.emp_age || null,
    userData.emp_sex || null,
    userData.emp_post,
    userData.emp_salary || 0,
    userData.emp_address || null,
    userData.emp_phone || null,
    userData.emp_account,
    userData.emp_pwd,
    userData.emp_status || '在职',
    userData.entry_time || null,
    userData.leave_time || null
  ]);

  return procedure.firstRow(procedureResult);
}

async function update(id, userData) {
  var procedureResult = await procedure.call(
    'CALL proc_user_update(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      id,
      hasFlag(userData, 'emp_name'),
      userData.emp_name,
      hasFlag(userData, 'emp_age'),
      userData.emp_age,
      hasFlag(userData, 'emp_sex'),
      userData.emp_sex,
      hasFlag(userData, 'emp_post'),
      userData.emp_post,
      hasFlag(userData, 'emp_salary'),
      userData.emp_salary,
      hasFlag(userData, 'emp_address'),
      userData.emp_address,
      hasFlag(userData, 'emp_phone'),
      userData.emp_phone,
      hasFlag(userData, 'emp_account'),
      userData.emp_account,
      hasFlag(userData, 'emp_pwd'),
      userData.emp_pwd,
      hasFlag(userData, 'emp_status'),
      userData.emp_status,
      hasFlag(userData, 'entry_time'),
      userData.entry_time,
      hasFlag(userData, 'leave_time'),
      userData.leave_time
    ]
  );

  return procedure.firstRow(procedureResult);
}

async function remove(id) {
  var procedureResult = await procedure.call('CALL proc_user_delete(?)', [id]);
  var deleteResult = procedure.firstRow(procedureResult);
  return deleteResult ? deleteResult.affectedRows : 0;
}

module.exports = {
  list: list,
  findById: findById,
  create: create,
  update: update,
  remove: remove
};
