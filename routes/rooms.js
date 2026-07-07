var express = require('express');
var router = express.Router();
var roomController = require('../controllers/roomController');

/**
 * @swagger
 * tags:
 *   - name: 房间管理
 *     description: 房间新增、删除、查询、修改和房态维护
 */

/**
 * @swagger
 * /rooms:
 *   get:
 *     summary: 查询房间列表
 *     tags: [房间管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按房间号或房型名称搜索
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [available, occupied, cleaning, maintenance, disabled]
 *         description: 房间状态，available 空闲，occupied 已入住，cleaning 待打扫，maintenance 维修中，disabled 停用
 *       - in: query
 *         name: floor
 *         schema:
 *           type: integer
 *         description: 楼层
 *     responses:
 *       200:
 *         description: 房间列表
 */
router.get('/', roomController.list);

/**
 * @swagger
 * /rooms:
 *   post:
 *     summary: 新增房间
 *     tags: [房间管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [roomNo, roomType, price]
 *             properties:
 *               roomNo:
 *                 type: string
 *                 description: 房间号
 *                 example: "301"
 *               roomType:
 *                 type: string
 *                 description: 房型名称
 *                 example: 大床房
 *               floor:
 *                 type: integer
 *                 description: 楼层
 *               price:
 *                 type: number
 *                 description: 每晚房价
 *               status:
 *                 type: string
 *                 enum: [available, occupied, cleaning, maintenance, disabled]
 *                 description: 房间初始状态，cleaning 表示待打扫
 *     responses:
 *       201:
 *         description: 新增成功
 *       400:
 *         description: 参数错误
 */
router.post('/', roomController.create);

/**
 * @swagger
 * /rooms/{id}:
 *   get:
 *     summary: 查询房间详情
 *     tags: [房间管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 房间号，例如 101
 *     responses:
 *       200:
 *         description: 房间详情
 *       404:
 *         description: 房间不存在
 */
router.get('/:id', roomController.detail);

/**
 * @swagger
 * /rooms/{id}:
 *   patch:
 *     summary: 修改房间信息
 *     tags: [房间管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 房间号，例如 101
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roomNo:
 *                 type: string
 *                 description: 房间号
 *               roomType:
 *                 type: string
 *                 description: 房型名称
 *               floor:
 *                 type: integer
 *                 description: 楼层
 *               price:
 *                 type: number
 *                 description: 每晚房价
 *     responses:
 *       200:
 *         description: 修改成功
 *       404:
 *         description: 房间不存在
 */
router.patch('/:id', roomController.update);

/**
 * @swagger
 * /rooms/{id}:
 *   delete:
 *     summary: 删除房间
 *     tags: [房间管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 房间号，例如 101
 *     responses:
 *       200:
 *         description: 删除成功
 *       409:
 *         description: 房间正在使用，不能删除
 */
router.delete('/:id', roomController.remove);

/**
 * @swagger
 * /rooms/{id}/status:
 *   patch:
 *     summary: 修改房间状态
 *     tags: [房间管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 房间号，例如 101
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [available, occupied, cleaning, maintenance, disabled]
 *                 description: 新房态，cleaning 表示待打扫
 *               remark:
 *                 type: string
 *                 description: 状态变更备注
 *     responses:
 *       200:
 *         description: 状态修改成功
 *       404:
 *         description: 房间不存在
 */
router.patch('/:id/status', roomController.updateStatus);

module.exports = router;
