var sessionStore = require('./sessionStore');

// 从 Authorization 请求头中取出 Bearer token。
function getBearerToken(req) {
  var authorization = req.get('authorization') || '';
  var parts = authorization.split(' ');

  if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
    return parts[1];
  }

  return null;
}

// 校验登录 token，校验通过后把当前用户挂到 req.user。
function authenticateSession(req, res, next) {
  var token = getBearerToken(req);

  if (!token) {
    return res.status(401).json({
      code: 401,
      message: '缺少登录令牌'
    });
  }

  var session = sessionStore.getSession(token);

  if (!session) {
    return res.status(401).json({
      code: 401,
      message: '登录状态无效或已过期'
    });
  }

  req.session = session;
  req.user = session.user;
  next();
}

module.exports = authenticateSession;
