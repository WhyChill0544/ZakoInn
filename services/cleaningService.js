var cleaningModel = require('../models/cleaningModel');
var auditService = require('./auditService');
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

async function createCleaning(body, user, ip) {
  var cleaningData = {
    room_no: firstValue(body.room_no, body.roomNo),
    emp_id: firstValue(body.emp_id, body.empId, user && user.id),
    clean_status: firstValue(body.clean_status, body.status, '待二次清理'),
    remark: firstValue(body.remark, body.note, body.content)
  };

  if (!cleaningData.room_no) {
    throw new AppError(400, '房间号不能为空');
  }

  var cleaning = await cleaningModel.create(cleaningData);
  await auditService.record(user, ip, '其他', '登记清洁任务：房间 ' + cleaningData.room_no);
  return cleaning;
}

async function resolveCleaning(id, body, user, ip) {
  await getCleaning(id);
  var cleaning = await cleaningModel.resolve(id, {
    emp_id: firstValue(body.emp_id, body.empId, user && user.id),
    remark: firstValue(body.remark, body.resultDesc, body.handleResult)
  });
  await auditService.record(user, ip, '其他', '解决清洁任务：清洁记录 ' + id);
  return cleaning;
}

async function updateCleaningRemark(id, body, user, ip) {
  await getCleaning(id);
  var cleaning = await cleaningModel.updateRemark(id, firstValue(body.remark, body.note, body.content, ''));
  await auditService.record(user, ip, '其他', '修改清洁备注：清洁记录 ' + id);
  return cleaning;
}

module.exports = {
  listCleaning: listCleaning,
  getCleaning: getCleaning,
  createCleaning: createCleaning,
  resolveCleaning: resolveCleaning,
  updateCleaningRemark: updateCleaningRemark
};
