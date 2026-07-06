SET NAMES utf8mb4;

DELIMITER $$

DROP PROCEDURE IF EXISTS proc_check_in$$
CREATE PROCEDURE proc_check_in(
  IN p_cust_name VARCHAR(50),
  IN p_cust_sex VARCHAR(2),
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
  DECLARE v_type_id INT;
  DECLARE v_room_status VARCHAR(30);
  DECLARE v_room_rate DECIMAL(10, 2) DEFAULT 0.00;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT r.type_id, r.status_code
    INTO v_type_id, v_room_status
  FROM room r
  WHERE r.room_no = p_room_no
  FOR UPDATE;

  IF v_room_status IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '房间不存在';
  END IF;

  IF v_room_status <> 'available' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '该房间不可入住，状态非空闲';
  END IF;

  SET v_room_rate = IFNULL((
    SELECT price_amount
    FROM room_type_price
    WHERE type_id = v_type_id
      AND price_kind = '平日'
      AND effective_from <= DATE(p_checkin_time)
      AND (effective_to IS NULL OR effective_to >= DATE(p_checkin_time))
    ORDER BY effective_from DESC
    LIMIT 1
  ), 0.00);

  SET v_cust_id = (
    SELECT cust_id
    FROM customer
    WHERE cust_idcard = p_cust_idcard
    LIMIT 1
  );

  IF v_cust_id IS NULL THEN
    INSERT INTO customer (
      vip_id, cust_name, cust_age, cust_phone, cust_idcard, cust_sex
    ) VALUES (
      (SELECT vip_id FROM vip_level WHERE vip_name = '普通' LIMIT 1),
      p_cust_name, p_cust_age, p_cust_phone, p_cust_idcard, p_cust_sex
    );

    SET v_cust_id = LAST_INSERT_ID();
  ELSE
    UPDATE customer
    SET cust_name = p_cust_name,
        cust_age = p_cust_age,
        cust_phone = p_cust_phone,
        cust_sex = p_cust_sex
    WHERE cust_id = v_cust_id;
  END IF;

  INSERT INTO hotel_order (
    cust_id, type_id, room_no, status_code, order_re_checkin,
    expected_checkout_time, room_rate, deposit, emp_id, pay_method_id,
    order_act_checkin
  ) VALUES (
    v_cust_id, v_type_id, p_room_no, 'living', p_checkin_time,
    p_checkout_time, v_room_rate, IFNULL(p_deposit, 0), p_emp_id,
    (SELECT method_id FROM payment_method WHERE method_code = 'cash' LIMIT 1),
    p_checkin_time
  );

  SET v_order_id = LAST_INSERT_ID();

  IF IFNULL(p_deposit, 0) > 0 THEN
    INSERT INTO payment (order_id, method_id, emp_id, payment_type, amount, remark)
    VALUES (
      v_order_id,
      (SELECT method_id FROM payment_method WHERE method_code = 'cash' LIMIT 1),
      p_emp_id,
      '收款',
      p_deposit,
      '入住收取押金'
    );
  END IF;

  COMMIT;

  SELECT v_order_id AS new_order_id;
END$$

DROP PROCEDURE IF EXISTS proc_check_out$$
CREATE PROCEDURE proc_check_out(
  IN p_order_id INT,
  IN p_real_checkout DATETIME,
  IN p_emp_id INT
)
BEGIN
  DECLARE v_room_no VARCHAR(20);
  DECLARE v_deposit DECIMAL(10, 2);
  DECLARE v_room_rate DECIMAL(10, 2);
  DECLARE v_checkin_time DATETIME;
  DECLARE v_nights INT DEFAULT 1;
  DECLARE v_room_fee DECIMAL(10, 2);
  DECLARE v_consume_total DECIMAL(10, 2) DEFAULT 0;
  DECLARE v_charge_total DECIMAL(10, 2) DEFAULT 0;
  DECLARE v_total_cost DECIMAL(10, 2);
  DECLARE v_refund_deposit DECIMAL(10, 2);
  DECLARE v_status_code VARCHAR(30);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT room_no, deposit, room_rate, order_act_checkin, status_code
    INTO v_room_no, v_deposit, v_room_rate, v_checkin_time, v_status_code
  FROM hotel_order
  WHERE order_id = p_order_id
  FOR UPDATE;

  IF v_status_code <> 'living' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '当前订单未入住，无法退房';
  END IF;

  SET v_nights = GREATEST(1, TIMESTAMPDIFF(DAY, DATE(v_checkin_time), DATE(p_real_checkout)));
  SET v_room_fee = v_room_rate * v_nights;

  SELECT IFNULL(SUM(consume_num * unit_price), 0)
    INTO v_consume_total
  FROM room_consume
  WHERE order_id = p_order_id;

  SELECT IFNULL(SUM(quantity * unit_price), 0)
    INTO v_charge_total
  FROM order_charge
  WHERE order_id = p_order_id;

  SET v_total_cost = v_room_fee + v_consume_total + v_charge_total;
  SET v_refund_deposit = v_deposit - v_total_cost;

  INSERT INTO order_charge (
    order_id, charge_type_id, charge_name, quantity, unit_price, remark
  ) VALUES (
    p_order_id,
    (SELECT charge_type_id FROM charge_type WHERE charge_code = 'room_fee' LIMIT 1),
    '房费',
    v_nights,
    v_room_rate,
    '退房自动计费'
  );

  UPDATE hotel_order
  SET status_code = 'checked_out',
      order_act_checkout = p_real_checkout
  WHERE order_id = p_order_id;

  INSERT INTO payment (order_id, method_id, emp_id, payment_type, amount, remark)
  VALUES (
    p_order_id,
    (SELECT method_id FROM payment_method WHERE method_code = 'cash' LIMIT 1),
    p_emp_id,
    '收款',
    GREATEST(v_total_cost - v_deposit, 0),
    CONCAT('退房结算，应收', v_total_cost, '元')
  );

  IF v_refund_deposit > 0 THEN
    INSERT INTO payment (order_id, method_id, emp_id, payment_type, amount, remark)
    VALUES (
      p_order_id,
      (SELECT method_id FROM payment_method WHERE method_code = 'cash' LIMIT 1),
      p_emp_id,
      '退款',
      v_refund_deposit,
      '退房退还押金'
    );
  END IF;

  COMMIT;

  SELECT
    v_room_fee AS room_fee,
    v_consume_total AS room_consume_fee,
    v_charge_total AS extra_fee,
    v_total_cost AS total_cost,
    v_refund_deposit AS refund_deposit;
END$$

DROP PROCEDURE IF EXISTS proc_add_room_consume$$
CREATE PROCEDURE proc_add_room_consume(
  IN p_order_id INT,
  IN p_room_no VARCHAR(20),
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
  WHERE goods_id = p_goods_id
  FOR UPDATE;

  IF v_stock < p_num THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '商品库存不足';
  END IF;

  SET v_sub_total = v_price * p_num;

  INSERT INTO room_consume (order_id, goods_id, consume_num, unit_price)
  VALUES (p_order_id, p_goods_id, p_num, v_price);

  COMMIT;

  SELECT v_sub_total AS single_consume_money;
END$$

DROP PROCEDURE IF EXISTS proc_employee_find_by_account$$
CREATE PROCEDURE proc_employee_find_by_account(
  IN p_account VARCHAR(50)
)
BEGIN
  SELECT e.emp_id, e.emp_name, r.role_name AS emp_post, e.emp_phone,
         e.emp_account, e.emp_pwd, e.emp_status
  FROM employee e
  INNER JOIN employee_role r ON r.role_id = e.role_id
  WHERE e.emp_account = p_account
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_room_list$$
CREATE PROCEDURE proc_room_list(
  IN p_keyword VARCHAR(100),
  IN p_status VARCHAR(30),
  IN p_floor INT
)
BEGIN
  SELECT r.room_no,
         rt.type_name AS room_type,
         rs.status_name AS room_status,
         r.floor,
         r.room_area,
         IFNULL(r.price_override, IFNULL(rtp.price_amount, 0)) AS room_price,
         r.room_facility,
         r.wifi,
         r.fault_desc,
         r.clean_emp_id
  FROM room r
  INNER JOIN room_type rt ON rt.type_id = r.type_id
  INNER JOIN room_status rs ON rs.status_code = r.status_code
  LEFT JOIN room_type_price rtp
    ON rtp.type_id = rt.type_id
   AND rtp.price_kind = '平日'
   AND rtp.effective_to IS NULL
  WHERE (p_keyword IS NULL OR p_keyword = '' OR r.room_no LIKE CONCAT('%', p_keyword, '%') OR rt.type_name LIKE CONCAT('%', p_keyword, '%'))
    AND (p_status IS NULL OR p_status = '' OR r.status_code = p_status OR rs.status_name = p_status)
    AND (p_floor IS NULL OR r.floor = p_floor)
  ORDER BY r.room_no;
END$$

DROP PROCEDURE IF EXISTS proc_room_find_by_no$$
CREATE PROCEDURE proc_room_find_by_no(
  IN p_room_no VARCHAR(20)
)
BEGIN
  SELECT r.room_no,
         rt.type_name AS room_type,
         rs.status_name AS room_status,
         r.floor,
         r.room_area,
         IFNULL(r.price_override, IFNULL(rtp.price_amount, 0)) AS room_price,
         r.room_facility,
         r.wifi,
         r.use_start_time,
         r.use_end_time,
         r.fault_desc,
         r.clean_emp_id
  FROM room r
  INNER JOIN room_type rt ON rt.type_id = r.type_id
  INNER JOIN room_status rs ON rs.status_code = r.status_code
  LEFT JOIN room_type_price rtp
    ON rtp.type_id = rt.type_id
   AND rtp.price_kind = '平日'
   AND rtp.effective_to IS NULL
  WHERE r.room_no = p_room_no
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
  DECLARE v_type_id INT;
  DECLARE v_status_code VARCHAR(30);

  SET v_type_id = (SELECT type_id FROM room_type WHERE type_name = p_room_type LIMIT 1);
  SET v_status_code = IFNULL((
    SELECT status_code FROM room_status
    WHERE status_code = p_room_status OR status_name = p_room_status
    LIMIT 1
  ), 'available');

  IF v_type_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '房型不存在';
  END IF;

  INSERT INTO room (
    room_no, type_id, status_code, floor, room_area, price_override, room_facility,
    wifi, use_start_time, fault_desc, clean_emp_id
  ) VALUES (
    p_room_no, v_type_id, v_status_code, p_floor, p_room_area, p_room_price, p_room_facility,
    p_wifi, p_use_start_time, p_fault_desc, p_clean_emp_id
  );

  CALL proc_room_find_by_no(p_room_no);
END$$

DROP PROCEDURE IF EXISTS proc_room_update$$
CREATE PROCEDURE proc_room_update(
  IN p_room_no VARCHAR(20),
  IN p_has_room_type TINYINT,
  IN p_room_type VARCHAR(50),
  IN p_has_room_status TINYINT,
  IN p_room_status VARCHAR(30),
  IN p_has_floor TINYINT,
  IN p_floor INT,
  IN p_has_room_area TINYINT,
  IN p_room_area DECIMAL(8, 2),
  IN p_has_room_price TINYINT,
  IN p_room_price DECIMAL(10, 2),
  IN p_has_room_facility TINYINT,
  IN p_room_facility VARCHAR(255),
  IN p_has_wifi TINYINT,
  IN p_wifi VARCHAR(80),
  IN p_has_use_start_time TINYINT,
  IN p_use_start_time DATE,
  IN p_has_use_end_time TINYINT,
  IN p_use_end_time DATE,
  IN p_has_fault_desc TINYINT,
  IN p_fault_desc VARCHAR(255),
  IN p_has_clean_emp_id TINYINT,
  IN p_clean_emp_id INT
)
BEGIN
  DECLARE v_type_id INT;
  DECLARE v_status_code VARCHAR(30);

  SET v_type_id = IF(p_has_room_type = 1, (SELECT type_id FROM room_type WHERE type_name = p_room_type LIMIT 1), NULL);
  SET v_status_code = IF(p_has_room_status = 1, (
    SELECT status_code FROM room_status
    WHERE status_code = p_room_status OR status_name = p_room_status
    LIMIT 1
  ), NULL);

  UPDATE room
  SET type_id = IF(p_has_room_type = 1, v_type_id, type_id),
      status_code = IF(p_has_room_status = 1, v_status_code, status_code),
      floor = IF(p_has_floor = 1, p_floor, floor),
      room_area = IF(p_has_room_area = 1, p_room_area, room_area),
      price_override = IF(p_has_room_price = 1, p_room_price, price_override),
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
CREATE PROCEDURE proc_room_delete(
  IN p_room_no VARCHAR(20)
)
BEGIN
  DELETE FROM room
  WHERE room_no = p_room_no;

  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_customer_list$$
CREATE PROCEDURE proc_customer_list(
  IN p_keyword VARCHAR(100)
)
BEGIN
  SELECT c.cust_id, c.cust_name, c.cust_age, c.cust_phone, c.cust_idcard,
         NULL AS reserve_room_type,
         living.room_no AS live_room_no,
         living.order_act_checkin AS checkin_time,
         living.order_act_checkout AS checkout_time,
         c.cust_sex, c.cust_remark, v.vip_name AS vip_level, c.create_time
  FROM customer c
  INNER JOIN vip_level v ON v.vip_id = c.vip_id
  LEFT JOIN hotel_order living
    ON living.cust_id = c.cust_id
   AND living.status_code = 'living'
  WHERE p_keyword IS NULL OR p_keyword = ''
     OR c.cust_name LIKE CONCAT('%', p_keyword, '%')
     OR c.cust_phone LIKE CONCAT('%', p_keyword, '%')
     OR c.cust_idcard LIKE CONCAT('%', p_keyword, '%')
  ORDER BY c.cust_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_customer_find_by_id$$
CREATE PROCEDURE proc_customer_find_by_id(
  IN p_cust_id INT
)
BEGIN
  SELECT c.cust_id, c.cust_name, c.cust_age, c.cust_phone, c.cust_idcard,
         NULL AS reserve_room_type,
         living.room_no AS live_room_no,
         living.order_act_checkin AS checkin_time,
         living.order_act_checkout AS checkout_time,
         c.cust_sex, c.cust_remark, v.vip_name AS vip_level, c.create_time
  FROM customer c
  INNER JOIN vip_level v ON v.vip_id = c.vip_id
  LEFT JOIN hotel_order living
    ON living.cust_id = c.cust_id
   AND living.status_code = 'living'
  WHERE c.cust_id = p_cust_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_customer_create$$
CREATE PROCEDURE proc_customer_create(
  IN p_cust_name VARCHAR(50),
  IN p_cust_age INT,
  IN p_cust_phone VARCHAR(20),
  IN p_cust_idcard VARCHAR(18),
  IN p_reserve_room_type VARCHAR(50),
  IN p_live_room_no VARCHAR(20),
  IN p_checkin_time DATETIME,
  IN p_checkout_time DATETIME,
  IN p_cust_sex VARCHAR(2),
  IN p_cust_remark VARCHAR(255),
  IN p_vip_level VARCHAR(30)
)
BEGIN
  DECLARE v_cust_id INT;
  DECLARE v_vip_id INT;

  SET v_vip_id = IFNULL((
    SELECT vip_id FROM vip_level WHERE vip_name = IFNULL(p_vip_level, '普通') LIMIT 1
  ), (SELECT vip_id FROM vip_level WHERE vip_name = '普通' LIMIT 1));

  INSERT INTO customer (
    vip_id, cust_name, cust_age, cust_phone, cust_idcard, cust_sex, cust_remark
  ) VALUES (
    v_vip_id, p_cust_name, p_cust_age, p_cust_phone, p_cust_idcard, p_cust_sex, p_cust_remark
  );

  SET v_cust_id = LAST_INSERT_ID();
  CALL proc_customer_find_by_id(v_cust_id);
END$$

DROP PROCEDURE IF EXISTS proc_customer_update$$
CREATE PROCEDURE proc_customer_update(
  IN p_cust_id INT,
  IN p_has_cust_name TINYINT,
  IN p_cust_name VARCHAR(50),
  IN p_has_cust_age TINYINT,
  IN p_cust_age INT,
  IN p_has_cust_phone TINYINT,
  IN p_cust_phone VARCHAR(20),
  IN p_has_cust_idcard TINYINT,
  IN p_cust_idcard VARCHAR(18),
  IN p_has_reserve_room_type TINYINT,
  IN p_reserve_room_type VARCHAR(50),
  IN p_has_live_room_no TINYINT,
  IN p_live_room_no VARCHAR(20),
  IN p_has_checkin_time TINYINT,
  IN p_checkin_time DATETIME,
  IN p_has_checkout_time TINYINT,
  IN p_checkout_time DATETIME,
  IN p_has_cust_sex TINYINT,
  IN p_cust_sex VARCHAR(2),
  IN p_has_cust_remark TINYINT,
  IN p_cust_remark VARCHAR(255),
  IN p_has_vip_level TINYINT,
  IN p_vip_level VARCHAR(30)
)
BEGIN
  UPDATE customer
  SET cust_name = IF(p_has_cust_name = 1, p_cust_name, cust_name),
      cust_age = IF(p_has_cust_age = 1, p_cust_age, cust_age),
      cust_phone = IF(p_has_cust_phone = 1, p_cust_phone, cust_phone),
      cust_idcard = IF(p_has_cust_idcard = 1, p_cust_idcard, cust_idcard),
      cust_sex = IF(p_has_cust_sex = 1, p_cust_sex, cust_sex),
      cust_remark = IF(p_has_cust_remark = 1, p_cust_remark, cust_remark),
      vip_id = IF(
        p_has_vip_level = 1,
        (SELECT vip_id FROM vip_level WHERE vip_name = p_vip_level LIMIT 1),
        vip_id
      )
  WHERE cust_id = p_cust_id;

  CALL proc_customer_find_by_id(p_cust_id);
END$$

DROP PROCEDURE IF EXISTS proc_order_list$$
CREATE PROCEDURE proc_order_list(
  IN p_keyword VARCHAR(100),
  IN p_status VARCHAR(30),
  IN p_start_date DATE,
  IN p_end_date DATE
)
BEGIN
  SELECT o.order_id, o.cust_id, c.cust_name, c.cust_idcard,
         c.cust_phone, rt.type_name AS order_room_type,
         o.room_no, os.status_name AS order_status,
         o.order_create_time, o.order_re_checkin, o.expected_checkout_time,
         o.room_rate AS order_price, o.deposit, e.emp_name,
         pm.method_name AS pay_type, o.order_act_checkin, o.order_act_checkout,
         rs.status_name AS room_status
  FROM hotel_order o
  INNER JOIN customer c ON c.cust_id = o.cust_id
  INNER JOIN room_type rt ON rt.type_id = o.type_id
  INNER JOIN order_status os ON os.status_code = o.status_code
  LEFT JOIN room r ON r.room_no = o.room_no
  LEFT JOIN room_status rs ON rs.status_code = r.status_code
  LEFT JOIN employee e ON e.emp_id = o.emp_id
  LEFT JOIN payment_method pm ON pm.method_id = o.pay_method_id
  WHERE (p_keyword IS NULL OR p_keyword = ''
         OR CAST(o.order_id AS CHAR) LIKE CONCAT('%', p_keyword, '%')
         OR c.cust_name LIKE CONCAT('%', p_keyword, '%')
         OR c.cust_phone LIKE CONCAT('%', p_keyword, '%')
         OR o.room_no LIKE CONCAT('%', p_keyword, '%'))
    AND (p_status IS NULL OR p_status = '' OR o.status_code = p_status OR os.status_name = p_status)
    AND (p_start_date IS NULL OR DATE(o.order_create_time) >= p_start_date)
    AND (p_end_date IS NULL OR DATE(o.order_create_time) <= p_end_date)
  ORDER BY o.order_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_order_detail$$
CREATE PROCEDURE proc_order_detail(
  IN p_order_id INT
)
BEGIN
  SELECT o.order_id, o.cust_id, c.cust_name, c.cust_idcard,
         c.cust_phone, c.cust_sex, v.vip_name AS vip_level,
         rt.type_name AS order_room_type, o.room_no,
         os.status_name AS order_status, o.order_create_time,
         o.order_re_checkin, o.expected_checkout_time,
         o.room_rate AS order_price, o.deposit,
         o.order_act_checkin, o.order_act_checkout,
         rs.status_name AS room_status
  FROM hotel_order o
  INNER JOIN customer c ON c.cust_id = o.cust_id
  INNER JOIN vip_level v ON v.vip_id = c.vip_id
  INNER JOIN room_type rt ON rt.type_id = o.type_id
  INNER JOIN order_status os ON os.status_code = o.status_code
  LEFT JOIN room r ON r.room_no = o.room_no
  LEFT JOIN room_status rs ON rs.status_code = r.status_code
  WHERE o.order_id = p_order_id
  LIMIT 1;

  SELECT p.payment_id AS income_id,
         p.order_id,
         IF(p.payment_type = '退款', -p.amount, p.amount) AS income_amount,
         p.payment_type AS income_source,
         pm.method_name AS pay_type,
         p.pay_time,
         p.emp_id,
         0 AS deposit,
         IF(p.payment_type = '退款', p.amount, 0) AS deposit_back,
         p.remark
  FROM payment p
  INNER JOIN payment_method pm ON pm.method_id = p.method_id
  WHERE p.order_id = p_order_id
  ORDER BY p.payment_id;

  SELECT rc.*,
         (rc.consume_num * rc.unit_price) AS consume_money,
         sg.goods_name,
         sg.goods_unit
  FROM room_consume rc
  LEFT JOIN shop_goods sg ON sg.goods_id = rc.goods_id
  WHERE rc.order_id = p_order_id
  ORDER BY rc.consume_id;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_list$$
CREATE PROCEDURE proc_room_consume_list(
  IN p_order_id INT
)
BEGIN
  SELECT rc.*,
         (rc.consume_num * rc.unit_price) AS consume_money,
         o.room_no,
         sg.goods_name,
         sg.goods_price,
         sg.goods_unit,
         sg.goods_stock
  FROM room_consume rc
  INNER JOIN hotel_order o ON o.order_id = rc.order_id
  LEFT JOIN shop_goods sg ON sg.goods_id = rc.goods_id
  WHERE p_order_id IS NULL OR rc.order_id = p_order_id
  ORDER BY rc.consume_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_update$$
CREATE PROCEDURE proc_room_consume_update(
  IN p_consume_id INT,
  IN p_has_consume_num TINYINT,
  IN p_consume_num INT,
  IN p_has_consume_money TINYINT,
  IN p_consume_money DECIMAL(10, 2)
)
BEGIN
  IF p_has_consume_num = 1 AND p_consume_num <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '消费数量必须大于 0';
  END IF;

  IF p_has_consume_money = 1 AND p_consume_money < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '消费金额不能小于 0';
  END IF;

  UPDATE room_consume
  SET consume_num = IF(p_has_consume_num = 1, p_consume_num, consume_num),
      unit_price = IF(
        p_has_consume_money = 1,
        p_consume_money / IF(p_has_consume_num = 1, p_consume_num, consume_num),
        unit_price
      )
  WHERE consume_id = p_consume_id;

  SELECT *,
         (consume_num * unit_price) AS consume_money
  FROM room_consume
  WHERE consume_id = p_consume_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_room_consume_delete$$
CREATE PROCEDURE proc_room_consume_delete(
  IN p_consume_id INT
)
BEGIN
  DELETE FROM room_consume
  WHERE consume_id = p_consume_id;

  SELECT ROW_COUNT() AS affectedRows;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_list$$
CREATE PROCEDURE proc_complaint_list(
  IN p_cust_id INT
)
BEGIN
  SELECT co.comp_id, co.cust_id, c.cust_name, co.comp_desc,
         co.emp_id, co.res_desc, co.submit_time,
         cs.status_name AS status
  FROM complaint co
  LEFT JOIN customer c ON c.cust_id = co.cust_id
  INNER JOIN complaint_status cs ON cs.status_code = co.status_code
  WHERE p_cust_id IS NULL OR co.cust_id = p_cust_id
  ORDER BY co.comp_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_find_by_id$$
CREATE PROCEDURE proc_complaint_find_by_id(
  IN p_comp_id INT
)
BEGIN
  SELECT co.*, c.cust_name, cs.status_name AS status
  FROM complaint co
  LEFT JOIN customer c ON c.cust_id = co.cust_id
  INNER JOIN complaint_status cs ON cs.status_code = co.status_code
  WHERE co.comp_id = p_comp_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_complaint_create$$
CREATE PROCEDURE proc_complaint_create(
  IN p_cust_id INT,
  IN p_cust_name VARCHAR(50),
  IN p_comp_desc VARCHAR(255),
  IN p_emp_id INT,
  IN p_res_desc VARCHAR(255)
)
BEGIN
  DECLARE v_comp_id INT;

  INSERT INTO complaint (cust_id, status_code, comp_desc, emp_id, res_desc, handle_time)
  VALUES (
    p_cust_id,
    IF(p_res_desc IS NULL OR p_res_desc = '', 'pending', 'resolved'),
    p_comp_desc,
    p_emp_id,
    p_res_desc,
    IF(p_res_desc IS NULL OR p_res_desc = '', NULL, NOW())
  );

  SET v_comp_id = LAST_INSERT_ID();
  CALL proc_complaint_find_by_id(v_comp_id);
END$$

DROP PROCEDURE IF EXISTS proc_complaint_handle$$
CREATE PROCEDURE proc_complaint_handle(
  IN p_comp_id INT,
  IN p_emp_id INT,
  IN p_res_desc VARCHAR(255)
)
BEGIN
  UPDATE complaint
  SET emp_id = p_emp_id,
      res_desc = p_res_desc,
      status_code = 'resolved',
      handle_time = NOW()
  WHERE comp_id = p_comp_id;

  CALL proc_complaint_find_by_id(p_comp_id);
END$$

DROP PROCEDURE IF EXISTS proc_repair_list$$
CREATE PROCEDURE proc_repair_list(
  IN p_keyword VARCHAR(100),
  IN p_room_no VARCHAR(20),
  IN p_status_code VARCHAR(30),
  IN p_category_code VARCHAR(30),
  IN p_priority_code VARCHAR(30),
  IN p_cust_id INT
)
BEGIN
  SELECT r.repair_id, r.room_no, r.cust_id, c.cust_name,
         r.reporter_emp_id, reporter.emp_name AS reporter_name,
         r.category_id, rc.category_code, rc.category_name,
         r.priority_code, rp.priority_name,
         r.status_code, rs.status_name,
         r.fault_title, r.fault_desc, r.contact_phone,
         r.repair_emp_id, repairer.emp_name AS repair_emp_name,
         r.result_desc, r.submit_time, r.accept_time, r.finish_time
  FROM repair r
  INNER JOIN repair_category rc ON rc.category_id = r.category_id
  INNER JOIN repair_priority rp ON rp.priority_code = r.priority_code
  INNER JOIN repair_status rs ON rs.status_code = r.status_code
  LEFT JOIN customer c ON c.cust_id = r.cust_id
  LEFT JOIN employee reporter ON reporter.emp_id = r.reporter_emp_id
  LEFT JOIN employee repairer ON repairer.emp_id = r.repair_emp_id
  WHERE (p_keyword IS NULL
         OR r.room_no LIKE CONCAT('%', p_keyword, '%')
         OR r.fault_title LIKE CONCAT('%', p_keyword, '%')
         OR r.fault_desc LIKE CONCAT('%', p_keyword, '%'))
    AND (p_room_no IS NULL OR r.room_no = p_room_no)
    AND (p_status_code IS NULL OR r.status_code = p_status_code OR rs.status_name = p_status_code)
    AND (p_category_code IS NULL OR rc.category_code = p_category_code OR rc.category_name = p_category_code)
    AND (p_priority_code IS NULL OR r.priority_code = p_priority_code OR rp.priority_name = p_priority_code)
    AND (p_cust_id IS NULL OR r.cust_id = p_cust_id)
  ORDER BY r.repair_id DESC;
END$$

DROP PROCEDURE IF EXISTS proc_repair_find_by_id$$
CREATE PROCEDURE proc_repair_find_by_id(
  IN p_repair_id INT
)
BEGIN
  SELECT r.repair_id, r.room_no, r.cust_id, c.cust_name,
         r.reporter_emp_id, reporter.emp_name AS reporter_name,
         r.category_id, rc.category_code, rc.category_name,
         r.priority_code, rp.priority_name,
         r.status_code, rs.status_name,
         r.fault_title, r.fault_desc, r.contact_phone,
         r.repair_emp_id, repairer.emp_name AS repair_emp_name,
         r.result_desc, r.submit_time, r.accept_time, r.finish_time
  FROM repair r
  INNER JOIN repair_category rc ON rc.category_id = r.category_id
  INNER JOIN repair_priority rp ON rp.priority_code = r.priority_code
  INNER JOIN repair_status rs ON rs.status_code = r.status_code
  LEFT JOIN customer c ON c.cust_id = r.cust_id
  LEFT JOIN employee reporter ON reporter.emp_id = r.reporter_emp_id
  LEFT JOIN employee repairer ON repairer.emp_id = r.repair_emp_id
  WHERE r.repair_id = p_repair_id
  LIMIT 1;
END$$

DROP PROCEDURE IF EXISTS proc_repair_create$$
CREATE PROCEDURE proc_repair_create(
  IN p_room_no VARCHAR(20),
  IN p_cust_id INT,
  IN p_reporter_emp_id INT,
  IN p_category_id INT,
  IN p_category_code VARCHAR(30),
  IN p_priority_code VARCHAR(30),
  IN p_fault_title VARCHAR(80),
  IN p_fault_desc VARCHAR(255),
  IN p_contact_phone VARCHAR(20),
  IN p_repair_emp_id INT
)
BEGIN
  DECLARE v_repair_id INT;
  DECLARE v_category_id INT;
  DECLARE v_priority_code VARCHAR(30);

  SET v_category_id = (
    SELECT category_id
    FROM repair_category
    WHERE category_id = p_category_id
       OR category_code = p_category_code
       OR category_name = p_category_code
    LIMIT 1
  );

  SET v_priority_code = (
    SELECT priority_code
    FROM repair_priority
    WHERE priority_code = IFNULL(p_priority_code, 'normal')
       OR priority_name = IFNULL(p_priority_code, 'normal')
    LIMIT 1
  );

  IF v_category_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '故障分类不存在';
  END IF;

  IF v_priority_code IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '报修优先级不存在';
  END IF;

  INSERT INTO repair (
    room_no, cust_id, reporter_emp_id, category_id, priority_code,
    status_code, fault_title, fault_desc, contact_phone, repair_emp_id
  )
  VALUES (
    p_room_no, p_cust_id, p_reporter_emp_id, v_category_id, v_priority_code,
    'pending', p_fault_title, p_fault_desc, p_contact_phone, p_repair_emp_id
  );

  SET v_repair_id = LAST_INSERT_ID();
  CALL proc_repair_find_by_id(v_repair_id);
END$$

DROP PROCEDURE IF EXISTS proc_repair_handle$$
CREATE PROCEDURE proc_repair_handle(
  IN p_repair_id INT,
  IN p_status_code VARCHAR(30),
  IN p_repair_emp_id INT,
  IN p_result_desc VARCHAR(255)
)
BEGIN
  DECLARE v_status_code VARCHAR(30);

  SET v_status_code = (
    SELECT status_code
    FROM repair_status
    WHERE status_code = p_status_code
       OR status_name = p_status_code
    LIMIT 1
  );

  IF v_status_code IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '报修状态不存在';
  END IF;

  UPDATE repair
  SET status_code = v_status_code,
      repair_emp_id = IFNULL(p_repair_emp_id, repair_emp_id),
      result_desc = IFNULL(p_result_desc, result_desc)
  WHERE repair_id = p_repair_id;

  CALL proc_repair_find_by_id(p_repair_id);
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_overview$$
CREATE PROCEDURE proc_dashboard_overview(
  IN p_stat_date DATE
)
BEGIN
  SELECT
    p_stat_date AS date,
    (SELECT COUNT(*) FROM hotel_order WHERE DATE(order_act_checkin) = p_stat_date) AS todayCheckins,
    (SELECT COUNT(*) FROM hotel_order WHERE DATE(order_act_checkout) = p_stat_date) AS todayCheckouts,
    (SELECT COUNT(*) FROM room WHERE status_code = 'available') AS availableRooms,
    (SELECT COUNT(*) FROM room) AS totalRooms,
    (SELECT COUNT(*) FROM complaint WHERE status_code IN ('pending', 'processing')) AS pendingComplaints,
    (SELECT IFNULL(SUM(IF(payment_type = '退款', -amount, amount)), 0)
       FROM payment
       WHERE DATE(pay_time) = p_stat_date) AS todayRevenue;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_room_status$$
CREATE PROCEDURE proc_dashboard_room_status()
BEGIN
  SELECT rs.status_name AS room_status, COUNT(r.room_no) AS count
  FROM room_status rs
  LEFT JOIN room r ON r.status_code = rs.status_code
  GROUP BY rs.status_code, rs.status_name
  ORDER BY rs.status_code;
END$$

DROP PROCEDURE IF EXISTS proc_dashboard_revenue$$
CREATE PROCEDURE proc_dashboard_revenue(
  IN p_start_date DATE,
  IN p_end_date DATE
)
BEGIN
  SELECT DATE(pay_time) AS date,
         IFNULL(SUM(IF(payment_type = '退款', -amount, amount)), 0) AS amount
  FROM payment
  WHERE (p_start_date IS NULL OR DATE(pay_time) >= p_start_date)
    AND (p_end_date IS NULL OR DATE(pay_time) <= p_end_date)
  GROUP BY DATE(pay_time)
  ORDER BY DATE(pay_time);
END$$

DELIMITER ;
