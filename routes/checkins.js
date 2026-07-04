var express = require('express');
var router = express.Router();
var notImplemented = require('./_placeholder');

/**
 * @swagger
 * tags:
 *   - name: 办理入住
 *     description: 入住记录创建、查询和退房结算
 */

/**
 * @swagger
 * /checkins:
 *   post:
 *     summary: 办理入住
 *     tags: [办理入住]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, roomId, checkInAt, expectedCheckOutAt]
 *             properties:
 *               customerId:
 *                 type: integer
 *                 description: 客户 ID
 *               roomId:
 *                 type: integer
 *                 description: 入住房间 ID
 *               checkInAt:
 *                 type: string
 *                 format: date-time
 *                 description: 入住时间
 *               expectedCheckOutAt:
 *                 type: string
 *                 format: date-time
 *                 description: 预计退房时间
 *               depositAmount:
 *                 type: number
 *                 description: 押金金额
 *               remark:
 *                 type: string
 *                 description: 入住备注
 *     responses:
 *       201:
 *         description: 入住办理成功
 *       409:
 *         description: 房间当前不可入住
 */
router.post('/', notImplemented);

/**
 * @swagger
 * /checkins:
 *   get:
 *     summary: 查询入住记录
 *     tags: [办理入住]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [living, checked_out]
 *         description: 入住状态
 *       - in: query
 *         name: roomNo
 *         schema:
 *           type: string
 *         description: 房间号
 *     responses:
 *       200:
 *         description: 入住记录列表
 */
router.get('/', notImplemented);

/**
 * @swagger
 * /checkins/{id}:
 *   get:
 *     summary: 查询入住详情
 *     tags: [办理入住]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 入住记录 ID
 *     responses:
 *       200:
 *         description: 入住详情
 *       404:
 *         description: 入住记录不存在
 */
router.get('/:id', notImplemented);

/**
 * @swagger
 * /checkins/{id}/checkout:
 *   post:
 *     summary: 退房自动计费结算
 *     tags: [办理入住]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 入住记录 ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               checkoutAt:
 *                 type: string
 *                 format: date-time
 *                 description: 实际退房时间，默认当前时间
 *               discountAmount:
 *                 type: number
 *                 description: 优惠金额
 *               remark:
 *                 type: string
 *                 description: 结算备注
 *     responses:
 *       200:
 *         description: 自动计算房费、额外费用、押金抵扣和应收金额后完成退房
 *       409:
 *         description: 当前入住记录不能退房
 */
router.post('/:id/checkout', notImplemented);

module.exports = router;
