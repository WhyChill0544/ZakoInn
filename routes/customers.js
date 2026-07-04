var express = require('express');
var router = express.Router();
var notImplemented = require('./_placeholder');

/**
 * @swagger
 * tags:
 *   - name: 客户信息管理
 *     description: 客户身份信息、联系方式和历史入住记录
 */

/**
 * @swagger
 * /customers:
 *   get:
 *     summary: 查询客户列表
 *     tags: [客户信息管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按姓名、手机号或证件号搜索
 *     responses:
 *       200:
 *         description: 客户列表
 */
router.get('/', notImplemented);

/**
 * @swagger
 * /customers:
 *   post:
 *     summary: 新增客户信息
 *     tags: [客户信息管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, phone, idType, idNo]
 *             properties:
 *               name:
 *                 type: string
 *                 description: 客户姓名
 *               phone:
 *                 type: string
 *                 description: 手机号
 *               idType:
 *                 type: string
 *                 description: 证件类型
 *               idNo:
 *                 type: string
 *                 description: 证件号码
 *               remark:
 *                 type: string
 *                 description: 客户备注
 *     responses:
 *       201:
 *         description: 新增成功
 */
router.post('/', notImplemented);

/**
 * @swagger
 * /customers/{id}:
 *   get:
 *     summary: 查询客户详情
 *     tags: [客户信息管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 客户 ID
 *     responses:
 *       200:
 *         description: 客户详情
 *       404:
 *         description: 客户不存在
 */
router.get('/:id', notImplemented);

/**
 * @swagger
 * /customers/{id}:
 *   patch:
 *     summary: 修改客户信息
 *     tags: [客户信息管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 客户 ID
 *     responses:
 *       200:
 *         description: 修改成功
 *       404:
 *         description: 客户不存在
 */
router.patch('/:id', notImplemented);

module.exports = router;
