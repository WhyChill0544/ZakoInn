USE zakoinn;

SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;
SET collation_connection = utf8mb4_0900_ai_ci;

-- MySQL 存储过程内部会使用分号，所以这里临时把结束符改为 $$。
DELIMITER $$

DROP PROCEDURE IF EXISTS proc_check_in$$

-- 存储过程 1：客户入住开单
-- 功能：
--   1. 检查房间是否空闲。
--   2. 新增客户信息。
--   3. 新增入住订单。
--   4. 修改房间状态为“已入住”。
--   5. 生成押金收入记录。
--   6. 返回新生成的订单号。
CREATE PROCEDURE proc_check_in(
  IN p_cust_name VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_cust_sex CHAR(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_cust_age INT,
  IN p_cust_phone VARCHAR(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_cust_idcard VARCHAR(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_room_no VARCHAR(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_checkin_time DATETIME,
  IN p_checkout_time DATETIME,
  IN p_deposit DECIMAL(10, 2),
  IN p_emp_id INT
)
BEGIN
  DECLARE v_cust_id INT;
  DECLARE v_order_id INT;
  DECLARE v_room_type VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
  DECLARE v_base_price DECIMAL(10, 2);
  DECLARE v_room_status VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT room_type, room_price, room_status
    INTO v_room_type, v_base_price, v_room_status
  FROM room
  WHERE room_no = p_room_no;

  IF v_room_status <> '空闲' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '该房间不可入住，状态非空闲';
  END IF;

  INSERT INTO customer (
    cust_name,
    cust_age,
    cust_phone,
    cust_idcard,
    reserve_room_type,
    live_room_no,
    checkin_time,
    checkout_time,
    cust_sex,
    create_time
  ) VALUES (
    p_cust_name,
    p_cust_age,
    p_cust_phone,
    p_cust_idcard,
    v_room_type,
    p_room_no,
    p_checkin_time,
    p_checkout_time,
    p_cust_sex,
    NOW()
  );

  SET v_cust_id = LAST_INSERT_ID();

  INSERT INTO hotel_order (
    cust_id,
    cust_name,
    cust_idcard,
    order_room_type,
    room_no,
    order_create_time,
    order_re_checkin,
    order_price,
    order_status,
    deposit,
    emp_id,
    pay_type,
    order_act_checkin
  ) VALUES (
    v_cust_id,
    p_cust_name,
    p_cust_idcard,
    v_room_type,
    p_room_no,
    NOW(),
    p_checkin_time,
    v_base_price,
    '已入住',
    p_deposit,
    p_emp_id,
    '现金支付',
    p_checkin_time
  );

  SET v_order_id = LAST_INSERT_ID();

  UPDATE room
  SET room_status = '已入住'
  WHERE room_no = p_room_no;

  INSERT INTO finance_income (
    order_id,
    income_amount,
    income_source,
    pay_type,
    pay_time,
    emp_id,
    deposit,
    deposit_back,
    remark
  ) VALUES (
    v_order_id,
    p_deposit,
    '押金',
    '现金',
    NOW(),
    p_emp_id,
    p_deposit,
    0,
    '入住收取押金'
  );

  COMMIT;

  SELECT v_order_id AS new_order_id;
END$$

DROP PROCEDURE IF EXISTS proc_check_out$$

-- 存储过程 2：客户退房结算
-- 功能：
--   1. 查询订单对应的房间、押金和房费。
--   2. 校验订单必须处于“已入住”状态。
--   3. 汇总客房小商品消费金额。
--   4. 修改订单状态为“已退房”。
--   5. 修改房间状态为“打扫中”。
--   6. 写入房费收入和押金退还流水。
--   7. 返回结算结果。
CREATE PROCEDURE proc_check_out(
  IN p_order_id INT,
  IN p_real_checkout DATETIME,
  IN p_emp_id INT
)
BEGIN
  DECLARE v_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
  DECLARE v_deposit DECIMAL(10, 2);
  DECLARE v_room_fee DECIMAL(10, 2);
  DECLARE v_consume_total DECIMAL(10, 2) DEFAULT 0;
  DECLARE v_total_cost DECIMAL(10, 2);
  DECLARE v_refund_deposit DECIMAL(10, 2);
  DECLARE v_order_status VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT room_no, deposit, order_price, order_status
    INTO v_room_no, v_deposit, v_room_fee, v_order_status
  FROM hotel_order
  WHERE order_id = p_order_id;

  IF v_order_status <> '已入住' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '当前订单未入住，无法退房';
  END IF;

  SELECT IFNULL(SUM(consume_money), 0)
    INTO v_consume_total
  FROM room_consume
  WHERE order_id = p_order_id;

  SET v_total_cost = v_room_fee + v_consume_total;
  SET v_refund_deposit = v_deposit - v_total_cost;

  UPDATE hotel_order
  SET order_status = '已退房',
      order_act_checkout = p_real_checkout
  WHERE order_id = p_order_id;

  UPDATE customer
  SET checkout_time = p_real_checkout
  WHERE cust_id = (
    SELECT cust_id
    FROM hotel_order
    WHERE order_id = p_order_id
  );

  UPDATE room
  SET room_status = '打扫中'
  WHERE room_no = v_room_no;

  INSERT INTO finance_income (
    order_id,
    income_amount,
    income_source,
    pay_type,
    pay_time,
    emp_id,
    deposit,
    deposit_back,
    remark
  ) VALUES (
    p_order_id,
    v_room_fee,
    '房费',
    '现金',
    NOW(),
    p_emp_id,
    0,
    0,
    CONCAT('房费', v_room_fee, '元，小商品消费', v_consume_total, '元')
  );

  INSERT INTO finance_income (
    order_id,
    income_amount,
    income_source,
    pay_type,
    pay_time,
    emp_id,
    deposit,
    deposit_back,
    remark
  ) VALUES (
    p_order_id,
    0,
    '押金',
    '现金',
    NOW(),
    p_emp_id,
    0,
    GREATEST(v_refund_deposit, 0),
    CONCAT('退还押金', GREATEST(v_refund_deposit, 0), '元')
  );

  COMMIT;

  SELECT
    v_room_fee AS room_fee,
    v_consume_total AS room_consume_fee,
    v_total_cost AS total_cost,
    v_refund_deposit AS refund_deposit;
END$$

DROP PROCEDURE IF EXISTS proc_add_room_consume$$

-- 存储过程 3：新增客房小商品消费
-- 功能：
--   1. 查询商品单价和库存。
--   2. 校验库存是否足够。
--   3. 自动计算消费小计。
--   4. 新增客房消费记录。
--   5. 插入消费记录后，由 trg_consume_after_insert 触发器自动扣减商品库存并生成收入流水。
--   6. 返回本次消费金额。
--
-- 注意：
--   库存扣减和小商品收入入账统一交给 triggers.sql 中的 trg_consume_after_insert。
--   本过程只负责校验库存、计算金额、插入消费明细，避免库存被重复扣减。
CREATE PROCEDURE proc_add_room_consume(
  IN p_order_id INT,
  IN p_room_no VARCHAR(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_goods_id INT,
  IN p_num INT
)
BEGIN
  DECLARE v_price DECIMAL(10, 2);
  DECLARE v_sub_total DECIMAL(10, 2);
  DECLARE v_stock INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT goods_price, goods_stock
    INTO v_price, v_stock
  FROM shop_goods
  WHERE goods_id = p_goods_id;

  IF v_stock < p_num THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '商品库存不足';
  END IF;

  SET v_sub_total = v_price * p_num;

  INSERT INTO room_consume (
    order_id,
    room_no,
    goods_id,
    consume_num,
    consume_money,
    consume_time
  ) VALUES (
    p_order_id,
    p_room_no,
    p_goods_id,
    p_num,
    v_sub_total,
    NOW()
  );

  COMMIT;

  SELECT v_sub_total AS single_consume_money;
END$$

DROP PROCEDURE IF EXISTS proc_employee_find_by_account$$

-- 存储过程 4：按登录账号查询员工
-- 功能：登录时根据员工账号读取密码、岗位、状态等信息。
CREATE PROCEDURE proc_employee_find_by_account(
  IN p_account VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  SELECT emp_id, emp_name, emp_post, emp_phone, emp_account, emp_pwd, emp_status
  FROM employee
  WHERE emp_account = p_account
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_room_list$$

-- 存储过程 5：查询房间列表
-- 功能：支持按关键字、房态、楼层筛选房间。
CREATE PROCEDURE proc_room_list(
  IN p_keyword VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_status VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_floor INT
)
BEGIN
  SELECT room_no, room_type, room_status, floor, room_area, room_price, room_facility, wifi, fault_desc, clean_emp_id
  FROM room
  WHERE (p_keyword IS NULL OR p_keyword = '' OR room_no LIKE CONCAT('%', p_keyword, '%') OR room_type LIKE CONCAT('%', p_keyword, '%'))
    AND (p_status IS NULL OR p_status = '' OR room_status = p_status)
    AND (p_floor IS NULL OR floor = p_floor)
  ORDER BY room_no;
END$$

DROP PROCEDURE IF EXISTS proc_room_find_by_no$$

-- 存储过程 6：按房间号查询房间详情
CREATE PROCEDURE proc_room_find_by_no(
  IN p_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  SELECT *
  FROM room
  WHERE room_no = p_room_no
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_room_create$$

-- 存储过程 7：新增房间
CREATE PROCEDURE proc_room_create(
  IN p_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_room_type VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_room_status VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_floor INT,
  IN p_room_area DECIMAL(8, 2),
  IN p_room_price DECIMAL(10, 2),
  IN p_room_facility VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_wifi VARCHAR(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_use_start_time DATE,
  IN p_fault_desc VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_clean_emp_id INT
)
BEGIN
  INSERT INTO room (
    room_no, room_type, room_status, floor, room_area, room_price,
    room_facility, wifi, use_start_time, fault_desc, clean_emp_id
  ) VALUES (
    p_room_no, p_room_type, IFNULL(p_room_status, '空闲'), p_floor, p_room_area, p_room_price,
    p_room_facility, p_wifi, p_use_start_time, p_fault_desc, p_clean_emp_id
  );

  CALL proc_room_find_by_no(p_room_no);
END$$

DROP PROCEDURE IF EXISTS proc_room_update$$

-- 存储过程 8：修改房间信息
-- 功能：p_has_xxx 为 1 表示本次要修改该字段，为 0 表示保持原值。
CREATE PROCEDURE proc_room_update(
  IN p_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_room_type TINYINT,
  IN p_room_type VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_room_status TINYINT,
  IN p_room_status VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_floor TINYINT,
  IN p_floor INT,
  IN p_has_room_area TINYINT,
  IN p_room_area DECIMAL(8, 2),
  IN p_has_room_price TINYINT,
  IN p_room_price DECIMAL(10, 2),
  IN p_has_room_facility TINYINT,
  IN p_room_facility VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_wifi TINYINT,
  IN p_wifi VARCHAR(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_use_start_time TINYINT,
  IN p_use_start_time DATE,
  IN p_has_use_end_time TINYINT,
  IN p_use_end_time DATE,
  IN p_has_fault_desc TINYINT,
  IN p_fault_desc VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_clean_emp_id TINYINT,
  IN p_clean_emp_id INT
)
BEGIN
  UPDATE room
  SET room_type = IF(p_has_room_type = 1, p_room_type, room_type),
      room_status = IF(p_has_room_status = 1, p_room_status, room_status),
      floor = IF(p_has_floor = 1, p_floor, floor),
      room_area = IF(p_has_room_area = 1, p_room_area, room_area),
      room_price = IF(p_has_room_price = 1, p_room_price, room_price),
      room_facility = IF(p_has_room_facility = 1, p_room_facility, room_facility),
      wifi = IF(p_has_wifi = 1, p_wifi, wifi),
      use_start_time = IF(p_has_use_start_time = 1, p_use_start_time, use_start_time),
      use_end_time = IF(p_has_use_end_time = 1, p_use_end_time, use_end_time),
      fault_desc = IF(p_has_fault_desc = 1, p_fault_desc, fault_desc),
      clean_emp_id = IF(p_has_clean_emp_id = 1, p_clean_emp_id, clean_emp_id)
  WHERE room_no = p_room_no;

  CALL proc_room_find_by_no(p_room_no);
END$$

DROP PROCEDURE IF EXISTS proc_room_delete$$

-- 存储过程 9：删除房间
CREATE PROCEDURE proc_room_delete(
  IN p_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  DELETE FROM room
  WHERE room_no = p_room_no;

  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_customer_list$$

-- 存储过程 10：查询客户列表
CREATE PROCEDURE proc_customer_list(
  IN p_keyword VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  SELECT cust_id, cust_name, cust_age, cust_phone, cust_idcard, reserve_room_type,
         live_room_no, checkin_time, checkout_time, cust_sex, cust_remark, vip_level, create_time
  FROM customer
  WHERE p_keyword IS NULL OR p_keyword = ''
     OR cust_name LIKE CONCAT('%', p_keyword, '%')
     OR cust_phone LIKE CONCAT('%', p_keyword, '%')
     OR cust_idcard LIKE CONCAT('%', p_keyword, '%')
  ORDER BY cust_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_customer_find_by_id$$

-- 存储过程 11：按客户编号查询客户详情
CREATE PROCEDURE proc_customer_find_by_id(
  IN p_cust_id INT
)
BEGIN
  SELECT *
  FROM customer
  WHERE cust_id = p_cust_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_customer_create$$

-- 存储过程 12：新增客户信息
CREATE PROCEDURE proc_customer_create(
  IN p_cust_name VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_cust_age INT,
  IN p_cust_phone VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_cust_idcard VARCHAR(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_reserve_room_type VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_live_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_checkin_time DATETIME,
  IN p_checkout_time DATETIME,
  IN p_cust_sex VARCHAR(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_cust_remark VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_vip_level VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  DECLARE v_cust_id INT;

  INSERT INTO customer (
    cust_name, cust_age, cust_phone, cust_idcard, reserve_room_type,
    live_room_no, checkin_time, checkout_time, cust_sex, cust_remark, vip_level
  ) VALUES (
    p_cust_name, p_cust_age, p_cust_phone, p_cust_idcard, p_reserve_room_type,
    p_live_room_no, p_checkin_time, p_checkout_time, p_cust_sex, p_cust_remark,
    IFNULL(p_vip_level, '普通')
  );

  SET v_cust_id = LAST_INSERT_ID();
  CALL proc_customer_find_by_id(v_cust_id);
END$$

DROP PROCEDURE IF EXISTS proc_customer_update$$

-- 存储过程 13：修改客户信息
CREATE PROCEDURE proc_customer_update(
  IN p_cust_id INT,
  IN p_has_cust_name TINYINT,
  IN p_cust_name VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_cust_age TINYINT,
  IN p_cust_age INT,
  IN p_has_cust_phone TINYINT,
  IN p_cust_phone VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_cust_idcard TINYINT,
  IN p_cust_idcard VARCHAR(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_reserve_room_type TINYINT,
  IN p_reserve_room_type VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_live_room_no TINYINT,
  IN p_live_room_no VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_checkin_time TINYINT,
  IN p_checkin_time DATETIME,
  IN p_has_checkout_time TINYINT,
  IN p_checkout_time DATETIME,
  IN p_has_cust_sex TINYINT,
  IN p_cust_sex VARCHAR(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_cust_remark TINYINT,
  IN p_cust_remark VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_has_vip_level TINYINT,
  IN p_vip_level VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  UPDATE customer
  SET cust_name = IF(p_has_cust_name = 1, p_cust_name, cust_name),
      cust_age = IF(p_has_cust_age = 1, p_cust_age, cust_age),
      cust_phone = IF(p_has_cust_phone = 1, p_cust_phone, cust_phone),
      cust_idcard = IF(p_has_cust_idcard = 1, p_cust_idcard, cust_idcard),
      reserve_room_type = IF(p_has_reserve_room_type = 1, p_reserve_room_type, reserve_room_type),
      live_room_no = IF(p_has_live_room_no = 1, p_live_room_no, live_room_no),
      checkin_time = IF(p_has_checkin_time = 1, p_checkin_time, checkin_time),
      checkout_time = IF(p_has_checkout_time = 1, p_checkout_time, checkout_time),
      cust_sex = IF(p_has_cust_sex = 1, p_cust_sex, cust_sex),
      cust_remark = IF(p_has_cust_remark = 1, p_cust_remark, cust_remark),
      vip_level = IF(p_has_vip_level = 1, p_vip_level, vip_level)
  WHERE cust_id = p_cust_id;

  CALL proc_customer_find_by_id(p_cust_id);
END$$

DROP PROCEDURE IF EXISTS proc_order_list$$

-- 存储过程 14：查询订单列表
CREATE PROCEDURE proc_order_list(
  IN p_keyword VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_status VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_start_date DATE,
  IN p_end_date DATE
)
BEGIN
  SELECT o.*, c.cust_phone, r.room_status
  FROM hotel_order o
  LEFT JOIN customer c ON c.cust_id = o.cust_id
  LEFT JOIN room r ON r.room_no = o.room_no
  WHERE (p_keyword IS NULL OR p_keyword = ''
         OR CAST(o.order_id AS CHAR) LIKE CONCAT('%', p_keyword, '%')
         OR o.cust_name LIKE CONCAT('%', p_keyword, '%')
         OR c.cust_phone LIKE CONCAT('%', p_keyword, '%')
         OR o.room_no LIKE CONCAT('%', p_keyword, '%'))
    AND (p_status IS NULL OR p_status = '' OR o.order_status = p_status)
    AND (p_start_date IS NULL OR DATE(o.order_create_time) >= p_start_date)
    AND (p_end_date IS NULL OR DATE(o.order_create_time) <= p_end_date)
  ORDER BY o.order_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_order_detail$$

-- 存储过程 15：查询订单详情
-- 功能：依次返回订单详情、收入流水、客房消费明细三个结果集。
CREATE PROCEDURE proc_order_detail(
  IN p_order_id INT
)
BEGIN
  SELECT o.*, c.cust_phone, c.cust_sex, c.vip_level, r.room_status, r.room_price
  FROM hotel_order o
  LEFT JOIN customer c ON c.cust_id = o.cust_id
  LEFT JOIN room r ON r.room_no = o.room_no
  WHERE o.order_id = p_order_id
  LIMIT 1;

  SELECT *
  FROM finance_income
  WHERE order_id = p_order_id
  ORDER BY income_id;

  SELECT rc.*, sg.goods_name, sg.goods_unit
  FROM room_consume rc
  LEFT JOIN shop_goods sg ON sg.goods_id = rc.goods_id
  WHERE rc.order_id = p_order_id
  ORDER BY rc.consume_id;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_list$$

-- 存储过程 16：查询客房消费列表
CREATE PROCEDURE proc_room_consume_list(
  IN p_order_id INT
)
BEGIN
  SELECT rc.*, sg.goods_name, sg.goods_price, sg.goods_unit, sg.goods_stock
  FROM room_consume rc
  LEFT JOIN shop_goods sg ON sg.goods_id = rc.goods_id
  WHERE p_order_id IS NULL OR rc.order_id = p_order_id
  ORDER BY rc.consume_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_update$$

-- 存储过程 17：修改客房消费数量或金额
CREATE PROCEDURE proc_room_consume_update(
  IN p_consume_id INT,
  IN p_has_consume_num TINYINT,
  IN p_consume_num INT,
  IN p_has_consume_money TINYINT,
  IN p_consume_money DECIMAL(10, 2)
)
BEGIN
  UPDATE room_consume
  SET consume_num = IF(p_has_consume_num = 1, p_consume_num, consume_num),
      consume_money = IF(p_has_consume_money = 1, p_consume_money, consume_money)
  WHERE consume_id = p_consume_id;

  SELECT *
  FROM room_consume
  WHERE consume_id = p_consume_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_delete$$

-- 存储过程 18：删除客房消费记录
CREATE PROCEDURE proc_room_consume_delete(
  IN p_consume_id INT
)
BEGIN
  DELETE FROM room_consume
  WHERE consume_id = p_consume_id;

  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_list$$

-- 存储过程 19：查询投诉列表
CREATE PROCEDURE proc_complaint_list(
  IN p_cust_id INT
)
BEGIN
  SELECT comp_id, cust_id, cust_name, comp_desc, emp_id, res_desc, submit_time
  FROM complaint
  WHERE p_cust_id IS NULL OR cust_id = p_cust_id
  ORDER BY comp_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_find_by_id$$

-- 存储过程 20：查询投诉详情
CREATE PROCEDURE proc_complaint_find_by_id(
  IN p_comp_id INT
)
BEGIN
  SELECT *
  FROM complaint
  WHERE comp_id = p_comp_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_create$$

-- 存储过程 21：新增客户投诉
CREATE PROCEDURE proc_complaint_create(
  IN p_cust_id INT,
  IN p_cust_name VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_comp_desc VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  IN p_emp_id INT,
  IN p_res_desc VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  DECLARE v_comp_id INT;

  INSERT INTO complaint (cust_id, cust_name, comp_desc, emp_id, res_desc)
  VALUES (p_cust_id, p_cust_name, p_comp_desc, p_emp_id, p_res_desc);

  SET v_comp_id = LAST_INSERT_ID();
  CALL proc_complaint_find_by_id(v_comp_id);
END$$

DROP PROCEDURE IF EXISTS proc_complaint_handle$$

-- 存储过程 22：处理客户投诉
CREATE PROCEDURE proc_complaint_handle(
  IN p_comp_id INT,
  IN p_emp_id INT,
  IN p_res_desc VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci
)
BEGIN
  UPDATE complaint
  SET emp_id = p_emp_id,
      res_desc = p_res_desc
  WHERE comp_id = p_comp_id;

  CALL proc_complaint_find_by_id(p_comp_id);
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_overview$$

-- 存储过程 23：首页经营概览
CREATE PROCEDURE proc_dashboard_overview(
  IN p_stat_date DATE
)
BEGIN
  SELECT
    p_stat_date AS date,
    (SELECT COUNT(*) FROM hotel_order WHERE DATE(order_act_checkin) = p_stat_date) AS todayCheckins,
    (SELECT COUNT(*) FROM hotel_order WHERE DATE(order_act_checkout) = p_stat_date) AS todayCheckouts,
    (SELECT COUNT(*) FROM room WHERE room_status = '空闲') AS availableRooms,
    (SELECT COUNT(*) FROM room) AS totalRooms,
    (SELECT COUNT(*) FROM complaint WHERE res_desc IS NULL OR res_desc = '') AS pendingComplaints,
    (SELECT IFNULL(SUM(income_amount - deposit_back), 0) FROM finance_income WHERE DATE(pay_time) = p_stat_date) AS todayRevenue;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_room_status$$

-- 存储过程 24：首页房态统计
CREATE PROCEDURE proc_dashboard_room_status()
BEGIN
  SELECT room_status, COUNT(*) AS count
  FROM room
  GROUP BY room_status
  ORDER BY room_status;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_revenue$$

-- 存储过程 25：首页收入趋势
CREATE PROCEDURE proc_dashboard_revenue(
  IN p_start_date DATE,
  IN p_end_date DATE
)
BEGIN
  SELECT DATE(pay_time) AS date, IFNULL(SUM(income_amount - deposit_back), 0) AS amount
  FROM finance_income
  WHERE (p_start_date IS NULL OR DATE(pay_time) >= p_start_date)
    AND (p_end_date IS NULL OR DATE(pay_time) <= p_end_date)
  GROUP BY DATE(pay_time)
  ORDER BY DATE(pay_time);
END$$

-- 存储过程创建完成后，把结束符改回默认分号。
DELIMITER ;


