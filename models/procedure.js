var db = require('./db');

function firstResult(callResult) {
  return callResult[0][0] || [];
}

function firstRow(callResult) {
  return firstResult(callResult)[0] || null;
}

async function call(sql, params) {
  return db.query(sql, params || []);
}

module.exports = {
  call: call,
  firstResult: firstResult,
  firstRow: firstRow
};
