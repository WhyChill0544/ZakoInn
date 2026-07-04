var blockedKeys = {
  __proto__: true,
  constructor: true,
  prototype: true
};

// 转义 HTML 特殊字符，降低简单 XSS 输入风险。
function escapeHtml(value) {
  return value.replace(/[&<>"'`]/g, function (char) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      '`': '&#x60;'
    }[char];
  });
}

// 递归清理字符串、数组和对象中的输入值。
function sanitizeValue(value) {
  if (typeof value === 'string') {
    return escapeHtml(value.trim());
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.keys(value).reduce(function (cleanedObject, key) {
      if (!blockedKeys[key]) {
        cleanedObject[key] = sanitizeValue(value[key]);
      }

      return cleanedObject;
    }, {});
  }

  return value;
}

// 清理请求体、查询参数和路径参数。
function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }

  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }

  next();
}

module.exports = sanitizeInput;
