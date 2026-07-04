var authService = require('../services/authService');
var response = require('./response');

// POST /auth/login：登录并返回 token。
async function login(req, res, next) {
  try {
    var loginResult = await authService.login(req.body.username, req.body.password);
    return response.ok(res, loginResult);
  } catch (err) {
    if (err.status) {
      return response.fail(res, err.status, err.message);
    }
    return response.handleError(next, err);
  }
}

module.exports = {
  login: login
};
