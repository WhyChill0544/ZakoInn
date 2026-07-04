var roomService = require('../services/roomService');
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
  handle(next, res, roomService.listRooms(req.query));
}

function detail(req, res, next) {
  handle(next, res, roomService.getRoom(req.params.id));
}

function create(req, res, next) {
  handle(next, res, roomService.createRoom(req.body), true);
}

function update(req, res, next) {
  handle(next, res, roomService.updateRoom(req.params.id, req.body));
}

function remove(req, res, next) {
  handle(next, res, roomService.deleteRoom(req.params.id));
}

function updateStatus(req, res, next) {
  handle(next, res, roomService.updateStatus(req.params.id, req.body));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  update: update,
  remove: remove,
  updateStatus: updateStatus
};
