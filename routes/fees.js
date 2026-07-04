var express = require('express');
var router = express.Router();
var notImplemented = require('./_placeholder');

/**
 * @swagger
 * tags:
 *   - name: 入住费用管理
 *     description: 入住期间新增消费、赔偿、服务费等额外费用
 */

/**
 * @swagger
 * /fees:
 *   get:
 *     summary: 查询入住期间费用列表
 *     tags: [入住费用管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: checkinId
 *         schema:
 *           type: integer
 *         description: 入住记录 ID
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [goods, service, damage, other]
 *         description: 费用类型
 *     responses:
 *       200:
 *         description: 费用列表
 */
router.get('/', notImplemented);

/**
 * @swagger
 * /fees:
 *   post:
 *     summary: 新增入住期间费用
 *     tags: [入住费用管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [checkinId, type, amount, name]
 *             properties:
 *               checkinId:
 *                 type: integer
 *                 description: 入住记录 ID
 *               type:
 *                 type: string
 *                 enum: [goods, service, damage, other]
 *                 description: 费用类型
 *               name:
 *                 type: string
 *                 description: 费用名称，如矿泉水、洗衣服务、物品损坏赔偿
 *               amount:
 *                 type: number
 *                 description: 费用金额
 *               quantity:
 *                 type: integer
 *                 description: 数量，默认 1
 *               remark:
 *                 type: string
 *                 description: 费用备注
 *     responses:
 *       201:
 *         description: 新增费用成功
 *       400:
 *         description: 参数错误
 */
router.post('/', notImplemented);

/**
 * @swagger
 * /fees/{id}:
 *   patch:
 *     summary: 修改入住期间费用
 *     tags: [入住费用管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 费用 ID
 *     responses:
 *       200:
 *         description: 修改成功
 *       404:
 *         description: 费用不存在
 */
router.patch('/:id', notImplemented);

/**
 * @swagger
 * /fees/{id}:
 *   delete:
 *     summary: 删除入住期间费用
 *     tags: [入住费用管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 费用 ID
 *     responses:
 *       200:
 *         description: 删除成功
 *       409:
 *         description: 订单已结算，不能删除费用
 */
router.delete('/:id', notImplemented);

module.exports = router;
