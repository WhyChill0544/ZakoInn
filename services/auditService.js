var logModel = require('../models/logModel');

var ALLOWED_TYPES = {
  '开单': true,
  '收款': true,
  '改价': true,
  '报修处理': true,
  '员工修改': true,
  '其他': true
};

function normalizeType(type) {
  return ALLOWED_TYPES[type] ? type : '其他';
}

function getUserId(user) {
  return user && (user.id || user.emp_id);
}

function trimContent(content) {
  return String(content || '系统操作').slice(0, 255);
}

async function record(user, ip, type, content) {
  try {
    return await logModel.create({
      emp_id: getUserId(user),
      operate_type: normalizeType(type),
      operate_content: trimContent(content),
      ip_addr: ip || null
    });
  } catch (error) {
    console.error('[audit] failed to write operation log:', error.message);
    return null;
  }
}

module.exports = {
  record: record
};
