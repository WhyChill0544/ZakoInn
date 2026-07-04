var procedure = require('./procedure');

async function overview(date) {
  var statDate = date || new Date().toISOString().slice(0, 10);
  var result = await procedure.call('CALL proc_dashboard_overview(?)', [statDate]);
  var data = procedure.firstRow(result);
  var available = data ? data.availableRooms : 0;
  var total = data ? data.totalRooms : 0;

  if (!data) {
    return null;
  }

  data.occupancyRate = total ? Number(((total - available) / total).toFixed(4)) : 0;
  return data;
}

async function roomStatus() {
  var result = await procedure.call('CALL proc_dashboard_room_status()');
  return procedure.firstResult(result);
}

async function revenue(startDate, endDate) {
  var result = await procedure.call('CALL proc_dashboard_revenue(?, ?)', [
    startDate || null,
    endDate || null
  ]);

  return procedure.firstResult(result);
}

module.exports = {
  overview: overview,
  roomStatus: roomStatus,
  revenue: revenue
};
