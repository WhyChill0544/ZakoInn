var userService = require('../services/userService');
var response = require('./response');

function handle(next, res, promise, created) {
  promise
    .then(function (data) {
      return created ? response.created(res, data, '操作成功') : response.ok(res, data);
    })
    .catch(function (err) {
      if (err.status) {
        return response.fail(res, err.status, err.message);
      }
      return response.handleError(next, err);
    });
}

function list(req, res, next) {
  handle(next, res, userService.listUsers(req.query, req.user));
}

function detail(req, res, next) {
  handle(next, res, userService.getUser(req.params.id, req.user));
}

function create(req, res, next) {
  handle(next, res, userService.createUser(req.body, req.user, req.ip), true);
}

function update(req, res, next) {
  handle(next, res, userService.updateUser(req.params.id, req.body, req.user, req.ip));
}

function remove(req, res, next) {
  handle(next, res, userService.removeUser(req.params.id, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  new: create,
  create: create,
  update: update,
  remove: remove
};
