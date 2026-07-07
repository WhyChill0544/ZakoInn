var complaintModel = require('../models/complaintModel');
var customerModel = require('../models/customerModel');
var auditService = require('./auditService');
var AppError = require('./errors');

// 查询投诉列表。
async function listComplaints(query) {
  return complaintModel.list(query);
}

// 根据投诉编号查询投诉，不存在时抛出业务错误。
async function getComplaint(id) {
  var complaint = await complaintModel.findById(id);
  if (!complaint) {
    throw new AppError(404, '投诉不存在');
  }
  return complaint;
}

// 新增投诉；如果传了客户编号，会补充客户姓名。
async function createComplaint(body, user, ip) {
  var customerId = body.cust_id || body.customerId;
  var customer = customerId ? await customerModel.findById(customerId) : null;
  var complaintData = {
    cust_id: customerId || null,
    cust_name: body.cust_name || body.customerName || (customer && customer.cust_name),
    comp_desc: body.comp_desc || body.content || body.title,
    emp_id: body.emp_id || (user && user.id),
    res_desc: body.res_desc || null
  };

  if (!complaintData.comp_desc) {
    throw new AppError(400, '投诉内容不能为空');
  }

  var complaint = await complaintModel.create(complaintData);
  await auditService.record(user, ip, '其他', '新增客户投诉：' + (complaintData.cust_name || '未关联客户'));
  return complaint;
}

// 处理投诉并记录处理结果。
async function handleComplaint(id, body, user, ip) {
  await getComplaint(id);
  var complaint = await complaintModel.handle(id, {
    emp_id: body.emp_id || (user && user.id),
    res_desc: body.res_desc || body.handleResult
  });
  await auditService.record(user, ip, '其他', '处理客户投诉：投诉 ' + id);
  return complaint;
}

module.exports = {
  listComplaints: listComplaints,
  getComplaint: getComplaint,
  createComplaint: createComplaint,
  handleComplaint: handleComplaint
};
