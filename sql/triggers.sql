SET NAMES utf8mb4;

DELIMITER $$

DROP TRIGGER IF EXISTS trg_order_before_insert$$
CREATE TRIGGER trg_order_before_insert
BEFORE INSERT ON hotel_order
FOR EACH ROW
BEGIN
  DECLARE current_status VARCHAR(30);

  IF NEW.room_no IS NOT NULL THEN
    SELECT status_code INTO current_status
    FROM room
    WHERE room_no = NEW.room_no;

    IF current_status IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '房间不存在';
    END IF;

    IF NEW.status_code IN ('pending', 'living') AND current_status NOT IN ('available', 'cleaning') THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '当前房间不能开单';
    END IF;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_order_after_insert$$
CREATE TRIGGER trg_order_after_insert
AFTER INSERT ON hotel_order
FOR EACH ROW
BEGIN
  IF NEW.room_no IS NOT NULL AND (NEW.status_code = 'living' OR NEW.order_act_checkin IS NOT NULL) THEN
    UPDATE room
    SET status_code = 'occupied'
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_order_after_update$$
CREATE TRIGGER trg_order_after_update
AFTER UPDATE ON hotel_order
FOR EACH ROW
BEGIN
  IF NEW.room_no IS NOT NULL AND (NEW.status_code = 'living' OR NEW.order_act_checkin IS NOT NULL) THEN
    UPDATE room
    SET status_code = 'occupied'
    WHERE room_no = NEW.room_no;
  END IF;

  IF NEW.room_no IS NOT NULL AND OLD.status_code <> 'checked_out' AND NEW.status_code = 'checked_out' THEN
    UPDATE room
    SET status_code = 'cleaning'
    WHERE room_no = NEW.room_no;
  END IF;

  IF NEW.room_no IS NOT NULL AND OLD.status_code <> 'cancelled' AND NEW.status_code = 'cancelled' THEN
    UPDATE room
    SET status_code = 'available'
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_repair_after_insert$$
CREATE TRIGGER trg_repair_after_insert
AFTER INSERT ON repair
FOR EACH ROW
BEGIN
  IF NEW.status_code IN ('pending', 'processing') THEN
    UPDATE room
    SET status_code = 'maintenance',
        fault_desc = NEW.fault_desc
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_repair_after_update$$
CREATE TRIGGER trg_repair_after_update
AFTER UPDATE ON repair
FOR EACH ROW
BEGIN
  IF OLD.status_code <> 'finished' AND NEW.status_code = 'finished' THEN
    UPDATE room
    SET status_code = 'available',
        fault_desc = NULL
    WHERE room_no = NEW.room_no;
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_repair_before_update$$
CREATE TRIGGER trg_repair_before_update
BEFORE UPDATE ON repair
FOR EACH ROW
BEGIN
  IF OLD.status_code <> 'processing' AND NEW.status_code = 'processing' AND NEW.accept_time IS NULL THEN
    SET NEW.accept_time = NOW();
  END IF;

  IF OLD.status_code <> 'finished' AND NEW.status_code = 'finished' AND NEW.finish_time IS NULL THEN
    SET NEW.finish_time = NOW();
  END IF;
END$$

DROP TRIGGER IF EXISTS trg_clean_after_insert$$
CREATE TRIGGER trg_clean_after_insert
AFTER INSERT ON clean_record
FOR EACH ROW
BEGIN
  IF NEW.clean_status = '已打扫' THEN
    UPDATE room
    SET status_code = 'available',
        clean_emp_id = NEW.emp_id
    WHERE room_no = NEW.room_no
      AND status_code = 'cleaning';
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

  IF NEW.unit_price IS NULL OR NEW.unit_price = 0 THEN
    SET NEW.unit_price = current_price;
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

DROP TRIGGER IF EXISTS trg_payment_after_insert$$
CREATE TRIGGER trg_payment_after_insert
AFTER INSERT ON payment
FOR EACH ROW
BEGIN
  INSERT INTO sys_log
    (emp_id, operate_type, operate_content, operate_time, ip_addr)
  VALUES
    (
      NEW.emp_id,
      NEW.payment_type,
      CONCAT('新增', NEW.payment_type, '流水，金额：', NEW.amount),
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
