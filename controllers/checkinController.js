var checkinService = require('../services/checkinService');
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

// POST /checkins：办理入住。
function create(req, res, next) {
  handle(next, res, checkinService.createCheckIn(req.body, req.user, req.ip), true);
}

// GET /checkins：查询入住记录列表。
function list(req, res, next) {
  handle(next, res, checkinService.listCheckIns(req.query));
}

// GET /checkins/:id：查询入住详情。
function detail(req, res, next) {
  handle(next, res, checkinService.getCheckIn(req.params.id));
}

// POST /checkins/:id/checkout：办理退房。
function checkout(req, res, next) {
  handle(next, res, checkinService.checkout(req.params.id, req.body || {}, req.user, req.ip));
}

module.exports = {
  create: create,
  list: list,
  detail: detail,
  checkout: checkout
};
