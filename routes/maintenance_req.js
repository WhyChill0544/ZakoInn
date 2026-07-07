var express = require('express');
var router = express.Router();
var maintenanceReqController = require('../controllers/maintenance_reqController');

/**
 * @swagger
 * tags:
 *   - name: 故障报修管理
 *     description: 客房故障报修表单的登记、查询、受理与完工处理
 */

/**
 * @swagger
 * /repairs:
 *   get:
 *     summary: 查询故障报修列表
 *     tags: [故障报修管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按房间号、故障标题或故障描述模糊查询
 *       - in: query
 *         name: roomNo
 *         schema:
 *           type: string
 *         description: 房间号
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, finished, cancelled]
 *         description: 报修状态
 *       - in: query
 *         name: categoryCode
 *         schema:
 *           type: string
 *         description: 故障分类编码或分类名称
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, normal, urgent]
 *         description: 优先级
 *       - in: query
 *         name: customerId
 *         schema:
 *           type: integer
 *         description: 客户 ID
 *     responses:
 *       200:
 *         description: 报修列表
 */
router.get('/', maintenanceReqController.list);

/**
 * @swagger
 * /repairs:
 *   post:
 *     summary: 新增故障报修表单
 *     tags: [故障报修管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [roomNo, categoryCode, faultTitle, faultDesc]
 *             properties:
 *               roomNo:
 *                 type: string
 *                 description: 房间号
 *               customerId:
 *                 type: integer
 *                 description: 客户 ID，可为空
 *               reporterEmpId:
 *                 type: integer
 *                 description: 登记员工 ID，默认取当前登录员工
 *               categoryCode:
 *                 type: string
 *                 description: 故障分类编码，例如 electrical、plumbing、furniture、network、cleaning、other
 *               priority:
 *                 type: string
 *                 enum: [low, normal, urgent]
 *                 description: 优先级，默认 normal
 *               faultTitle:
 *                 type: string
 *                 description: 故障标题
 *               faultDesc:
 *                 type: string
 *                 description: 故障详细描述
 *               contactPhone:
 *                 type: string
 *                 description: 联系电话
 *               repairEmpId:
 *                 type: integer
 *                 description: 维修负责人 ID，可为空
 *     responses:
 *       201:
 *         description: 报修登记成功
 *       400:
 *         description: 参数不完整或参数不合法
 */
router.post('/', maintenanceReqController.create);

/**
 * @swagger
 * /repairs/{id}:
 *   get:
 *     summary: 查询故障报修详情
 *     tags: [故障报修管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 报修单 ID
 *     responses:
 *       200:
 *         description: 报修详情
 *       404:
 *         description: 报修单不存在
 */
router.get('/:id', maintenanceReqController.detail);

/**
 * @swagger
 * /repairs/{id}/remark:
 *   patch:
 *     summary: 修改报修备注
 *     tags: [故障报修管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 报修单 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               remark:
 *                 type: string
 *                 description: 新的报修备注
 *     responses:
 *       200:
 *         description: 备注修改成功
 */
router.patch('/:id/remark', maintenanceReqController.updateRemark);

/**
 * @swagger
 * /repairs/{id}/handle:
 *   patch:
 *     summary: 受理或完工故障报修
 *     tags: [故障报修管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 报修单 ID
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
 *                 enum: [pending, processing, finished, cancelled]
 *                 description: 处理后的报修状态
 *               repairEmpId:
 *                 type: integer
 *                 description: 维修负责人 ID
 *               resultDesc:
 *                 type: string
 *                 description: 维修处理结果说明
 *     responses:
 *       200:
 *         description: 处理成功
 *       404:
 *         description: 报修单不存在
 */
router.patch('/:id/handle', maintenanceReqController.handleRepair);

module.exports = router;
