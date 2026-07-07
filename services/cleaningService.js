var cleaningModel = require('../models/cleaningModel');
var AppError = require('./errors');

function firstValue() {
  for (var i = 0; i < arguments.length; i += 1) {
    if (arguments[i] !== undefined && arguments[i] !== null && arguments[i] !== '') {
      return arguments[i];
    }
  }
  return null;
}

async function listCleaning(query) {
  return cleaningModel.list({
    keyword: firstValue(query.keyword, query.q),
    room_no: firstValue(query.room_no, query.roomNo),
    clean_status: firstValue(query.clean_status, query.status)
  });
}

async function getCleaning(id) {
  var record = await cleaningModel.findById(id);
  if (!record) {
    throw new AppError(404, '清洁记录不存在');
  }
  return record;
}

async function resolveCleaning(id, body, user) {
  await getCleaning(id);
  return cleaningModel.resolve(id, {
    emp_id: firstValue(body.emp_id, body.empId, user && user.id),
    remark: firstValue(body.remark, body.resultDesc, body.handleResult)
  });
}

async function updateCleaningRemark(id, body) {
  await getCleaning(id);
  return cleaningModel.updateRemark(id, firstValue(body.remark, body.note, body.content, ''));
}

module.exports = {
  listCleaning: listCleaning,
  getCleaning: getCleaning,
  resolveCleaning: resolveCleaning,
  updateCleaningRemark: updateCleaningRemark
};
