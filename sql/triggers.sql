USE zakoinn;

-- MySQL 默认用分号作为一条 SQL 的结束符。
-- 触发器内部也会写很多分号，所以这里临时把结束符改成 $$。
DELIMITER $$

-- 触发器 1：新增订单前检查房间是否能开单。
-- 执行时机：向 hotel_order 表插入订单之前自动执行。
-- 业务含义：
--   1. 如果订单分配了 room_no，就先去 room 表查这个房间当前状态。
--   2. 如果房间不存在，阻止新增订单。
--   3. 如果房间不是“空闲”或“打扫中”，说明不能安排入住，阻止新增订单。
CREATE TRIGGER trg_order_before_insert
BEFORE INSERT ON hotel_order
FOR EACH ROW
BEGIN
  DECLARE current_status VARCHAR(20);

  IF NEW.room_no IS NOT NULL THEN
    SELECT room_status INTO current_status
    FROM room
    WHERE room_no = NEW.room_no;

    IF current_status IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '房间不存在';
    END IF;

    IF current_status NOT IN ('空闲', '打扫中') THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '当前房间不能开单';
    END IF;
  END IF;
END$$

-- 触发器 2：新增订单后同步房间状态。
-- 执行时机：向 hotel_order 表插入订单之后自动执行。
-- 业务含义：
--   如果新增订单时已经是“已入住”，或者已经填写了实际入住时间，
--   就把对应房间的 room_status 改成“已入住”。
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

-- 触发器 3：修改订单后同步房间状态。
-- 执行时机：更新 hotel_order 表之后自动执行。
-- 业务含义：
--   1. 订单变成“已入住”或填写实际入住时间时，房间改成“已入住”。
--   2. 订单变成“已退房”时，房间改成“打扫中”，表示需要保洁处理。
--   3. 订单变成“取消”时，房间恢复成“空闲”。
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
    SET room_status = '打扫中'
    WHERE room_no = NEW.room_no;
  END IF;

  IF NEW.room_no IS NOT NULL AND OLD.order_status <> '取消' AND NEW.order_status = '取消' THEN
    UPDATE room
    SET room_status = '空闲'
    WHERE room_no = NEW.room_no;
  END IF;
END$$

-- 触发器 4：新增报修记录后同步房间维修状态。
-- 执行时机：向 repair 表插入报修记录之后自动执行。
-- 业务含义：
--   如果报修状态是“待处理”或“维修中”，对应房间改成“维修中”，
--   并把报修内容写入 room.fault_desc，方便房间管理页面看到故障原因。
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

-- 触发器 5：维修完成后恢复房间状态。
-- 执行时机：更新 repair 表之后自动执行。
-- 业务含义：
--   当报修状态从非“已修复”改成“已修复”时，
--   对应房间恢复为“空闲”，并清空故障描述。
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

-- 触发器 6：新增保洁记录后恢复房间状态。
-- 执行时机：向 clean_record 表插入打扫记录之后自动执行。
-- 业务含义：
--   如果保洁结果是“已打扫”，且房间原状态是“打扫中”，
--   就把房间恢复为“空闲”，同时记录负责打扫的员工编号。
CREATE TRIGGER trg_clean_after_insert
AFTER INSERT ON clean_record
FOR EACH ROW
BEGIN
  IF NEW.clean_status = '已打扫' THEN
    UPDATE room
    SET room_status = '空闲',
        clean_emp_id = NEW.emp_id
    WHERE room_no = NEW.room_no
      AND room_status = '打扫中';
  END IF;
END$$

-- 触发器 7：新增客房消费前检查库存并计算消费金额。
-- 执行时机：向 room_consume 表插入消费记录之前自动执行。
-- 业务含义：
--   1. 根据 goods_id 查询商品库存和单价。
--   2. 商品不存在时，阻止新增消费记录。
--   3. 库存不足时，阻止新增消费记录。
--   4. 如果没有手动填写 consume_money，就自动按“单价 * 数量”计算。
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

-- 触发器 8：新增客房消费后扣库存并生成收入记录。
-- 执行时机：向 room_consume 表插入消费记录之后自动执行。
-- 业务含义：
--   1. 从 shop_goods 表扣减商品库存。
--   2. 自动向 finance_income 表插入一条“小商品”收入记录，
--      这样客房消费可以进入财务收入统计。
CREATE TRIGGER trg_consume_after_insert
AFTER INSERT ON room_consume
FOR EACH ROW
BEGIN
  UPDATE shop_goods
  SET goods_stock = goods_stock - NEW.consume_num
  WHERE goods_id = NEW.goods_id;

  INSERT INTO finance_income
    (order_id, income_amount, income_source, pay_type, pay_time, remark)
  VALUES
    (NEW.order_id, NEW.consume_money, '小商品', '现金', NEW.consume_time, '客房小商品消费自动入账');
END$$

-- 触发器 9：新增收入记录后写入系统日志。
-- 执行时机：向 finance_income 表插入收入记录之后自动执行。
-- 业务含义：
--   每产生一条收入记录，就在 sys_log 表中记录一次“收款”操作，
--   方便后台追踪是谁、什么时候产生了收入记录。
CREATE TRIGGER trg_income_after_insert
AFTER INSERT ON finance_income
FOR EACH ROW
BEGIN
  INSERT INTO sys_log
    (emp_id, operate_type, operate_content, operate_time, ip_addr)
  VALUES
    (NEW.emp_id, '收款', CONCAT('新增收入记录，金额：', NEW.income_amount), NEW.pay_time, NULL);
END$$

-- 触发器创建完以后，把 SQL 结束符改回默认分号。
DELIMITER ;
