SET NAMES utf8mb4;

DELIMITER $$

DROP TRIGGER IF EXISTS trg_order_before_insert$$
CREATE TRIGGER trg_order_before_insert
BEFORE INSERT ON hotel_order
FOR EACH ROW
BEGIN
  DECLARE current_status VARCHAR(30);

  IF NEW.room_no IS NOT NULL THEN
    SELECT room_status INTO current_status
    FROM room
    WHERE room_no = NEW.room_no;

    IF current_status IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '房间不存在';
    END IF;

    IF NEW.order_status IN ('待入住', '已入住') AND current_status <> '空闲' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '当前房间不能开单';
    END IF;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_order_after_insert$$
CREATE TRIGGER trg_order_after_insert
AFTER INSERT ON hotel_order
FOR EACH ROW
BEGIN
  IF NEW.room_no IS NOT NULL AND (NEW.order_status = '已入住' OR NEW.order_act_checkin IS NOT NULL) THEN
    UPDATE room
    SET room_status = '已入住'
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_order_after_update$$
CREATE TRIGGER trg_order_after_update
AFTER UPDATE ON hotel_order
FOR EACH ROW
BEGIN
  IF NEW.room_no IS NOT NULL AND (NEW.order_status = '已入住' OR NEW.order_act_checkin IS NOT NULL) THEN
    UPDATE room
    SET room_status = '已入住'
    WHERE room_no = NEW.room_no;
  END IF;

  IF NEW.room_no IS NOT NULL AND OLD.order_status <> '已退房' AND NEW.order_status = '已退房' THEN
    UPDATE room
    SET room_status = '待打扫'
    WHERE room_no = NEW.room_no;

    INSERT INTO clean_record
      (room_no, emp_id, clean_status, remark)
    VALUES
      (NEW.room_no, NULL, '待二次清理', CONCAT('订单 ', NEW.order_id, ' 退房后待打扫'));
  END IF;

  IF NEW.room_no IS NOT NULL AND OLD.order_status <> '取消' AND NEW.order_status = '取消' THEN
    UPDATE room
    SET room_status = '空闲'
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_repair_after_insert$$
CREATE TRIGGER trg_repair_after_insert
AFTER INSERT ON repair
FOR EACH ROW
BEGIN
  IF NEW.repair_status IN ('待处理', '维修中') THEN
    UPDATE room
    SET room_status = '维修中',
        fault_desc = NEW.repair_content
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_repair_before_update$$
CREATE TRIGGER trg_repair_before_update
BEFORE UPDATE ON repair
FOR EACH ROW
BEGIN
  IF OLD.repair_status <> '维修中' AND NEW.repair_status = '维修中' AND NEW.start_time IS NULL THEN
    SET NEW.start_time = NOW();
  END IF;

  IF OLD.repair_status <> '已修复' AND NEW.repair_status = '已修复' AND NEW.finish_time IS NULL THEN
    SET NEW.finish_time = NOW();
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_repair_after_update$$
CREATE TRIGGER trg_repair_after_update
AFTER UPDATE ON repair
FOR EACH ROW
BEGIN
  IF OLD.repair_status <> '已修复' AND NEW.repair_status = '已修复' THEN
    UPDATE room
    SET room_status = '空闲',
        fault_desc = NULL
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_clean_after_insert$$
CREATE TRIGGER trg_clean_after_insert
AFTER INSERT ON clean_record
FOR EACH ROW
BEGIN
  IF NEW.clean_status = '已打扫' THEN
    UPDATE room
    SET room_status = '空闲',
        clean_emp_id = NEW.emp_id
    WHERE room_no = NEW.room_no
      AND room_status = '待打扫';
  ELSE
    UPDATE room
    SET room_status = '待打扫',
        clean_emp_id = NEW.emp_id
    WHERE room_no = NEW.room_no
      AND room_status NOT IN ('已入住', '维修中', '停用');
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_clean_after_update$$
CREATE TRIGGER trg_clean_after_update
AFTER UPDATE ON clean_record
FOR EACH ROW
BEGIN
  IF OLD.clean_status <> '已打扫' AND NEW.clean_status = '已打扫' THEN
    UPDATE room
    SET room_status = '空闲',
        clean_emp_id = NEW.emp_id
    WHERE room_no = NEW.room_no
      AND room_status = '待打扫';
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_consume_before_insert$$
CREATE TRIGGER trg_consume_before_insert
BEFORE INSERT ON room_consume
FOR EACH ROW
BEGIN
  DECLARE current_stock INT;
  DECLARE current_price DECIMAL(10, 2);

  SELECT goods_stock, goods_price
    INTO current_stock, current_price
  FROM shop_goods
  WHERE goods_id = NEW.goods_id;

  IF current_stock IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '商品不存在';
  END IF;

  IF current_stock < NEW.consume_num THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '商品库存不足';
  END IF;

  IF NEW.consume_money IS NULL OR NEW.consume_money = 0 THEN
    SET NEW.consume_money = current_price * NEW.consume_num;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_consume_after_insert$$
CREATE TRIGGER trg_consume_after_insert
AFTER INSERT ON room_consume
FOR EACH ROW
BEGIN
  UPDATE shop_goods
  SET goods_stock = goods_stock - NEW.consume_num
  WHERE goods_id = NEW.goods_id;
END$$

DROP TRIGGER IF EXISTS trg_income_after_insert$$
CREATE TRIGGER trg_income_after_insert
AFTER INSERT ON finance_income
FOR EACH ROW
BEGIN
  INSERT INTO sys_log
    (emp_id, operate_type, operate_content, operate_time, ip_addr)
  VALUES
    (
      NEW.emp_id,
      '收款',
      CONCAT('新增收入流水，来源：', NEW.income_source, '，金额：', NEW.income_amount),
      NEW.pay_time,
      NULL
    );
END$$

DROP TRIGGER IF EXISTS trg_complaint_before_update$$
CREATE TRIGGER trg_complaint_before_update
BEFORE UPDATE ON complaint
FOR EACH ROW
BEGIN
  IF NEW.res_desc IS NOT NULL AND NEW.res_desc <> '' AND NEW.handle_time IS NULL THEN
    SET NEW.handle_time = NOW();
  END IF;
END$$

DELIMITER ;
