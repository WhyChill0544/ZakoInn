var blockedKeys = {
  __proto__: true,
  constructor: true,
  prototype: true
};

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

function sanitizeValue(value) {
  if (typeof value === 'string') {
    return escapeHtml(value.trim());
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value && typeof value === 'object') {
    return Object.keys(value).reduce(function (result, key) {
      if (!blockedKeys[key]) {
        result[key] = sanitizeValue(value[key]);
      }

      return result;
    }, {});
  }

  return value;
}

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
