var employeeModel = require('../models/employeeModel');
var sessionStore = require('../middleware/sessionStore');
var AppError = require('./errors');

// 登录校验：检查账号密码、员工状态，并生成登录 token。
async function login(username, password) {
  if (!username || !password) {
    throw new AppError(400, '账号和密码不能为空');
  }

  var employee = await employeeModel.findByAccount(username);

  if (!employee || employee.emp_pwd !== password) {
    throw new AppError(401, '账号或密码错误');
  }

  if (employee.emp_status !== '在职') {
    throw new AppError(403, '该员工账号已停用');
  }

  var loginUser = {
    id: employee.emp_id,
    username: employee.emp_account,
    name: employee.emp_name,
    role: employee.emp_post,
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
