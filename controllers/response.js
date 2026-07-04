// 成功响应，统一返回 { code, data }。
function ok(res, data) {
  return res.json({
    code: 200,
    data: data
  });
}

// 新增成功响应，HTTP 状态码使用 201。
function created(res, data, message) {
  return res.status(201).json({
    code: 201,
    message: message || 'created',
    data: data
  });
}

// 业务失败响应，例如参数错误、未登录、数据不存在。
function fail(res, status, message) {
  return res.status(status).json({
    code: status,
    message: message
  });
}

// 交给 Express 全局错误处理中间件。
function handleError(next, err) {
  next(err);
}

module.exports = {
  ok: ok,
  created: created,
  fail: fail,
  handleError: handleError
};
