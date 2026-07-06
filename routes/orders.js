var express = require('express');
var router = express.Router();
var orderController = require('../controllers/orderController');

/**
 * @swagger
 * tags:
 *   - name: 订单查询
 *     description: 查询入住订单、费用明细和结算状态
 */

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: 查询订单列表
 *     tags: [订单查询]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按订单号、客户姓名、手机号或房间号搜索
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [living, checked_out, unpaid, paid, cancelled]
 *         description: 订单状态
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 订单列表
 */
router.get('/', orderController.list);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: 查询订单详情
 *     tags: [订单查询]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 订单 ID
 *     responses:
 *       200:
 *         description: 订单详情，包含客户、房间、入住记录、费用明细和结算信息
 *       404:
 *         description: 订单不存在
 */
router.get('/:id', orderController.detail);

/**
 * @swagger
 * /orders/{id}:
 *   patch:
 *     summary: 修改订单基础信息
 *     tags: [订单查询]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roomNo:
 *                 type: string
 *               expectedCheckoutTime:
 *                 type: string
 *                 format: date-time
 *               orderPrice:
 *                 type: number
 *               deposit:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [pending, living, checked_out, cancelled]
 *     responses:
 *       200:
 *         description: 修改后的订单详情
 */
router.patch('/:id', orderController.update);

/**
 * @swagger
 * /orders/{id}/cancel:
 *   post:
 *     summary: 取消错误订单
 *     tags: [订单查询]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 取消后的订单详情
 */
router.post('/:id/cancel', orderController.cancel);

module.exports = router;
