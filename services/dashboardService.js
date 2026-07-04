var dashboardModel = require('../models/dashboardModel');

// 获取首页概览数据，dateInput 可以是日期字符串，也可以是包含 date 的查询对象。
async function overview(dateInput) {
  var statisticsDate = dateInput && dateInput.date ? dateInput.date : dateInput;
  return dashboardModel.overview(statisticsDate);
}

// 获取各类房态的数量统计。
async function roomStatus() {
  return dashboardModel.roomStatus();
}

// 获取收入趋势，支持直接传开始/结束日期，也兼容查询对象。
async function revenue(startDateInput, endDate) {
  var startDate = startDateInput && startDateInput.startDate ? startDateInput.startDate : startDateInput;
  var revenueEndDate = startDateInput && startDateInput.endDate ? startDateInput.endDate : endDate;
  return dashboardModel.revenue(startDate, revenueEndDate);
}

module.exports = {
  overview: overview,
  roomStatus: roomStatus,
  revenue: revenue
};
