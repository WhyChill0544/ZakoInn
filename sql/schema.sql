SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS employee (
  emp_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '员工主键',
  emp_name VARCHAR(50) NOT NULL COMMENT '员工姓名',
  emp_age INT COMMENT '员工年龄',
  emp_sex ENUM('男', '女') COMMENT '员工性别',
  emp_post ENUM('前台', '店长', '保洁', '维修', '财务') NOT NULL DEFAULT '前台' COMMENT '员工职位',
  emp_salary DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '员工薪资',
  emp_address VARCHAR(150) COMMENT '员工家庭住址',
  emp_phone VARCHAR(20) COMMENT '员工联系电话',
  emp_account VARCHAR(50) NOT NULL UNIQUE COMMENT '后台登录账号',
  emp_pwd VARCHAR(255) NOT NULL COMMENT '后台登录密码',
  emp_status ENUM('在职', '离职') NOT NULL DEFAULT '在职' COMMENT '员工状态',
  entry_time DATE COMMENT '入职时间',
  leave_time DATE COMMENT '离职时间',
  CONSTRAINT ck_employee_age CHECK (emp_age IS NULL OR emp_age BETWEEN 16 AND 70),
  CONSTRAINT ck_employee_salary CHECK (emp_salary >= 0),
  INDEX idx_employee_post (emp_post)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工信息表';

CREATE TABLE IF NOT EXISTS room_type_price (
  type_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '房型主键',
  type_name VARCHAR(50) NOT NULL UNIQUE COMMENT '房型名称',
  base_price DECIMAL(10, 2) NOT NULL COMMENT '平日基础房价',
  holiday_price DECIMAL(10, 2) NOT NULL COMMENT '节假日房价',
  bed_num INT NOT NULL COMMENT '床位数',
  max_people INT NOT NULL COMMENT '最大入住人数',
  type_desc VARCHAR(255) COMMENT '房型简介',
  CONSTRAINT ck_type_base_price CHECK (base_price >= 0),
  CONSTRAINT ck_type_holiday_price CHECK (holiday_price >= 0),
  CONSTRAINT ck_type_bed_num CHECK (bed_num > 0),
  CONSTRAINT ck_type_max_people CHECK (max_people > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房型价格表';

CREATE TABLE IF NOT EXISTS room (
  room_no VARCHAR(20) PRIMARY KEY COMMENT '房间号',
  room_type VARCHAR(50) NOT NULL COMMENT '房间房型',
  room_status ENUM('空闲', '已入住', '维修中', '打扫中', '停用') NOT NULL DEFAULT '空闲' COMMENT '房间状态',
  floor INT COMMENT '楼层',
  room_area DECIMAL(8, 2) COMMENT '房间面积',
  room_price DECIMAL(10, 2) NOT NULL COMMENT '单日房价',
  room_facility VARCHAR(255) COMMENT '配套设施',
  wifi VARCHAR(80) COMMENT 'WIFI 信息',
  use_start_time DATE COMMENT '房间启用时间',
  use_end_time DATE COMMENT '房间停用时间',
  fault_desc VARCHAR(255) COMMENT '房间故障描述',
  clean_emp_id INT COMMENT '保洁员工',
  CONSTRAINT fk_room_type
    FOREIGN KEY (room_type) REFERENCES room_type_price(type_name)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_room_clean_emp
    FOREIGN KEY (clean_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_room_price CHECK (room_price >= 0),
  CONSTRAINT ck_room_area CHECK (room_area IS NULL OR room_area > 0),
  INDEX idx_room_type (room_type),
  INDEX idx_room_status (room_status),
  INDEX idx_room_floor (floor)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房间信息表';

CREATE TABLE IF NOT EXISTS customer (
  cust_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '客户主键',
  cust_name VARCHAR(50) NOT NULL COMMENT '客户姓名',
  cust_age INT COMMENT '客户年龄',
  cust_phone VARCHAR(20) NOT NULL COMMENT '客户电话号码',
  cust_idcard VARCHAR(18) NOT NULL UNIQUE COMMENT '客户身份证信息',
  reserve_room_type VARCHAR(50) COMMENT '客户预约房型',
  live_room_no VARCHAR(20) COMMENT '客户入住房间号',
  checkin_time DATETIME COMMENT '客户入住时间',
  checkout_time DATETIME COMMENT '客户退房时间',
  cust_sex ENUM('男', '女') COMMENT '客户性别',
  cust_remark VARCHAR(255) COMMENT '客户备注',
  vip_level ENUM('普通', '银卡', '金卡') NOT NULL DEFAULT '普通' COMMENT '会员等级',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '信息录入时间',
  CONSTRAINT fk_customer_reserve_type
    FOREIGN KEY (reserve_room_type) REFERENCES room_type_price(type_name)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_customer_live_room
    FOREIGN KEY (live_room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_customer_age CHECK (cust_age IS NULL OR cust_age BETWEEN 0 AND 120),
  CONSTRAINT ck_customer_time CHECK (checkout_time IS NULL OR checkin_time IS NULL OR checkout_time >= checkin_time),
  INDEX idx_customer_phone (cust_phone),
  INDEX idx_customer_vip (vip_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户信息表';

CREATE TABLE IF NOT EXISTS hotel_order (
  order_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单号',
  cust_id INT NOT NULL COMMENT '关联客户表',
  cust_name VARCHAR(50) NOT NULL COMMENT '订单客户姓名',
  cust_idcard VARCHAR(18) NOT NULL COMMENT '订单客户身份证',
  order_room_type VARCHAR(50) NOT NULL COMMENT '订单房型',
  room_no VARCHAR(20) COMMENT '实际入住房间',
  order_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '订单创建时间',
  order_re_checkin DATETIME COMMENT '预定入住时间',
  expected_checkout_time DATETIME COMMENT '预计退房时间',
  order_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单总价',
  order_status ENUM('待入住', '已入住', '已退房', '取消') NOT NULL DEFAULT '待入住' COMMENT '订单状态',
  deposit DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单押金',
  emp_id INT COMMENT '开单员工',
  pay_type ENUM('微信支付', '支付宝支付', '现金支付', '银行卡支付') COMMENT '支付方式',
  order_act_checkin DATETIME COMMENT '实际入住时间',
  order_act_checkout DATETIME COMMENT '实际退房时间',
  CONSTRAINT fk_order_customer
    FOREIGN KEY (cust_id) REFERENCES customer(cust_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_order_room_type
    FOREIGN KEY (order_room_type) REFERENCES room_type_price(type_name)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_order_room
    FOREIGN KEY (room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_order_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_order_price CHECK (order_price >= 0),
  CONSTRAINT ck_order_deposit CHECK (deposit >= 0),
  CONSTRAINT ck_order_time CHECK (order_act_checkout IS NULL OR order_act_checkin IS NULL OR order_act_checkout >= order_act_checkin),
  INDEX idx_order_customer (cust_id),
  INDEX idx_order_room_status (room_no, order_status),
  INDEX idx_order_create_time (order_create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

CREATE TABLE IF NOT EXISTS finance_income (
  income_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '收入单号',
  order_id INT COMMENT '关联订单号',
  income_amount DECIMAL(10, 2) NOT NULL COMMENT '收入金额',
  income_source ENUM('房费', '押金', '小商品', '超时费', '其他') NOT NULL COMMENT '收入来源',
  pay_type ENUM('现金', '微信', '支付宝', '银行卡') NOT NULL COMMENT '支付方式',
  pay_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收款时间',
  emp_id INT COMMENT '收款员工',
  deposit DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '收取押金金额',
  deposit_back DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '退还押金金额',
  remark VARCHAR(255) COMMENT '财务备注',
  CONSTRAINT fk_income_order
    FOREIGN KEY (order_id) REFERENCES hotel_order(order_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_income_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_income_amount CHECK (income_amount >= 0),
  CONSTRAINT ck_income_deposit CHECK (deposit >= 0),
  CONSTRAINT ck_income_deposit_back CHECK (deposit_back >= 0),
  INDEX idx_income_order (order_id),
  INDEX idx_income_time (pay_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='财务收入表';

CREATE TABLE IF NOT EXISTS repair (
  repair_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '报修单号',
  room_no VARCHAR(20) NOT NULL COMMENT '报修房间号',
  cust_name VARCHAR(50) COMMENT '报修客户姓名',
  repair_content VARCHAR(255) NOT NULL COMMENT '故障报修内容',
  repair_emp_id INT COMMENT '维修员工',
  repair_status ENUM('待处理', '维修中', '已修复') NOT NULL DEFAULT '待处理' COMMENT '维修状态',
  submit_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '报修提交时间',
  start_time DATETIME COMMENT '维修开始时间',
  finish_time DATETIME COMMENT '维修完成时间',
  CONSTRAINT fk_repair_room
    FOREIGN KEY (room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_repair_employee
    FOREIGN KEY (repair_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_repair_finish_time CHECK (finish_time IS NULL OR start_time IS NULL OR finish_time >= start_time),
  INDEX idx_repair_room_status (room_no, repair_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报修表';

CREATE TABLE IF NOT EXISTS finance_out (
  out_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '支出编号',
  out_amount DECIMAL(10, 2) NOT NULL COMMENT '支出金额',
  out_type ENUM('工资', '水电', '维修耗材', '日用品采购', '其他') NOT NULL COMMENT '支出类型',
  out_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '支出时间',
  pay_emp_id INT COMMENT '操作员工',
  remark VARCHAR(255) COMMENT '支出备注',
  CONSTRAINT fk_out_employee
    FOREIGN KEY (pay_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_out_amount CHECK (out_amount >= 0),
  INDEX idx_out_time (out_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='财务支出表';

CREATE TABLE IF NOT EXISTS shop_goods (
  goods_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '商品编号',
  goods_name VARCHAR(80) NOT NULL COMMENT '商品名称',
  goods_price DECIMAL(10, 2) NOT NULL COMMENT '售卖单价',
  goods_stock INT NOT NULL DEFAULT 0 COMMENT '当前库存',
  goods_supplier VARCHAR(100) COMMENT '供应商',
  goods_unit VARCHAR(20) COMMENT '计量单位',
  CONSTRAINT ck_goods_price CHECK (goods_price >= 0),
  CONSTRAINT ck_goods_stock CHECK (goods_stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品售卖表';

CREATE TABLE IF NOT EXISTS room_consume (
  consume_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '消费编号',
  order_id INT NOT NULL COMMENT '入住订单',
  room_no VARCHAR(20) NOT NULL COMMENT '消费房间号',
  goods_id INT NOT NULL COMMENT '消费商品',
  consume_num INT NOT NULL COMMENT '消费数量',
  consume_money DECIMAL(10, 2) NOT NULL COMMENT '消费小计金额',
  consume_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '消费登记时间',
  CONSTRAINT fk_consume_order
    FOREIGN KEY (order_id) REFERENCES hotel_order(order_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_consume_room
    FOREIGN KEY (room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_consume_goods
    FOREIGN KEY (goods_id) REFERENCES shop_goods(goods_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_consume_num CHECK (consume_num > 0),
  CONSTRAINT ck_consume_money CHECK (consume_money >= 0),
  INDEX idx_consume_order (order_id),
  INDEX idx_consume_time (consume_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客房消费明细表';

CREATE TABLE IF NOT EXISTS clean_record (
  clean_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '打扫记录编号',
  room_no VARCHAR(20) NOT NULL COMMENT '打扫房间号',
  emp_id INT COMMENT '保洁员工',
  clean_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '打扫完成时间',
  clean_status ENUM('已打扫', '待二次清理') NOT NULL DEFAULT '已打扫' COMMENT '清洁结果',
  remark VARCHAR(255) COMMENT '清洁备注',
  CONSTRAINT fk_clean_room
    FOREIGN KEY (room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_clean_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_clean_room_time (room_no, clean_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='打扫记录表';

CREATE TABLE IF NOT EXISTS sys_log (
  log_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '日志编号',
  emp_id INT COMMENT '关联操作人',
  operate_type ENUM('开单', '收款', '改价', '报修处理', '员工修改', '其他') NOT NULL COMMENT '操作类型',
  operate_content VARCHAR(255) NOT NULL COMMENT '操作详细内容',
  operate_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  ip_addr VARCHAR(50) COMMENT '操作设备 IP',
  CONSTRAINT fk_log_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_log_employee_time (emp_id, operate_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统操作日志表';

CREATE TABLE IF NOT EXISTS complaint (
  comp_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '投诉单号',
  cust_id INT COMMENT '投诉客户',
  cust_name VARCHAR(50) COMMENT '投诉客户姓名',
  comp_desc VARCHAR(255) NOT NULL COMMENT '投诉描述',
  emp_id INT COMMENT '处理投诉员工',
  res_desc VARCHAR(255) COMMENT '处理结果描述',
  submit_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '投诉提交时间',
  handle_time DATETIME COMMENT '投诉处理时间',
  CONSTRAINT fk_complaint_customer
    FOREIGN KEY (cust_id) REFERENCES customer(cust_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_complaint_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_complaint_customer (cust_id),
  INDEX idx_complaint_submit_time (submit_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='投诉信息表';
