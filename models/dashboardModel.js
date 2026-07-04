var procedure = require('./procedure');

// 调用 proc_dashboard_overview 获取首页概览，并计算入住率。
async function overview(date) {
  var statisticsDate = date || new Date().toISOString().slice(0, 10);
  var procedureResult = await procedure.call('CALL proc_dashboard_overview(?)', [statisticsDate]);
  var dashboardData = procedure.firstRow(procedureResult);
  var availableRooms = dashboardData ? dashboardData.availableRooms : 0;
  var totalRooms = dashboardData ? dashboardData.totalRooms : 0;

  if (!dashboardData) {
    return null;
  }

  dashboardData.occupancyRate = totalRooms ? Number(((totalRooms - availableRooms) / totalRooms).toFixed(4)) : 0;
  return dashboardData;
}

// 调用 proc_dashboard_room_status 获取房态统计。
async function roomStatus() {
  var procedureResult = await procedure.call('CALL proc_dashboard_room_status()');
  return procedure.firstResult(procedureResult);
}

// 调用 proc_dashboard_revenue 获取收入趋势。
async function revenue(startDate, endDate) {
  var procedureResult = await procedure.call('CALL proc_dashboard_revenue(?, ?)', [
    startDate || null,
    endDate || null
  ]);

  return procedure.firstResult(procedureResult);
}

module.exports = {
  overview: overview,
  roomStatus: roomStatus,
  revenue: revenue
};
