var dashboardModel = require('../models/dashboardModel');

async function overview(queryOrDate) {
  var date = queryOrDate && queryOrDate.date ? queryOrDate.date : queryOrDate;
  return dashboardModel.overview(date);
}

async function roomStatus() {
  return dashboardModel.roomStatus();
}

async function revenue(queryOrStartDate, endDate) {
  var startDate = queryOrStartDate && queryOrStartDate.startDate ? queryOrStartDate.startDate : queryOrStartDate;
  var finalEndDate = queryOrStartDate && queryOrStartDate.endDate ? queryOrStartDate.endDate : endDate;
  return dashboardModel.revenue(startDate, finalEndDate);
}

module.exports = {
  overview: overview,
  roomStatus: roomStatus,
  revenue: revenue
};
