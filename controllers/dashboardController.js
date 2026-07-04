var dashboardService = require('../services/dashboardService');
var response = require('./response');

function handle(next, res, promise) {
  promise
    .then(function (data) {
      return response.ok(res, data);
    })
    .catch(function (err) {
      if (err.status) {
        return response.fail(res, err.status, err.message);
      }
      return response.handleError(next, err);
    });
}

function overview(req, res, next) {
  handle(next, res, dashboardService.overview(req.query.date));
}

function roomStatus(req, res, next) {
  handle(next, res, dashboardService.roomStatus());
}

function revenue(req, res, next) {
  handle(next, res, dashboardService.revenue(req.query.startDate, req.query.endDate));
}

module.exports = {
  overview: overview,
  roomStatus: roomStatus,
  revenue: revenue
};
