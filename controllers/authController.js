var authService = require('../services/authService');
var response = require('./response');

async function login(req, res, next) {
  try {
    var result = await authService.login(req.body.username, req.body.password);
    return response.ok(res, result);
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
