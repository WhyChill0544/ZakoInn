USE zakoinn;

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
  IN p_cust_name VARCHAR(20),
  IN p_cust_sex CHAR(2),
  IN p_cust_age INT,
  IN p_cust_phone VARCHAR(11),
  IN p_cust_idcard VARCHAR(18),
  IN p_room_no VARCHAR(10),
  IN p_checkin_time DATETIME,
  IN p_checkout_time DATETIME,
  IN p_deposit DECIMAL(10, 2),
  IN p_emp_id INT
)
BEGIN
  DECLARE v_cust_id INT;
  DECLARE v_order_id INT;
  DECLARE v_room_type VARCHAR(50);
  DECLARE v_base_price DECIMAL(10, 2);
  DECLARE v_room_status VARCHAR(20);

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
  DECLARE v_room_no VARCHAR(20);
  DECLARE v_deposit DECIMAL(10, 2);
  DECLARE v_room_fee DECIMAL(10, 2);
  DECLARE v_consume_total DECIMAL(10, 2) DEFAULT 0;
  DECLARE v_total_cost DECIMAL(10, 2);
  DECLARE v_refund_deposit DECIMAL(10, 2);
  DECLARE v_order_status VARCHAR(20);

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
--   5. 扣减商品库存。
--   6. 返回本次消费金额。
--
-- 注意：
--   当前 triggers.sql 中也有 room_consume 的库存扣减触发器。
--   如果使用本存储过程登记消费，建议不要再启用 trg_consume_after_insert，
--   否则可能出现库存被扣两次的问题。
CREATE PROCEDURE proc_add_room_consume(
  IN p_order_id INT,
  IN p_room_no VARCHAR(10),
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

  UPDATE shop_goods
  SET goods_stock = goods_stock - p_num
  WHERE goods_id = p_goods_id;

  COMMIT;

  SELECT v_sub_total AS single_consume_money;
END$$

-- 存储过程创建完成后，把结束符改回默认分号。
DELIMITER ;

