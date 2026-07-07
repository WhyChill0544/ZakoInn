var express = require('express');
var router = express.Router();
var cleaningController = require('../controllers/cleaningController');

/**
 * @swagger
 * tags:
 *   - name: 清洁任务管理
 *     description: 查看客房清洁记录，并将待二次清理任务标记为已完成
 */

/**
 * @swagger
 * /cleaning:
 *   get:
 *     summary: 查询清洁任务列表
 *     tags: [清洁任务管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按房间号、清洁备注或员工姓名模糊查询
 *       - in: query
 *         name: roomNo
 *         schema:
 *           type: string
 *         description: 房间号
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [待二次清理, 已打扫]
 *         description: 清洁状态
 *     responses:
 *       200:
 *         description: 清洁任务列表
 */
router.get('/', cleaningController.list);

/**
 * @swagger
 * /cleaning:
 *   post:
 *     summary: 登记清洁任务
 *     tags: [清洁任务管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [roomNo]
 *             properties:
 *               roomNo:
 *                 type: string
 *                 description: 需要清洁的房间号
 *               status:
 *                 type: string
 *                 enum: [待二次清理, 已打扫]
 *                 description: 清洁任务状态，默认待二次清理
 *               remark:
 *                 type: string
 *                 description: 清洁任务备注
 *     responses:
 *       201:
 *         description: 清洁任务登记成功
 */
router.post('/', cleaningController.create);

/**
 * @swagger
 * /cleaning/{id}:
 *   get:
 *     summary: 查询清洁任务详情
 *     tags: [清洁任务管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 清洁记录 ID
 *     responses:
 *       200:
 *         description: 清洁任务详情
 */
router.get('/:id', cleaningController.detail);

/**
 * @swagger
 * /cleaning/{id}/remark:
 *   patch:
 *     summary: 修改清洁备注
 *     tags: [清洁任务管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 清洁记录 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               remark:
 *                 type: string
 *                 description: 新的清洁备注
 *     responses:
 *       200:
 *         description: 备注修改成功
 */
router.patch('/:id/remark', cleaningController.updateRemark);

/**
 * @swagger
 * /cleaning/{id}/resolve:
 *   patch:
 *     summary: 完成清洁任务
 *     tags: [清洁任务管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 清洁记录 ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               remark:
 *                 type: string
 *                 description: 完成清洁后的备注
 *     responses:
 *       200:
 *         description: 清洁任务已完成
 */
router.patch('/:id/resolve', cleaningController.resolve);

module.exports = router;
