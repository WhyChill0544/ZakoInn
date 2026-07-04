function notImplemented(req, res) {
  res.status(501).json({
    code: 501,
    message: '接口需求已定义，具体实现待补充'
  });
}

module.exports = notImplemented;
