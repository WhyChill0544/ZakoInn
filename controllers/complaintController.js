var complaintService = require('../services/complaintService');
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

// GET /complaints：查询投诉列表。
function list(req, res, next) {
  handle(next, res, complaintService.listComplaints(req.query));
}

// GET /complaints/:id：查询投诉详情。
function detail(req, res, next) {
  handle(next, res, complaintService.getComplaint(req.params.id));
}

// POST /complaints：新增投诉。
function create(req, res, next) {
  handle(next, res, complaintService.createComplaint(req.body, req.user, req.ip), true);
}

// POST /complaints/:id/handle：处理投诉。
function handleComplaint(req, res, next) {
  handle(next, res, complaintService.handleComplaint(req.params.id, req.body, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  handleComplaint: handleComplaint
};
