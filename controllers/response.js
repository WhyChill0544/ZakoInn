function ok(res, data) {
  return res.json({
    code: 200,
    data: data
  });
}

function created(res, data, message) {
  return res.status(201).json({
    code: 201,
    message: message || 'created',
    data: data
  });
}

function fail(res, status, message) {
  return res.status(status).json({
    code: status,
    message: message
  });
}

function handleError(next, err) {
  next(err);
}

module.exports = {
  ok: ok,
  created: created,
  fail: fail,
  handleError: handleError
};
