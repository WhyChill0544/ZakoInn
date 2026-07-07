var roomService = require('../services/roomService');
var response = require('./response');

// 统一处理 controller 中的 Promise，避免每个接口重复写 try/catch。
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

// GET /rooms：查询房间列表。
function list(req, res, next) {
  handle(next, res, roomService.listRooms(req.query));
}

// GET /rooms/:id：查询房间详情。
function detail(req, res, next) {
  handle(next, res, roomService.getRoom(req.params.id));
}

// POST /rooms：新增房间。
function create(req, res, next) {
  handle(next, res, roomService.createRoom(req.body, req.user, req.ip), true);
}

// PATCH /rooms/:id：修改房间基础信息。
function update(req, res, next) {
  handle(next, res, roomService.updateRoom(req.params.id, req.body, req.user, req.ip));
}

// DELETE /rooms/:id：删除房间。
function remove(req, res, next) {
  handle(next, res, roomService.deleteRoom(req.params.id, req.user, req.ip));
}

// PATCH /rooms/:id/status：修改房态或备注。
function updateStatus(req, res, next) {
  handle(next, res, roomService.updateStatus(req.params.id, req.body, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  update: update,
  remove: remove,
  updateStatus: updateStatus
};
