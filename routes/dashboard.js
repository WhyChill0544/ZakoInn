var express = require('express');
var router = express.Router();
var dashboardController = require('../controllers/dashboardController');

/**
 * @swagger
 * tags:
 *   - name: 首页数据
 *     description: 后台首页经营概览、房态统计和收入趋势
 */

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: 获取首页数据 dashboard
 *     tags: [首页数据]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: 统计日期，默认当天
 *     responses:
 *       200:
 *         description: 今日入住、今日退房、可用房间、入住率、待处理投诉、今日收入等首页数据
 */
router.get('/', dashboardController.overview);

/**
 * @swagger
 * /dashboard/room-status:
 *   get:
 *     summary: 获取房态概览
 *     tags: [首页数据]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 各房态数量和占比
 */
router.get('/room-status', dashboardController.roomStatus);

/**
 * @swagger
 * /dashboard/revenue:
 *   get:
 *     summary: 获取收入趋势
 *     tags: [首页数据]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: 按日期汇总的收入趋势
 */
router.get('/revenue', dashboardController.revenue);

module.exports = router;
