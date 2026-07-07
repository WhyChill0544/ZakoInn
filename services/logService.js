var logModel = require('../models/logModel');
var AppError = require('./errors');

function firstValue() {
  for (var i = 0; i < arguments.length; i += 1) {
    if (arguments[i] !== undefined && arguments[i] !== null && arguments[i] !== '') {
      return arguments[i];
    }
  }
  return null;
}

function isAdminRole(role) {
  return role === 'admin' || role === '店长';
}

function ensureAdmin(currentUser) {
  if (!currentUser || !isAdminRole(currentUser.role)) {
    throw new AppError(403, '只有 admin 可以查看操作日志');
  }
}

async function listLogs(query, currentUser) {
  ensureAdmin(currentUser);

  return logModel.list({
    keyword: firstValue(query.keyword, query.q),
    operate_type: firstValue(query.operate_type, query.type),
    emp_id: firstValue(query.emp_id, query.employeeId)
  });
}

module.exports = {
  listLogs: listLogs
};
