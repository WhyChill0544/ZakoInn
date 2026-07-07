var express = require('express');
var router = express.Router();
var userController = require('../controllers/userController');

/**
 * @swagger
 * tags:
 *   - name: 员工账号管理
 *     description: 酒店后台员工账号的查询、新增、修改和删除
 */

/**
 * @swagger
 * /user:
 *   get:
 *     summary: 查询员工账号列表
 *     tags: [员工账号管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 按姓名、账号或电话模糊查询
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [前台, 店长, 保洁, 维修, 财务, front_desk, manager, cleaner, maintenance, finance]
 *         description: 员工职位
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [在职, 离职, active, disabled]
 *         description: 员工状态
 *     responses:
 *       200:
 *         description: 员工账号列表
 *       403:
 *         description: 无权限
 */
router.get('/', userController.list);

/**
 * @swagger
 * /user/{id}:
 *   get:
 *     summary: 查询员工账号详情
 *     tags: [员工账号管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 员工 ID
 *     responses:
 *       200:
 *         description: 员工账号详情
 *       404:
 *         description: 员工账号不存在
 */
router.get('/:id', userController.detail);

/**
 * @swagger
 * /user:
 *   post:
 *     summary: 新增员工账号
 *     tags: [员工账号管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, username, password, role]
 *             properties:
 *               name:
 *                 type: string
 *                 description: 员工姓名
 *               username:
 *                 type: string
 *                 description: 登录账号
 *               password:
 *                 type: string
 *                 description: 登录密码，后端会使用 bcrypt 加密后保存
 *               role:
 *                 type: string
 *                 enum: [前台, 店长, 保洁, 维修, 财务, front_desk, manager, cleaner, maintenance, finance]
 *                 description: 员工职位
 *               phone:
 *                 type: string
 *                 description: 联系电话
 *               age:
 *                 type: integer
 *                 description: 年龄
 *               sex:
 *                 type: string
 *                 enum: [男, 女]
 *                 description: 性别
 *               salary:
 *                 type: number
 *                 description: 薪资
 *               address:
 *                 type: string
 *                 description: 地址
 *     responses:
 *       201:
 *         description: 新增成功
 */
router.post('/', userController.create);

/**
 * @swagger
 * /user/{id}:
 *   patch:
 *     summary: 修改员工账号
 *     tags: [员工账号管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 员工 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: 员工姓名
 *               password:
 *                 type: string
 *                 description: 新密码，传入时会重新加密
 *               role:
 *                 type: string
 *                 description: 员工职位
 *               status:
 *                 type: string
 *                 description: 员工状态
 *     responses:
 *       200:
 *         description: 修改成功
 */
router.patch('/:id', userController.update);

/**
 * @swagger
 * /user/{id}:
 *   delete:
 *     summary: 删除员工账号
 *     tags: [员工账号管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 员工 ID
 *     responses:
 *       200:
 *         description: 删除成功
 */
router.delete('/:id', userController.remove);

module.exports = router;
