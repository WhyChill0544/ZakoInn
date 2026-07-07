SET NAMES utf8mb4;

DELIMITER $$

DROP PROCEDURE IF EXISTS proc_employee_find_by_account$$
CREATE PROCEDURE proc_employee_find_by_account(IN p_account VARCHAR(50))
BEGIN
  SELECT *
  FROM employee
  WHERE emp_account = p_account
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_user_list$$
CREATE PROCEDURE proc_user_list(
  IN p_keyword VARCHAR(100),
  IN p_emp_post VARCHAR(30),
  IN p_emp_status VARCHAR(30)
)
BEGIN
  SELECT emp_id, emp_name, emp_age, emp_sex, emp_post, emp_salary,
         emp_address, emp_phone, emp_account, emp_status, entry_time, leave_time
  FROM employee
  WHERE (p_keyword IS NULL
         OR emp_name LIKE CONCAT('%', p_keyword, '%')
         OR emp_account LIKE CONCAT('%', p_keyword, '%')
         OR emp_phone LIKE CONCAT('%', p_keyword, '%'))
    AND (p_emp_post IS NULL OR emp_post = p_emp_post)
    AND (p_emp_status IS NULL OR emp_status = p_emp_status)
  ORDER BY emp_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_user_find_by_id$$
CREATE PROCEDURE proc_user_find_by_id(IN p_emp_id INT)
BEGIN
  SELECT emp_id, emp_name, emp_age, emp_sex, emp_post, emp_salary,
         emp_address, emp_phone, emp_account, emp_status, entry_time, leave_time
  FROM employee
  WHERE emp_id = p_emp_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_user_create$$
CREATE PROCEDURE proc_user_create(
  IN p_emp_name VARCHAR(50),
  IN p_emp_age INT,
  IN p_emp_sex VARCHAR(10),
  IN p_emp_post VARCHAR(30),
  IN p_emp_salary DECIMAL(10, 2),
  IN p_emp_address VARCHAR(150),
  IN p_emp_phone VARCHAR(20),
  IN p_emp_account VARCHAR(50),
  IN p_emp_pwd VARCHAR(255),
  IN p_emp_status VARCHAR(30),
  IN p_entry_time DATE,
  IN p_leave_time DATE
)
BEGIN
  DECLARE v_emp_id INT;

  INSERT INTO employee
    (emp_name, emp_age, emp_sex, emp_post, emp_salary, emp_address, emp_phone,
     emp_account, emp_pwd, emp_status, entry_time, leave_time)
  VALUES
    (p_emp_name, p_emp_age, p_emp_sex, IFNULL(p_emp_post, '前台'),
     IFNULL(p_emp_salary, 0), p_emp_address, p_emp_phone, p_emp_account,
     p_emp_pwd, IFNULL(p_emp_status, '在职'), p_entry_time, p_leave_time);

  SET v_emp_id = LAST_INSERT_ID();
  CALL proc_user_find_by_id(v_emp_id);
END$$

DROP PROCEDURE IF EXISTS proc_user_update$$
CREATE PROCEDURE proc_user_update(
  IN p_emp_id INT,
  IN p_has_emp_name TINYINT,
  IN p_emp_name VARCHAR(50),
  IN p_has_emp_age TINYINT,
  IN p_emp_age INT,
  IN p_has_emp_sex TINYINT,
  IN p_emp_sex VARCHAR(10),
  IN p_has_emp_post TINYINT,
  IN p_emp_post VARCHAR(30),
  IN p_has_emp_salary TINYINT,
  IN p_emp_salary DECIMAL(10, 2),
  IN p_has_emp_address TINYINT,
  IN p_emp_address VARCHAR(150),
  IN p_has_emp_phone TINYINT,
  IN p_emp_phone VARCHAR(20),
  IN p_has_emp_account TINYINT,
  IN p_emp_account VARCHAR(50),
  IN p_has_emp_pwd TINYINT,
  IN p_emp_pwd VARCHAR(255),
  IN p_has_emp_status TINYINT,
  IN p_emp_status VARCHAR(30),
  IN p_has_entry_time TINYINT,
  IN p_entry_time DATE,
  IN p_has_leave_time TINYINT,
  IN p_leave_time DATE
)
BEGIN
  UPDATE employee
  SET emp_name = IF(p_has_emp_name = 1, p_emp_name, emp_name),
      emp_age = IF(p_has_emp_age = 1, p_emp_age, emp_age),
      emp_sex = IF(p_has_emp_sex = 1, p_emp_sex, emp_sex),
      emp_post = IF(p_has_emp_post = 1, p_emp_post, emp_post),
      emp_salary = IF(p_has_emp_salary = 1, p_emp_salary, emp_salary),
      emp_address = IF(p_has_emp_address = 1, p_emp_address, emp_address),
      emp_phone = IF(p_has_emp_phone = 1, p_emp_phone, emp_phone),
      emp_account = IF(p_has_emp_account = 1, p_emp_account, emp_account),
      emp_pwd = IF(p_has_emp_pwd = 1, p_emp_pwd, emp_pwd),
      emp_status = IF(p_has_emp_status = 1, p_emp_status, emp_status),
      entry_time = IF(p_has_entry_time = 1, p_entry_time, entry_time),
      leave_time = IF(p_has_leave_time = 1, p_leave_time, leave_time)
  WHERE emp_id = p_emp_id;

  CALL proc_user_find_by_id(p_emp_id);
END$$

DROP PROCEDURE IF EXISTS proc_user_delete$$
CREATE PROCEDURE proc_user_delete(IN p_emp_id INT)
BEGIN
  UPDATE employee
  SET emp_status = '离职',
      leave_time = IFNULL(leave_time, CURRENT_DATE)
  WHERE emp_id = p_emp_id;

  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_check_in$$
CREATE PROCEDURE proc_check_in(
  IN p_cust_name VARCHAR(50),
  IN p_cust_sex VARCHAR(10),
  IN p_cust_age INT,
  IN p_cust_phone VARCHAR(20),
  IN p_cust_idcard VARCHAR(18),
  IN p_room_no VARCHAR(20),
  IN p_checkin_time DATETIME,
  IN p_checkout_time DATETIME,
  IN p_deposit DECIMAL(10, 2),
  IN p_emp_id INT
)
BEGIN
  DECLARE v_cust_id INT;
  DECLARE v_order_id INT;
  DECLARE v_room_type VARCHAR(50);
  DECLARE v_room_price DECIMAL(10, 2);
  DECLARE v_cust_name VARCHAR(50);
  DECLARE v_cust_phone VARCHAR(20);
  DECLARE v_cust_sex VARCHAR(10);
  DECLARE v_cust_age INT;

  SELECT cust_id, cust_name, cust_phone, cust_sex, cust_age
    INTO v_cust_id, v_cust_name, v_cust_phone, v_cust_sex, v_cust_age
  FROM customer
  WHERE cust_idcard = p_cust_idcard
  LIMIT 1;

  IF v_cust_id IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = '该身份证号未完成住客实名认证，请先到住客管理登记';
  END IF;

  UPDATE customer
  SET live_room_no = p_room_no,
      checkin_time = p_checkin_time,
      checkout_time = p_checkout_time
  WHERE cust_id = v_cust_id;

  SELECT room_type, room_price
    INTO v_room_type, v_room_price
  FROM room
  WHERE room_no = p_room_no
  LIMIT 1;

  INSERT INTO hotel_order
    (cust_id, cust_name, cust_idcard, order_room_type, room_no, order_re_checkin,
     expected_checkout_time, order_price, order_status, deposit, emp_id, pay_type, order_act_checkin)
  VALUES
    (v_cust_id, v_cust_name, p_cust_idcard, v_room_type, p_room_no, p_checkin_time,
     p_checkout_time, v_room_price, '已入住', IFNULL(p_deposit, 0), p_emp_id, '现金支付', p_checkin_time);

  SET v_order_id = LAST_INSERT_ID();

  SELECT o.order_id, o.cust_id, o.cust_name, o.room_no,
         o.order_room_type AS room_type_name, o.order_status AS status,
         o.order_status AS status_name, o.order_act_checkin AS checkin_time,
         o.expected_checkout_time AS checkout_time, o.order_price AS room_rate,
         o.deposit
  FROM hotel_order o
  WHERE o.order_id = v_order_id;
END$$

DROP PROCEDURE IF EXISTS proc_check_out$$
CREATE PROCEDURE proc_check_out(
  IN p_order_id INT,
  IN p_checkout_at DATETIME,
  IN p_emp_id INT
)
BEGIN
  DECLARE v_total DECIMAL(10, 2);
  DECLARE v_deposit DECIMAL(10, 2);

  SELECT order_price + IFNULL((
    SELECT SUM(consume_money)
    FROM room_consume
    WHERE order_id = p_order_id
  ), 0),
  deposit
    INTO v_total, v_deposit
  FROM hotel_order
  WHERE order_id = p_order_id;

  UPDATE hotel_order
  SET order_status = '已退房',
      order_act_checkout = IFNULL(p_checkout_at, NOW())
  WHERE order_id = p_order_id;

  INSERT INTO finance_income
    (order_id, income_amount, income_source, pay_type, pay_time, emp_id, deposit, deposit_back, remark)
  VALUES
    (p_order_id, IFNULL(v_total, 0), '房费', '现金', IFNULL(p_checkout_at, NOW()), p_emp_id, IFNULL(v_deposit, 0), 0, '退房自动结算');

  SELECT p_order_id AS order_id, IFNULL(v_total, 0) AS totalAmount, '已退房' AS status;
END$$

DROP PROCEDURE IF EXISTS proc_room_list$$
CREATE PROCEDURE proc_room_list(IN p_keyword VARCHAR(100), IN p_status VARCHAR(30), IN p_floor INT)
BEGIN
  SELECT room_no, room_type, room_status, room_status AS status_name, floor, room_area,
         room_price, room_facility, wifi, use_start_time, use_end_time, fault_desc, clean_emp_id
  FROM room
  WHERE (p_keyword IS NULL OR room_no LIKE CONCAT('%', p_keyword, '%') OR room_type LIKE CONCAT('%', p_keyword, '%'))
    AND (p_status IS NULL OR room_status = p_status)
    AND (p_floor IS NULL OR floor = p_floor)
  ORDER BY room_no;
END$$

DROP PROCEDURE IF EXISTS proc_room_find_by_no$$
CREATE PROCEDURE proc_room_find_by_no(IN p_room_no VARCHAR(20))
BEGIN
  SELECT room_no, room_type, room_status, room_status AS status_name, floor, room_area,
         room_price, room_facility, wifi, use_start_time, use_end_time, fault_desc, clean_emp_id
  FROM room
  WHERE room_no = p_room_no
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_room_create$$
CREATE PROCEDURE proc_room_create(
  IN p_room_no VARCHAR(20),
  IN p_room_type VARCHAR(50),
  IN p_room_status VARCHAR(30),
  IN p_floor INT,
  IN p_room_area DECIMAL(8, 2),
  IN p_room_price DECIMAL(10, 2),
  IN p_room_facility VARCHAR(255),
  IN p_wifi VARCHAR(80),
  IN p_use_start_time DATE,
  IN p_fault_desc VARCHAR(255),
  IN p_clean_emp_id INT
)
BEGIN
  INSERT INTO room
    (room_no, room_type, room_status, floor, room_area, room_price, room_facility, wifi, use_start_time, fault_desc, clean_emp_id)
  VALUES
    (p_room_no, p_room_type, IFNULL(p_room_status, '空闲'), p_floor, p_room_area, IFNULL(p_room_price, 0), p_room_facility, p_wifi, p_use_start_time, p_fault_desc, p_clean_emp_id);
  CALL proc_room_find_by_no(p_room_no);
END$$

DROP PROCEDURE IF EXISTS proc_room_update$$
CREATE PROCEDURE proc_room_update(
  IN p_room_no VARCHAR(20),
  IN p_has_room_type TINYINT, IN p_room_type VARCHAR(50),
  IN p_has_room_status TINYINT, IN p_room_status VARCHAR(30),
  IN p_has_floor TINYINT, IN p_floor INT,
  IN p_has_room_area TINYINT, IN p_room_area DECIMAL(8, 2),
  IN p_has_room_price TINYINT, IN p_room_price DECIMAL(10, 2),
  IN p_has_room_facility TINYINT, IN p_room_facility VARCHAR(255),
  IN p_has_wifi TINYINT, IN p_wifi VARCHAR(80),
  IN p_has_use_start_time TINYINT, IN p_use_start_time DATE,
  IN p_has_use_end_time TINYINT, IN p_use_end_time DATE,
  IN p_has_fault_desc TINYINT, IN p_fault_desc VARCHAR(255),
  IN p_has_clean_emp_id TINYINT, IN p_clean_emp_id INT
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
CREATE PROCEDURE proc_room_delete(IN p_room_no VARCHAR(20))
BEGIN
  DELETE FROM room WHERE room_no = p_room_no;
  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_customer_list$$
CREATE PROCEDURE proc_customer_list(IN p_keyword VARCHAR(100))
BEGIN
  SELECT *
  FROM customer
  WHERE p_keyword IS NULL
     OR cust_name LIKE CONCAT('%', p_keyword, '%')
     OR cust_phone LIKE CONCAT('%', p_keyword, '%')
     OR cust_idcard LIKE CONCAT('%', p_keyword, '%')
  ORDER BY cust_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_customer_find_by_id$$
CREATE PROCEDURE proc_customer_find_by_id(IN p_cust_id INT)
BEGIN
  SELECT *
  FROM customer
  WHERE cust_id = p_cust_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_customer_create$$
CREATE PROCEDURE proc_customer_create(
  IN p_cust_name VARCHAR(50), IN p_cust_age INT, IN p_cust_phone VARCHAR(20),
  IN p_cust_idcard VARCHAR(18), IN p_reserve_room_type VARCHAR(50), IN p_live_room_no VARCHAR(20),
  IN p_checkin_time DATETIME, IN p_checkout_time DATETIME, IN p_cust_sex VARCHAR(10),
  IN p_cust_remark VARCHAR(255), IN p_vip_level VARCHAR(30)
)
BEGIN
  DECLARE v_cust_id INT;
  INSERT INTO customer
    (cust_name, cust_age, cust_phone, cust_idcard, reserve_room_type, live_room_no, checkin_time, checkout_time, cust_sex, cust_remark, vip_level)
  VALUES
    (p_cust_name, p_cust_age, p_cust_phone, p_cust_idcard, p_reserve_room_type, p_live_room_no, p_checkin_time, p_checkout_time, p_cust_sex, p_cust_remark, IFNULL(p_vip_level, '普通'));
  SET v_cust_id = LAST_INSERT_ID();
  CALL proc_customer_find_by_id(v_cust_id);
END$$

DROP PROCEDURE IF EXISTS proc_customer_update$$
CREATE PROCEDURE proc_customer_update(
  IN p_cust_id INT,
  IN p_has_cust_name TINYINT, IN p_cust_name VARCHAR(50),
  IN p_has_cust_age TINYINT, IN p_cust_age INT,
  IN p_has_cust_phone TINYINT, IN p_cust_phone VARCHAR(20),
  IN p_has_cust_idcard TINYINT, IN p_cust_idcard VARCHAR(18),
  IN p_has_reserve_room_type TINYINT, IN p_reserve_room_type VARCHAR(50),
  IN p_has_live_room_no TINYINT, IN p_live_room_no VARCHAR(20),
  IN p_has_checkin_time TINYINT, IN p_checkin_time DATETIME,
  IN p_has_checkout_time TINYINT, IN p_checkout_time DATETIME,
  IN p_has_cust_sex TINYINT, IN p_cust_sex VARCHAR(10),
  IN p_has_cust_remark TINYINT, IN p_cust_remark VARCHAR(255),
  IN p_has_vip_level TINYINT, IN p_vip_level VARCHAR(30)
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
CREATE PROCEDURE proc_order_list(IN p_keyword VARCHAR(100), IN p_status VARCHAR(30), IN p_start_date DATE, IN p_end_date DATE)
BEGIN
  SELECT order_id, cust_id, cust_name, cust_idcard, order_room_type AS room_type_name,
         room_no, order_create_time, order_re_checkin, expected_checkout_time,
         order_price AS room_rate, order_status AS status, order_status AS status_name,
         deposit, emp_id, pay_type, order_act_checkin, order_act_checkout
  FROM hotel_order
  WHERE (p_keyword IS NULL OR cust_name LIKE CONCAT('%', p_keyword, '%') OR cust_idcard LIKE CONCAT('%', p_keyword, '%') OR room_no LIKE CONCAT('%', p_keyword, '%'))
    AND (p_status IS NULL OR order_status = p_status)
    AND (p_start_date IS NULL OR DATE(order_create_time) >= p_start_date)
    AND (p_end_date IS NULL OR DATE(order_create_time) <= p_end_date)
  ORDER BY order_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_order_detail$$
CREATE PROCEDURE proc_order_detail(IN p_order_id INT)
BEGIN
  SELECT *, order_price AS room_rate, order_status AS status, order_status AS status_name
  FROM hotel_order
  WHERE order_id = p_order_id
  LIMIT 1;

  SELECT income_id AS payment_id, order_id, pay_type AS pay_method, emp_id,
         IF(deposit_back > 0, '退款', '收款') AS payment_type,
         income_amount AS amount, pay_time, remark
  FROM finance_income
  WHERE order_id = p_order_id
  ORDER BY income_id;

  SELECT rc.consume_id, rc.order_id, rc.room_no, rc.goods_id, g.goods_name,
         rc.consume_num, rc.consume_money / rc.consume_num AS unit_price,
         rc.consume_money, rc.consume_time
  FROM room_consume rc
  INNER JOIN shop_goods g ON g.goods_id = rc.goods_id
  WHERE rc.order_id = p_order_id
  ORDER BY rc.consume_id;
END$$

-- 修改订单基础信息。has 参数用于区分“不修改该字段”和“主动传空值”。
DROP PROCEDURE IF EXISTS proc_order_update$$
CREATE PROCEDURE proc_order_update(
  IN p_order_id INT,
  IN p_has_room_no TINYINT, IN p_room_no VARCHAR(20),
  IN p_has_expected_checkout_time TINYINT, IN p_expected_checkout_time DATETIME,
  IN p_has_order_price TINYINT, IN p_order_price DECIMAL(10, 2),
  IN p_has_deposit TINYINT, IN p_deposit DECIMAL(10, 2),
  IN p_has_order_status TINYINT, IN p_order_status VARCHAR(30)
)
BEGIN
  DECLARE v_old_room_no VARCHAR(20);
  DECLARE v_new_room_no VARCHAR(20);
  DECLARE v_status VARCHAR(30);

  SELECT room_no, order_status
    INTO v_old_room_no, v_status
  FROM hotel_order
  WHERE order_id = p_order_id
  LIMIT 1;

  SET v_new_room_no = IF(p_has_room_no = 1, p_room_no, v_old_room_no);

  UPDATE hotel_order
  SET room_no = IF(p_has_room_no = 1, p_room_no, room_no),
      expected_checkout_time = IF(p_has_expected_checkout_time = 1, p_expected_checkout_time, expected_checkout_time),
      order_price = IF(p_has_order_price = 1, IFNULL(p_order_price, 0), order_price),
      deposit = IF(p_has_deposit = 1, IFNULL(p_deposit, 0), deposit),
      order_status = IF(p_has_order_status = 1, p_order_status, order_status)
  WHERE order_id = p_order_id;

  IF p_has_room_no = 1 AND v_old_room_no IS NOT NULL AND (p_room_no IS NULL OR v_old_room_no <> p_room_no) THEN
    UPDATE room SET room_status = '空闲' WHERE room_no = v_old_room_no;
  END IF;

  IF p_has_room_no = 1 AND v_new_room_no IS NOT NULL AND (p_has_order_status = 0 OR p_order_status = '已入住' OR v_status = '已入住') THEN
    UPDATE room SET room_status = '已入住' WHERE room_no = v_new_room_no;
  END IF;

  IF p_has_order_status = 1 AND p_order_status = '取消' AND v_new_room_no IS NOT NULL THEN
    UPDATE room SET room_status = '空闲' WHERE room_no = v_new_room_no;
  END IF;

  CALL proc_order_detail(p_order_id);
END$$

-- 取消错误订单，并把关联房间恢复为空闲。
DROP PROCEDURE IF EXISTS proc_order_cancel$$
CREATE PROCEDURE proc_order_cancel(IN p_order_id INT)
BEGIN
  DECLARE v_room_no VARCHAR(20);

  SELECT room_no INTO v_room_no
  FROM hotel_order
  WHERE order_id = p_order_id
  LIMIT 1;

  UPDATE hotel_order
  SET order_status = '取消'
  WHERE order_id = p_order_id;

  IF v_room_no IS NOT NULL THEN
    UPDATE room SET room_status = '空闲' WHERE room_no = v_room_no;
  END IF;

  CALL proc_order_detail(p_order_id);
END$$

DROP PROCEDURE IF EXISTS proc_add_room_consume$$
CREATE PROCEDURE proc_add_room_consume(IN p_order_id INT, IN p_room_no VARCHAR(20), IN p_goods_id INT, IN p_consume_num INT)
BEGIN
  DECLARE v_price DECIMAL(10, 2);
  DECLARE v_room_no VARCHAR(20);
  DECLARE v_consume_id INT;

  SELECT goods_price INTO v_price FROM shop_goods WHERE goods_id = p_goods_id LIMIT 1;
  SELECT IFNULL(p_room_no, room_no) INTO v_room_no FROM hotel_order WHERE order_id = p_order_id LIMIT 1;

  INSERT INTO room_consume (order_id, room_no, goods_id, consume_num, consume_money)
  VALUES (p_order_id, v_room_no, p_goods_id, p_consume_num, v_price * p_consume_num);
  SET v_consume_id = LAST_INSERT_ID();

  SELECT rc.*, g.goods_name, rc.consume_money / rc.consume_num AS unit_price
  FROM room_consume rc
  INNER JOIN shop_goods g ON g.goods_id = rc.goods_id
  WHERE rc.consume_id = v_consume_id;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_list$$
CREATE PROCEDURE proc_room_consume_list(IN p_order_id INT)
BEGIN
  SELECT rc.*, g.goods_name, rc.consume_money / rc.consume_num AS unit_price
  FROM room_consume rc
  INNER JOIN shop_goods g ON g.goods_id = rc.goods_id
  WHERE p_order_id IS NULL OR rc.order_id = p_order_id
  ORDER BY rc.consume_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_update$$
CREATE PROCEDURE proc_room_consume_update(IN p_consume_id INT, IN p_has_consume_num TINYINT, IN p_consume_num INT, IN p_has_consume_money TINYINT, IN p_consume_money DECIMAL(10, 2))
BEGIN
  UPDATE room_consume
  SET consume_num = IF(p_has_consume_num = 1, p_consume_num, consume_num),
      consume_money = IF(p_has_consume_money = 1, p_consume_money, consume_money)
  WHERE consume_id = p_consume_id;

  SELECT *, consume_money / consume_num AS unit_price
  FROM room_consume
  WHERE consume_id = p_consume_id;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_delete$$
CREATE PROCEDURE proc_room_consume_delete(IN p_consume_id INT)
BEGIN
  DELETE FROM room_consume WHERE consume_id = p_consume_id;
  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_list$$
CREATE PROCEDURE proc_complaint_list(IN p_cust_id INT)
BEGIN
  SELECT comp_id, cust_id, cust_name, comp_desc, emp_id, res_desc, submit_time,
         IF(res_desc IS NULL OR res_desc = '', '待处理', '已处理') AS status
  FROM complaint
  WHERE p_cust_id IS NULL OR cust_id = p_cust_id
  ORDER BY comp_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_find_by_id$$
CREATE PROCEDURE proc_complaint_find_by_id(IN p_comp_id INT)
BEGIN
  SELECT *, IF(res_desc IS NULL OR res_desc = '', '待处理', '已处理') AS status
  FROM complaint
  WHERE comp_id = p_comp_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_create$$
CREATE PROCEDURE proc_complaint_create(IN p_cust_id INT, IN p_cust_name VARCHAR(50), IN p_comp_desc VARCHAR(255), IN p_emp_id INT, IN p_res_desc VARCHAR(255))
BEGIN
  DECLARE v_comp_id INT;
  INSERT INTO complaint (cust_id, cust_name, comp_desc, emp_id, res_desc, handle_time)
  VALUES (p_cust_id, p_cust_name, p_comp_desc, p_emp_id, p_res_desc, IF(p_res_desc IS NULL OR p_res_desc = '', NULL, NOW()));
  SET v_comp_id = LAST_INSERT_ID();
  CALL proc_complaint_find_by_id(v_comp_id);
END$$

DROP PROCEDURE IF EXISTS proc_complaint_handle$$
CREATE PROCEDURE proc_complaint_handle(IN p_comp_id INT, IN p_emp_id INT, IN p_res_desc VARCHAR(255))
BEGIN
  UPDATE complaint
  SET emp_id = p_emp_id,
      res_desc = p_res_desc,
      handle_time = NOW()
  WHERE comp_id = p_comp_id;
  CALL proc_complaint_find_by_id(p_comp_id);
END$$

DROP PROCEDURE IF EXISTS proc_repair_list$$
CREATE PROCEDURE proc_repair_list(IN p_keyword VARCHAR(100), IN p_room_no VARCHAR(20), IN p_status VARCHAR(30), IN p_category VARCHAR(30), IN p_priority VARCHAR(30), IN p_cust_id INT)
BEGIN
  SELECT repair_id, room_no, cust_name, repair_content AS fault_desc,
         repair_content AS fault_title, repair_emp_id, repair_status AS status_code,
         repair_status AS status_name, submit_time, start_time AS accept_time, finish_time
  FROM repair
  WHERE (p_keyword IS NULL OR repair_content LIKE CONCAT('%', p_keyword, '%') OR room_no LIKE CONCAT('%', p_keyword, '%') OR cust_name LIKE CONCAT('%', p_keyword, '%'))
    AND (p_room_no IS NULL OR room_no = p_room_no)
    AND (p_status IS NULL OR repair_status = p_status)
  ORDER BY repair_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_repair_find_by_id$$
CREATE PROCEDURE proc_repair_find_by_id(IN p_repair_id INT)
BEGIN
  SELECT repair_id, room_no, cust_name, repair_content AS fault_desc,
         repair_content AS fault_title, repair_emp_id, repair_status AS status_code,
         repair_status AS status_name, submit_time, start_time AS accept_time, finish_time
  FROM repair
  WHERE repair_id = p_repair_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_repair_create$$
CREATE PROCEDURE proc_repair_create(IN p_room_no VARCHAR(20), IN p_cust_id INT, IN p_reporter_emp_id INT, IN p_category_id INT, IN p_category VARCHAR(30), IN p_priority VARCHAR(30), IN p_fault_title VARCHAR(80), IN p_fault_desc VARCHAR(255), IN p_contact_phone VARCHAR(20), IN p_repair_emp_id INT)
BEGIN
  DECLARE v_repair_id INT;
  DECLARE v_cust_name VARCHAR(50);
  SELECT cust_name INTO v_cust_name FROM customer WHERE cust_id = p_cust_id LIMIT 1;
  INSERT INTO repair (room_no, cust_name, repair_content, repair_emp_id, repair_status)
  VALUES (p_room_no, v_cust_name, CONCAT(IFNULL(p_fault_title, ''), IF(p_fault_title IS NULL OR p_fault_title = '', '', '：'), p_fault_desc), p_repair_emp_id, '待处理');
  SET v_repair_id = LAST_INSERT_ID();
  CALL proc_repair_find_by_id(v_repair_id);
END$$

DROP PROCEDURE IF EXISTS proc_repair_handle$$
CREATE PROCEDURE proc_repair_handle(IN p_repair_id INT, IN p_status VARCHAR(30), IN p_repair_emp_id INT, IN p_result_desc VARCHAR(255))
BEGIN
  UPDATE repair
  SET repair_status = p_status,
      repair_emp_id = IFNULL(p_repair_emp_id, repair_emp_id),
      repair_content = IF(p_result_desc IS NULL OR p_result_desc = '', repair_content, CONCAT(repair_content, '；处理结果：', p_result_desc))
  WHERE repair_id = p_repair_id;
  CALL proc_repair_find_by_id(p_repair_id);
END$$

DROP PROCEDURE IF EXISTS proc_repair_update_remark$$
CREATE PROCEDURE proc_repair_update_remark(IN p_repair_id INT, IN p_remark VARCHAR(255))
BEGIN
  UPDATE repair
  SET repair_content = p_remark
  WHERE repair_id = p_repair_id;

  CALL proc_repair_find_by_id(p_repair_id);
END$$

DROP PROCEDURE IF EXISTS proc_clean_list$$
CREATE PROCEDURE proc_clean_list(
  IN p_keyword VARCHAR(100),
  IN p_room_no VARCHAR(20),
  IN p_status VARCHAR(30)
)
BEGIN
  SELECT cr.clean_id, cr.room_no, cr.emp_id, e.emp_name,
         cr.clean_time, cr.clean_status, cr.remark, r.room_status
  FROM clean_record cr
  LEFT JOIN employee e ON cr.emp_id = e.emp_id
  LEFT JOIN room r ON cr.room_no = r.room_no
  WHERE (p_keyword IS NULL
         OR cr.room_no LIKE CONCAT('%', p_keyword, '%')
         OR cr.remark LIKE CONCAT('%', p_keyword, '%')
         OR e.emp_name LIKE CONCAT('%', p_keyword, '%'))
    AND (p_room_no IS NULL OR cr.room_no = p_room_no)
    AND (p_status IS NULL OR cr.clean_status = p_status)
  ORDER BY cr.clean_status = '待二次清理' DESC, cr.clean_time DESC, cr.clean_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_clean_find_by_id$$
CREATE PROCEDURE proc_clean_find_by_id(IN p_clean_id INT)
BEGIN
  SELECT cr.clean_id, cr.room_no, cr.emp_id, e.emp_name,
         cr.clean_time, cr.clean_status, cr.remark, r.room_status
  FROM clean_record cr
  LEFT JOIN employee e ON cr.emp_id = e.emp_id
  LEFT JOIN room r ON cr.room_no = r.room_no
  WHERE cr.clean_id = p_clean_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_clean_create$$
CREATE PROCEDURE proc_clean_create(
  IN p_room_no VARCHAR(20),
  IN p_emp_id INT,
  IN p_clean_status VARCHAR(30),
  IN p_remark VARCHAR(255)
)
BEGIN
  DECLARE v_clean_id INT;

  INSERT INTO clean_record
    (room_no, emp_id, clean_status, remark)
  VALUES
    (p_room_no, p_emp_id, IFNULL(p_clean_status, '待二次清理'), p_remark);

  SET v_clean_id = LAST_INSERT_ID();
  CALL proc_clean_find_by_id(v_clean_id);
END$$

DROP PROCEDURE IF EXISTS proc_clean_resolve$$
CREATE PROCEDURE proc_clean_resolve(
  IN p_clean_id INT,
  IN p_emp_id INT,
  IN p_remark VARCHAR(255)
)
BEGIN
  UPDATE clean_record
  SET clean_status = '已打扫',
      emp_id = IFNULL(p_emp_id, emp_id),
      clean_time = CURRENT_TIMESTAMP,
      remark = IF(p_remark IS NULL OR p_remark = '', remark, p_remark)
  WHERE clean_id = p_clean_id;

  CALL proc_clean_find_by_id(p_clean_id);
END$$

DROP PROCEDURE IF EXISTS proc_clean_update_remark$$
CREATE PROCEDURE proc_clean_update_remark(IN p_clean_id INT, IN p_remark VARCHAR(255))
BEGIN
  UPDATE clean_record
  SET remark = p_remark
  WHERE clean_id = p_clean_id;

  CALL proc_clean_find_by_id(p_clean_id);
END$$

DROP PROCEDURE IF EXISTS proc_log_list$$
CREATE PROCEDURE proc_log_list(
  IN p_keyword VARCHAR(100),
  IN p_operate_type VARCHAR(30),
  IN p_emp_id INT
)
BEGIN
  SELECT l.log_id, l.emp_id, e.emp_name, e.emp_account,
         l.operate_type, l.operate_content, l.operate_time, l.ip_addr
  FROM sys_log l
  LEFT JOIN employee e ON l.emp_id = e.emp_id
  WHERE (p_keyword IS NULL
         OR l.operate_type LIKE CONCAT('%', p_keyword, '%')
         OR l.operate_content LIKE CONCAT('%', p_keyword, '%')
         OR l.ip_addr LIKE CONCAT('%', p_keyword, '%')
         OR e.emp_name LIKE CONCAT('%', p_keyword, '%')
         OR e.emp_account LIKE CONCAT('%', p_keyword, '%'))
    AND (p_operate_type IS NULL OR l.operate_type = p_operate_type)
    AND (p_emp_id IS NULL OR l.emp_id = p_emp_id)
  ORDER BY l.operate_time DESC, l.log_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_log_create$$
CREATE PROCEDURE proc_log_create(
  IN p_emp_id INT,
  IN p_operate_type VARCHAR(30),
  IN p_operate_content VARCHAR(255),
  IN p_ip_addr VARCHAR(50)
)
BEGIN
  DECLARE v_log_id INT;

  INSERT INTO sys_log
    (emp_id, operate_type, operate_content, operate_time, ip_addr)
  VALUES
    (p_emp_id, p_operate_type, p_operate_content, CURRENT_TIMESTAMP, p_ip_addr);

  SET v_log_id = LAST_INSERT_ID();

  SELECT l.log_id, l.emp_id, e.emp_name, e.emp_account,
         l.operate_type, l.operate_content, l.operate_time, l.ip_addr
  FROM sys_log l
  LEFT JOIN employee e ON l.emp_id = e.emp_id
  WHERE l.log_id = v_log_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_overview$$
CREATE PROCEDURE proc_dashboard_overview(IN p_stat_date DATE)
BEGIN
  SELECT p_stat_date AS date,
         (SELECT COUNT(*) FROM hotel_order WHERE DATE(order_act_checkin) = p_stat_date) AS todayCheckins,
         (SELECT COUNT(*) FROM hotel_order WHERE DATE(order_act_checkout) = p_stat_date) AS todayCheckouts,
         (SELECT COUNT(*) FROM room WHERE room_status = '空闲') AS availableRooms,
         (SELECT COUNT(*) FROM room) AS totalRooms,
         (SELECT COUNT(*) FROM complaint WHERE res_desc IS NULL OR res_desc = '') AS pendingComplaints,
         (SELECT IFNULL(SUM(income_amount - deposit_back), 0) FROM finance_income WHERE DATE(pay_time) = p_stat_date) AS todayRevenue;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_room_status$$
CREATE PROCEDURE proc_dashboard_room_status()
BEGIN
  SELECT room_status, COUNT(room_no) AS count
  FROM room
  GROUP BY room_status
  ORDER BY room_status;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_revenue$$
CREATE PROCEDURE proc_dashboard_revenue(IN p_start_date DATE, IN p_end_date DATE)
BEGIN
  SELECT DATE(pay_time) AS date, IFNULL(SUM(income_amount - deposit_back), 0) AS amount
  FROM finance_income
  WHERE (p_start_date IS NULL OR DATE(pay_time) >= p_start_date)
    AND (p_end_date IS NULL OR DATE(pay_time) <= p_end_date)
  GROUP BY DATE(pay_time)
  ORDER BY DATE(pay_time);
END$$

DELIMITER ;
