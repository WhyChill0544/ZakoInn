var db = require('./db');

async function callCheckIn(data) {
  var result = await db.query(
    'CALL proc_check_in(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      data.cust_name,
      data.cust_sex,
      data.cust_age || null,
      data.cust_phone,
      data.cust_idcard,
      data.room_no,
      data.checkin_time,
      data.checkout_time,
      data.deposit || 0,
      data.emp_id || null
    ]
  );

  return result[0][0][0];
}

async function callCheckOut(orderId, checkoutAt, empId) {
  var result = await db.query('CALL proc_check_out(?, ?, ?)', [orderId, checkoutAt, empId || null]);
  return result[0][0][0];
}

module.exports = {
  callCheckIn: callCheckIn,
  callCheckOut: callCheckOut
};
