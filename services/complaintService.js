var complaintModel = require('../models/complaintModel');
var customerModel = require('../models/customerModel');
var AppError = require('./errors');

async function listComplaints(query) {
  return complaintModel.list(query);
}

async function getComplaint(id) {
  var complaint = await complaintModel.findById(id);
  if (!complaint) {
    throw new AppError(404, '投诉不存在');
  }
  return complaint;
}

async function createComplaint(body, user) {
  var custId = body.cust_id || body.customerId;
  var customer = custId ? await customerModel.findById(custId) : null;
  var data = {
    cust_id: custId || null,
    cust_name: body.cust_name || body.customerName || (customer && customer.cust_name),
    comp_desc: body.comp_desc || body.content || body.title,
    emp_id: body.emp_id || (user && user.id),
    res_desc: body.res_desc || null
  };

  if (!data.comp_desc) {
    throw new AppError(400, '投诉内容不能为空');
  }

  return complaintModel.create(data);
}

async function handleComplaint(id, body, user) {
  await getComplaint(id);
  return complaintModel.handle(id, {
    emp_id: body.emp_id || (user && user.id),
    res_desc: body.res_desc || body.handleResult
  });
}

module.exports = {
  listComplaints: listComplaints,
  getComplaint: getComplaint,
  createComplaint: createComplaint,
  handleComplaint: handleComplaint
};
