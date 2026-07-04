var complaintService = require('../services/complaintService');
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
  handle(next, res, complaintService.listComplaints(req.query));
}

function detail(req, res, next) {
  handle(next, res, complaintService.getComplaint(req.params.id));
}

function create(req, res, next) {
  handle(next, res, complaintService.createComplaint(req.body, req.user), true);
}

function handleComplaint(req, res, next) {
  handle(next, res, complaintService.handleComplaint(req.params.id, req.body, req.user));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  handleComplaint: handleComplaint
};
