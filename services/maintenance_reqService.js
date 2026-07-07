var maintenanceReqModel = require('../models/maintenance_reqModel');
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

async function listRepairs(query) {
  return maintenanceReqModel.list({
    keyword: firstValue(query.keyword, query.q),
    room_no: firstValue(query.room_no, query.roomNo),
    status_code: firstValue(query.status_code, query.status),
    category_code: firstValue(query.category_code, query.categoryCode, query.category),
    priority_code: firstValue(query.priority_code, query.priority),
    cust_id: firstValue(query.cust_id, query.customerId)
  });
}

async function getRepair(id) {
  var repair = await maintenanceReqModel.findById(id);
  if (!repair) {
    throw new AppError(404, '报修单不存在');
  }
  return repair;
}

async function createRepair(body, user, ip) {
  var repairData = {
    room_no: firstValue(body.room_no, body.roomNo),
    cust_id: firstValue(body.cust_id, body.customerId),
    reporter_emp_id: firstValue(body.reporter_emp_id, body.reporterEmpId, user && user.id),
    category_id: firstValue(body.category_id, body.categoryId),
    category_code: firstValue(body.category_code, body.categoryCode, body.category),
    priority_code: firstValue(body.priority_code, body.priority, 'normal'),
    fault_title: firstValue(body.fault_title, body.faultTitle, body.title),
    fault_desc: firstValue(body.fault_desc, body.faultDesc, body.description, body.content),
    contact_phone: firstValue(body.contact_phone, body.contactPhone),
    repair_emp_id: firstValue(body.repair_emp_id, body.repairEmpId)
  };

  if (!repairData.room_no) {
    throw new AppError(400, '房间号不能为空');
  }
  if (!repairData.category_id && !repairData.category_code) {
    throw new AppError(400, '故障分类不能为空');
  }
  if (!repairData.fault_title) {
    throw new AppError(400, '故障标题不能为空');
  }
  if (!repairData.fault_desc) {
    throw new AppError(400, '故障描述不能为空');
  }

  var repair = await maintenanceReqModel.create(repairData);
  await auditService.record(user, ip, '报修处理', '登记报修：房间 ' + repairData.room_no + '，' + repairData.fault_title);
  return repair;
}

async function handleRepair(id, body, user, ip) {
  await getRepair(id);

  var handleData = {
    status_code: firstValue(body.status_code, body.status),
    repair_emp_id: firstValue(body.repair_emp_id, body.repairEmpId, user && user.id),
    result_desc: firstValue(body.result_desc, body.resultDesc, body.handleResult)
  };

  if (!handleData.status_code) {
    throw new AppError(400, '报修状态不能为空');
  }

  var repair = await maintenanceReqModel.handle(id, handleData);
  await auditService.record(user, ip, '报修处理', '处理报修：报修单 ' + id + ' -> ' + handleData.status_code);
  return repair;
}

async function updateRepairRemark(id, body, user, ip) {
  await getRepair(id);
  var repair = await maintenanceReqModel.updateRemark(id, firstValue(body.remark, body.faultDesc, body.content, ''));
  await auditService.record(user, ip, '报修处理', '修改报修备注：报修单 ' + id);
  return repair;
}

module.exports = {
  listRepairs: listRepairs,
  getRepair: getRepair,
  createRepair: createRepair,
  handleRepair: handleRepair,
  updateRepairRemark: updateRepairRemark
};
