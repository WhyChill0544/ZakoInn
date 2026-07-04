var express = require('express');
var router = express.Router();
var complaintController = require('../controllers/complaintController');

/**
 * @swagger
 * tags:
 *   - name: 客户投诉处理
 *     description: 客户投诉登记、查询、处理和关闭
 */

/**
 * @swagger
 * /complaints:
 *   get:
 *     summary: 查询客户投诉列表
 *     tags: [客户投诉处理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, resolved, closed]
 *         description: 投诉状态
 *       - in: query
 *         name: customerId
 *         schema:
 *           type: integer
 *         description: 客户 ID
 *     responses:
 *       200:
 *         description: 投诉列表
 */
router.get('/', complaintController.list);

/**
 * @swagger
 * /complaints:
 *   post:
 *     summary: 新增客户投诉
 *     tags: [客户投诉处理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, title, content]
 *             properties:
 *               customerId:
 *                 type: integer
 *                 description: 客户 ID
 *               checkinId:
 *                 type: integer
 *                 description: 关联入住记录 ID，可为空
 *               title:
 *                 type: string
 *                 description: 投诉标题
 *               content:
 *                 type: string
 *                 description: 投诉内容
 *               level:
 *                 type: string
 *                 enum: [normal, urgent]
 *                 description: 投诉等级
 *     responses:
 *       201:
 *         description: 投诉登记成功
 */
router.post('/', complaintController.create);

/**
 * @swagger
 * /complaints/{id}:
 *   get:
 *     summary: 查询投诉详情
 *     tags: [客户投诉处理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 投诉 ID
 *     responses:
 *       200:
 *         description: 投诉详情
 *       404:
 *         description: 投诉不存在
 */
router.get('/:id', complaintController.detail);

/**
 * @swagger
 * /complaints/{id}/handle:
 *   post:
 *     summary: 处理客户投诉
 *     tags: [客户投诉处理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 投诉 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [handleResult]
 *             properties:
 *               handleResult:
 *                 type: string
 *                 description: 处理结果
 *               status:
 *                 type: string
 *                 enum: [processing, resolved, closed]
 *                 description: 处理后的投诉状态
 *     responses:
 *       200:
 *         description: 处理成功
 *       404:
 *         description: 投诉不存在
 */
router.post('/:id/handle', complaintController.handleComplaint);

module.exports = router;
