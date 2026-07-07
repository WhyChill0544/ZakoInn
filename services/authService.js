var bcrypt = require('bcryptjs');
var employeeModel = require('../models/employeeModel');
var sessionStore = require('../middleware/sessionStore');
var AppError = require('./errors');

function isBcryptHash(value) {
  return typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);
}

async function verifyPassword(inputPassword, storedPassword) {
  if (!storedPassword) {
    return false;
  }

  if (isBcryptHash(storedPassword)) {
    return bcrypt.compare(inputPassword, storedPassword);
  }

  return inputPassword === storedPassword;
}

function normalizeRole(role) {
  return role === '店长' ? 'admin' : role;
}

async function login(username, password) {
  if (!username || !password) {
    throw new AppError(400, '账号和密码不能为空');
  }

  var employee = await employeeModel.findByAccount(username);
  var passwordMatched = employee ? await verifyPassword(password, employee.emp_pwd) : false;

  if (!employee || !passwordMatched) {
    throw new AppError(401, '账号或密码错误');
  }

  if (employee.emp_status !== '在职') {
    throw new AppError(403, '该员工账号已停用');
  }

  var loginUser = {
    id: employee.emp_id,
    username: employee.emp_account,
    name: employee.emp_name,
    role: normalizeRole(employee.emp_post),
    phone: employee.emp_phone
  };

  return {
    token: sessionStore.createSession(loginUser),
    user: loginUser
  };
}

module.exports = {
  login: login
};
