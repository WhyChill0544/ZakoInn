var maintenanceReqService = require('../services/maintenance_reqService');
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
  handle(next, res, maintenanceReqService.listRepairs(req.query));
}

function detail(req, res, next) {
  handle(next, res, maintenanceReqService.getRepair(req.params.id));
}

function create(req, res, next) {
  handle(next, res, maintenanceReqService.createRepair(req.body, req.user, req.ip), true);
}

function handleRepair(req, res, next) {
  handle(next, res, maintenanceReqService.handleRepair(req.params.id, req.body, req.user, req.ip));
}

function updateRemark(req, res, next) {
  handle(next, res, maintenanceReqService.updateRepairRemark(req.params.id, req.body || {}, req.user, req.ip));
}

module.exports = {
  list: list,
  detail: detail,
  create: create,
  handleRepair: handleRepair,
  updateRemark: updateRemark
};
