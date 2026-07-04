var express = require('express');
var router = express.Router();
var feeController = require('../controllers/feeController');

/**
 * @swagger
 * tags:
 *   - name: 入住费用管理
 *     description: 根据 room_consume 和 shop_goods 管理客房小商品消费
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
 *         name: orderId
 *         schema:
 *           type: integer
 *         description: 订单号，和 checkinId 作用相同
 *     responses:
 *       200:
 *         description: 费用列表
 */
router.get('/', feeController.list);

/**
 * @swagger
 * /fees:
 *   post:
 *     summary: 新增客房小商品消费
 *     tags: [入住费用管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, roomNo, goodsId, quantity]
 *             properties:
 *               orderId:
 *                 type: integer
 *                 description: 订单号，也就是 hotel_order.order_id
 *               roomNo:
 *                 type: string
 *                 description: 房间号
 *                 example: "101"
 *               goodsId:
 *                 type: integer
 *                 description: 商品编号，也就是 shop_goods.goods_id
 *               quantity:
 *                 type: integer
 *                 description: 消费数量
 *     responses:
 *       201:
 *         description: 新增消费成功，触发器会自动扣减库存并生成收入流水
 *       400:
 *         description: 参数错误
 */
router.post('/', feeController.create);

/**
 * @swagger
 * /fees/{id}:
 *   patch:
 *     summary: 修改客房消费数量或金额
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
router.patch('/:id', feeController.update);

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
router.delete('/:id', feeController.remove);

module.exports = router;
