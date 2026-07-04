var crypto = require('crypto');
var express = require('express');
var router = express.Router();

var demoUser = {
  id: 1,
  username: process.env.AUTH_USERNAME || 'admin',
  password: process.env.AUTH_PASSWORD || '123456',
  name: '系统管理员'
};

/**
 * @swagger
 * tags:
 *   - name: 用户登录
 *     description: 系统后台用户登录接口
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: 用户登录
 *     tags: [用户登录]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username:
 *                 type: string
 *                 description: 登录账号
 *                 example: admin
 *               password:
 *                 type: string
 *                 description: 登录密码
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: 登录成功，返回 token 和用户信息
 *       400:
 *         description: 账号或密码为空
 *       401:
 *         description: 账号或密码错误
 */
router.post('/login', function (req, res) {
  var username = req.body.username;
  var password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({
      code: 400,
      message: '账号和密码不能为空'
    });
  }

  if (username !== demoUser.username || password !== demoUser.password) {
    return res.status(401).json({
      code: 401,
      message: '账号或密码错误'
    });
  }

  return res.json({
    code: 200,
    message: '登录成功',
    data: {
      token: crypto.randomBytes(32).toString('base64url'),
      user: {
        id: demoUser.id,
        username: demoUser.username,
        name: demoUser.name
      }
    }
  });
});

module.exports = router;
