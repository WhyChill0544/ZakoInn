var bcrypt = require('bcryptjs');
var userModel = require('../models/userModel');
var auditService = require('./auditService');
var AppError = require('./errors');

var ROLE_MAP = {
  front_desk: '前台',
  manager: 'admin',
  admin: 'admin',
  cleaner: '保洁',
  maintenance: '维修'
};

var STATUS_MAP = {
  active: '在职',
  disabled: '离职'
};

function firstValue() {
  for (var i = 0; i < arguments.length; i += 1) {
    if (arguments[i] !== undefined && arguments[i] !== null && arguments[i] !== '') {
      return arguments[i];
    }
  }
  return null;
}

function normalizeRole(role) {
  return ROLE_MAP[role] || role || '前台';
}

function normalizeStatus(status) {
  return STATUS_MAP[status] || status || '在职';
}

function hasAnyField(source, fieldNames) {
  return fieldNames.some(function (fieldName) {
    return Object.prototype.hasOwnProperty.call(source, fieldName);
  });
}

function assignIfPresent(target, targetField, source, fieldNames, transform) {
  if (!hasAnyField(source, fieldNames)) {
    return;
  }

  var values = fieldNames.map(function (fieldName) {
    return source[fieldName];
  });
  var value = firstValue.apply(null, values);
  target[targetField] = transform ? transform(value) : value;
}

function isAdminRole(role) {
  return role === 'admin' || role === '店长';
}

function ensureAdmin(currentUser) {
  if (!currentUser || !isAdminRole(currentUser.role)) {
    throw new AppError(403, '只有 admin 可以管理员工账号');
  }
}

function ensureSelfOrManager(id, currentUser) {
  if (!currentUser) {
    throw new AppError(401, '未登录');
  }

  if (isAdminRole(currentUser.role) || String(currentUser.id) === String(id)) {
    return;
  }

  throw new AppError(403, '无权查看该员工账号');
}

async function listUsers(query, currentUser) {
  ensureAdmin(currentUser);
  return userModel.list({
    keyword: firstValue(query.keyword, query.q),
    emp_post: firstValue(query.emp_post, query.role),
    emp_status: firstValue(query.emp_status, query.status)
  });
}

async function getUser(id, currentUser) {
  ensureSelfOrManager(id, currentUser);
  var user = await userModel.findById(id);

  if (!user) {
    throw new AppError(404, '员工账号不存在');
  }

  return user;
}

async function createUser(body, currentUser, ip) {
  ensureAdmin(currentUser);

  var password = firstValue(body.password, body.emp_pwd);
  var userData = {
    emp_name: firstValue(body.emp_name, body.name),
    emp_age: firstValue(body.emp_age, body.age),
    emp_sex: firstValue(body.emp_sex, body.sex),
    emp_post: normalizeRole(firstValue(body.emp_post, body.role)),
    emp_salary: firstValue(body.emp_salary, body.salary, 0),
    emp_address: firstValue(body.emp_address, body.address),
    emp_phone: firstValue(body.emp_phone, body.phone),
    emp_account: firstValue(body.emp_account, body.username, body.account),
    emp_status: normalizeStatus(firstValue(body.emp_status, body.status)),
    entry_time: firstValue(body.entry_time, body.entryTime),
    leave_time: firstValue(body.leave_time, body.leaveTime)
  };

  if (!userData.emp_name) {
    throw new AppError(400, '员工姓名不能为空');
  }
  if (!userData.emp_account) {
    throw new AppError(400, '登录账号不能为空');
  }
  if (!password) {
    throw new AppError(400, '登录密码不能为空');
  }

  userData.emp_pwd = await bcrypt.hash(password, 10);
  var user = await userModel.create(userData);
  await auditService.record(currentUser, ip, '员工修改', '新增员工账号：' + userData.emp_account);
  return user;
}

async function updateUser(id, body, currentUser, ip) {
  ensureAdmin(currentUser);
  await getUser(id, currentUser);

  var userData = {};

  assignIfPresent(userData, 'emp_name', body, ['emp_name', 'name']);
  assignIfPresent(userData, 'emp_age', body, ['emp_age', 'age']);
  assignIfPresent(userData, 'emp_sex', body, ['emp_sex', 'sex']);
  assignIfPresent(userData, 'emp_post', body, ['emp_post', 'role'], normalizeRole);
  assignIfPresent(userData, 'emp_salary', body, ['emp_salary', 'salary']);
  assignIfPresent(userData, 'emp_address', body, ['emp_address', 'address']);
  assignIfPresent(userData, 'emp_phone', body, ['emp_phone', 'phone']);
  assignIfPresent(userData, 'emp_account', body, ['emp_account', 'username', 'account']);
  assignIfPresent(userData, 'emp_status', body, ['emp_status', 'status'], normalizeStatus);
  assignIfPresent(userData, 'entry_time', body, ['entry_time', 'entryTime']);
  assignIfPresent(userData, 'leave_time', body, ['leave_time', 'leaveTime']);

  var password = firstValue(body.password, body.emp_pwd);
  if (password) {
    userData.emp_pwd = await bcrypt.hash(password, 10);
  }

  var user = await userModel.update(id, userData);
  await auditService.record(currentUser, ip, '员工修改', '修改员工账号：员工 ' + id);
  return user;
}

async function removeUser(id, currentUser, ip) {
  ensureAdmin(currentUser);

  if (String(currentUser.id) === String(id)) {
    throw new AppError(400, '不能删除当前登录账号');
  }

  var affectedRows = await userModel.remove(id);
  if (!affectedRows) {
    throw new AppError(404, '员工账号不存在');
  }

  await auditService.record(currentUser, ip, '员工修改', '删除员工账号：员工 ' + id);
  return { affectedRows: affectedRows };
}

module.exports = {
  listUsers: listUsers,
  getUser: getUser,
  createUser: createUser,
  updateUser: updateUser,
  removeUser: removeUser
};
