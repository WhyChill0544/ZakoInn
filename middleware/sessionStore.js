var crypto = require('crypto');

var SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 1000 * 60 * 60 * 8);
var sessions = new Map();

// 创建登录会话，返回给前端一个 token。
function createSession(user) {
  var token = crypto.randomBytes(32).toString('base64url');
  var now = Date.now();

  sessions.set(token, {
    token: token,
    user: user,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS
  });

  return token;
}

// 根据 token 获取会话；如果过期则自动删除。
function getSession(token) {
  var session = sessions.get(token);

  if (!session) {
    return null;
  }

  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }

  return session;
}

// 主动移除会话，后续可用于退出登录。
function revokeSession(token) {
  sessions.delete(token);
}

module.exports = {
  createSession: createSession,
  getSession: getSession,
  revokeSession: revokeSession
};
