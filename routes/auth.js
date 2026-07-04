var express = require('express');
var router = express.Router();
var controller = express.controller("../controller/authController");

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

router.post('/login', authController.login);

module.exports = router;
