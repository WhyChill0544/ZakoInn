var db = require('./db');

// 调用 proc_check_in 办理入住。
async function callCheckIn(checkInData) {
  var procedureResult = await db.query(
    'CALL proc_check_in(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      checkInData.cust_name,
      checkInData.cust_sex,
      checkInData.cust_age || null,
      checkInData.cust_phone,
      checkInData.cust_idcard,
      checkInData.room_no,
      checkInData.checkin_time,
      checkInData.checkout_time,
      checkInData.deposit || 0,
      checkInData.emp_id || null
    ]
  );

  return procedureResult[0][0][0];
}

// 调用 proc_check_out 办理退房。
async function callCheckOut(orderId, checkoutAt, empId) {
  var procedureResult = await db.query('CALL proc_check_out(?, ?, ?)', [orderId, checkoutAt, empId || null]);
  return procedureResult[0][0][0];
}

module.exports = {
  callCheckIn: callCheckIn,
  callCheckOut: callCheckOut
};
