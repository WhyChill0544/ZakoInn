var express = require('express');
var router = express.Router();
var logController = require('../controllers/logController');

/**
 * @swagger
 * tags:
 *   - name: 操作日志
 *     description: 查看系统关键操作记录，仅管理员可访问
 */

/**
 * @swagger
 * /logs:
 *   get:
 *     summary: 查询操作日志列表
 *     tags: [操作日志]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按操作内容、操作类型、员工姓名、账号或 IP 模糊查询
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [开单, 收款, 改价, 报修处理, 员工修改, 其他]
 *         description: 操作类型
 *       - in: query
 *         name: employeeId
 *         schema:
 *           type: integer
 *         description: 操作员工 ID
 *     responses:
 *       200:
 *         description: 操作日志列表
 *       401:
 *         description: 未登录或登录状态无效
 *       403:
 *         description: 非管理员无权查看操作日志
 */
router.get('/', logController.list);

module.exports = router;
