SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS employee_role (
  role_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '员工角色主键',
  role_code VARCHAR(30) NOT NULL UNIQUE COMMENT '角色编码',
  role_name VARCHAR(30) NOT NULL UNIQUE COMMENT '角色名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工角色字典表';

CREATE TABLE IF NOT EXISTS employee (
  emp_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '员工主键',
  role_id INT NOT NULL COMMENT '员工角色',
  emp_name VARCHAR(50) NOT NULL COMMENT '员工姓名',
  emp_age INT COMMENT '员工年龄',
  emp_sex ENUM('男', '女') COMMENT '员工性别',
  emp_salary DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '员工薪资',
  emp_address VARCHAR(150) COMMENT '员工家庭住址',
  emp_phone VARCHAR(20) COMMENT '员工联系电话',
  emp_account VARCHAR(50) NOT NULL UNIQUE COMMENT '后台登录账号',
  emp_pwd VARCHAR(255) NOT NULL COMMENT '后台登录密码或密码哈希',
  emp_status ENUM('在职', '离职') NOT NULL DEFAULT '在职' COMMENT '员工状态',
  entry_time DATE COMMENT '入职时间',
  leave_time DATE COMMENT '离职时间',
  CONSTRAINT fk_employee_role
    FOREIGN KEY (role_id) REFERENCES employee_role(role_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_3nf_employee_age CHECK (emp_age IS NULL OR emp_age BETWEEN 16 AND 70),
  CONSTRAINT ck_3nf_employee_salary CHECK (emp_salary >= 0),
  INDEX idx_employee_role (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工信息表';

CREATE TABLE IF NOT EXISTS room_status (
  status_code VARCHAR(30) PRIMARY KEY COMMENT '房态编码',
  status_name VARCHAR(30) NOT NULL UNIQUE COMMENT '房态名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房态字典表';

CREATE TABLE IF NOT EXISTS room_type (
  type_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '房型主键',
  type_name VARCHAR(50) NOT NULL UNIQUE COMMENT '房型名称',
  bed_num INT NOT NULL COMMENT '床位数',
  max_people INT NOT NULL COMMENT '最大入住人数',
  type_desc VARCHAR(255) COMMENT '房型简介',
  CONSTRAINT ck_3nf_room_type_bed_num CHECK (bed_num > 0),
  CONSTRAINT ck_3nf_room_type_max_people CHECK (max_people > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房型表';

CREATE TABLE IF NOT EXISTS room_type_price (
  price_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '房型价格主键',
  type_id INT NOT NULL COMMENT '房型',
  price_kind ENUM('平日', '节假日') NOT NULL COMMENT '价格类型',
  price_amount DECIMAL(10, 2) NOT NULL COMMENT '价格金额',
  effective_from DATE NOT NULL DEFAULT (CURRENT_DATE) COMMENT '生效日期',
  effective_to DATE COMMENT '失效日期',
  CONSTRAINT fk_room_type_price_type
    FOREIGN KEY (type_id) REFERENCES room_type(type_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT ck_3nf_room_type_price_amount CHECK (price_amount >= 0),
  CONSTRAINT ck_3nf_room_type_price_time CHECK (effective_to IS NULL OR effective_to >= effective_from),
  UNIQUE KEY uk_room_type_price_period (type_id, price_kind, effective_from)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房型价格表';

CREATE TABLE IF NOT EXISTS room (
  room_no VARCHAR(20) PRIMARY KEY COMMENT '房间号',
  type_id INT NOT NULL COMMENT '房型',
  status_code VARCHAR(30) NOT NULL DEFAULT 'available' COMMENT '房态编码',
  floor INT COMMENT '楼层',
  room_area DECIMAL(8, 2) COMMENT '房间面积',
  price_override DECIMAL(10, 2) COMMENT '房间独立价格，为空时使用房型平日价',
  room_facility VARCHAR(255) COMMENT '配套设施',
  wifi VARCHAR(80) COMMENT 'WIFI 信息',
  use_start_time DATE COMMENT '房间启用时间',
  use_end_time DATE COMMENT '房间停用时间',
  fault_desc VARCHAR(255) COMMENT '房间故障描述',
  clean_emp_id INT COMMENT '保洁员工',
  CONSTRAINT fk_room_type
    FOREIGN KEY (type_id) REFERENCES room_type(type_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_room_status
    FOREIGN KEY (status_code) REFERENCES room_status(status_code)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_room_clean_emp
    FOREIGN KEY (clean_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_3nf_room_area CHECK (room_area IS NULL OR room_area > 0),
  CONSTRAINT ck_3nf_room_price_override CHECK (price_override IS NULL OR price_override >= 0),
  INDEX idx_room_type (type_id),
  INDEX idx_room_status (status_code),
  INDEX idx_room_floor (floor)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房间信息表';

CREATE TABLE IF NOT EXISTS vip_level (
  vip_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '会员等级主键',
  vip_name VARCHAR(30) NOT NULL UNIQUE COMMENT '会员等级名称',
  discount_rate DECIMAL(5, 2) NOT NULL DEFAULT 1.00 COMMENT '折扣率',
  CONSTRAINT ck_3nf_vip_discount CHECK (discount_rate > 0 AND discount_rate <= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员等级字典表';

CREATE TABLE IF NOT EXISTS customer (
  cust_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '客户主键',
  vip_id INT NOT NULL COMMENT '会员等级',
  cust_name VARCHAR(50) NOT NULL COMMENT '客户姓名',
  cust_age INT COMMENT '客户年龄',
  cust_phone VARCHAR(20) NOT NULL COMMENT '客户电话号码',
  cust_idcard VARCHAR(18) NOT NULL UNIQUE COMMENT '客户身份证信息',
  cust_sex ENUM('男', '女') COMMENT '客户性别',
  cust_remark VARCHAR(255) COMMENT '客户备注',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '信息录入时间',
  CONSTRAINT fk_customer_vip
    FOREIGN KEY (vip_id) REFERENCES vip_level(vip_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_3nf_customer_age CHECK (cust_age IS NULL OR cust_age BETWEEN 0 AND 120),
  INDEX idx_customer_phone (cust_phone),
  INDEX idx_customer_vip (vip_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户信息表';

CREATE TABLE IF NOT EXISTS order_status (
  status_code VARCHAR(30) PRIMARY KEY COMMENT '订单状态编码',
  status_name VARCHAR(30) NOT NULL UNIQUE COMMENT '订单状态名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单状态字典表';

CREATE TABLE IF NOT EXISTS payment_method (
  method_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '支付方式主键',
  method_code VARCHAR(30) NOT NULL UNIQUE COMMENT '支付方式编码',
  method_name VARCHAR(30) NOT NULL UNIQUE COMMENT '支付方式名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='支付方式字典表';

CREATE TABLE IF NOT EXISTS hotel_order (
  order_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单号',
  cust_id INT NOT NULL COMMENT '关联客户',
  type_id INT NOT NULL COMMENT '预订或入住房型',
  room_no VARCHAR(20) COMMENT '实际入住房间',
  status_code VARCHAR(30) NOT NULL DEFAULT 'pending' COMMENT '订单状态编码',
  order_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '订单创建时间',
  order_re_checkin DATETIME COMMENT '预定入住时间',
  expected_checkout_time DATETIME COMMENT '预计退房时间',
  room_rate DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单房价快照',
  deposit DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单押金',
  emp_id INT COMMENT '开单员工',
  pay_method_id INT COMMENT '默认支付方式',
  order_act_checkin DATETIME COMMENT '实际入住时间',
  order_act_checkout DATETIME COMMENT '实际退房时间',
  CONSTRAINT fk_order_customer
    FOREIGN KEY (cust_id) REFERENCES customer(cust_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_order_type
    FOREIGN KEY (type_id) REFERENCES room_type(type_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_order_room
    FOREIGN KEY (room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_order_status
    FOREIGN KEY (status_code) REFERENCES order_status(status_code)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_order_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_order_pay_method
    FOREIGN KEY (pay_method_id) REFERENCES payment_method(method_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_3nf_order_room_rate CHECK (room_rate >= 0),
  CONSTRAINT ck_3nf_order_deposit CHECK (deposit >= 0),
  CONSTRAINT ck_3nf_order_time CHECK (order_act_checkout IS NULL OR order_act_checkin IS NULL OR order_act_checkout >= order_act_checkin),
  INDEX idx_order_customer (cust_id),
  INDEX idx_order_room_status (room_no, status_code),
  INDEX idx_order_create_time (order_create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

CREATE TABLE IF NOT EXISTS charge_type (
  charge_type_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '费用类型主键',
  charge_code VARCHAR(30) NOT NULL UNIQUE COMMENT '费用类型编码',
  charge_name VARCHAR(30) NOT NULL UNIQUE COMMENT '费用类型名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单费用类型字典表';

CREATE TABLE IF NOT EXISTS order_charge (
  charge_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '订单费用主键',
  order_id INT NOT NULL COMMENT '订单号',
  charge_type_id INT NOT NULL COMMENT '费用类型',
  charge_name VARCHAR(80) NOT NULL COMMENT '费用名称',
  quantity INT NOT NULL DEFAULT 1 COMMENT '数量',
  unit_price DECIMAL(10, 2) NOT NULL COMMENT '单价',
  charge_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '费用登记时间',
  remark VARCHAR(255) COMMENT '费用备注',
  CONSTRAINT fk_charge_order
    FOREIGN KEY (order_id) REFERENCES hotel_order(order_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_charge_type
    FOREIGN KEY (charge_type_id) REFERENCES charge_type(charge_type_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_3nf_charge_quantity CHECK (quantity > 0),
  CONSTRAINT ck_3nf_charge_unit_price CHECK (unit_price >= 0),
  INDEX idx_charge_order (order_id),
  INDEX idx_charge_time (charge_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单费用明细表';

CREATE TABLE IF NOT EXISTS payment (
  payment_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '收付款流水主键',
  order_id INT COMMENT '关联订单号',
  method_id INT NOT NULL COMMENT '支付方式',
  emp_id INT COMMENT '操作员工',
  payment_type ENUM('收款', '退款') NOT NULL COMMENT '流水类型',
  amount DECIMAL(10, 2) NOT NULL COMMENT '流水金额',
  pay_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收付款时间',
  remark VARCHAR(255) COMMENT '流水备注',
  CONSTRAINT fk_payment_order
    FOREIGN KEY (order_id) REFERENCES hotel_order(order_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_payment_method
    FOREIGN KEY (method_id) REFERENCES payment_method(method_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_payment_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_3nf_payment_amount CHECK (amount >= 0),
  INDEX idx_payment_order (order_id),
  INDEX idx_payment_time (pay_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收付款流水表';

CREATE TABLE IF NOT EXISTS shop_goods (
  goods_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '商品编号',
  goods_name VARCHAR(80) NOT NULL COMMENT '商品名称',
  goods_price DECIMAL(10, 2) NOT NULL COMMENT '销售单价',
  goods_stock INT NOT NULL DEFAULT 0 COMMENT '当前库存',
  goods_supplier VARCHAR(100) COMMENT '供应商',
  goods_unit VARCHAR(20) COMMENT '计量单位',
  CONSTRAINT ck_3nf_goods_price CHECK (goods_price >= 0),
  CONSTRAINT ck_3nf_goods_stock CHECK (goods_stock >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

CREATE TABLE IF NOT EXISTS room_consume (
  consume_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '消费编号',
  order_id INT NOT NULL COMMENT '关联入住订单',
  goods_id INT NOT NULL COMMENT '消费商品',
  consume_num INT NOT NULL COMMENT '消费数量',
  unit_price DECIMAL(10, 2) NOT NULL COMMENT '消费单价快照',
  consume_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '消费登记时间',
  CONSTRAINT fk_consume_order
    FOREIGN KEY (order_id) REFERENCES hotel_order(order_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_consume_goods
    FOREIGN KEY (goods_id) REFERENCES shop_goods(goods_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_3nf_consume_num CHECK (consume_num > 0),
  CONSTRAINT ck_3nf_consume_unit_price CHECK (unit_price >= 0),
  INDEX idx_consume_order (order_id),
  INDEX idx_consume_time (consume_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客房商品消费明细表';

CREATE TABLE IF NOT EXISTS repair_category (
  category_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '故障类型主键',
  category_code VARCHAR(30) NOT NULL UNIQUE COMMENT '故障类型编码',
  category_name VARCHAR(50) NOT NULL UNIQUE COMMENT '故障类型名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故障报修类型字典表';

CREATE TABLE IF NOT EXISTS repair_priority (
  priority_code VARCHAR(30) PRIMARY KEY COMMENT '报修优先级编码',
  priority_name VARCHAR(30) NOT NULL UNIQUE COMMENT '报修优先级名称',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值，数值越大越紧急'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故障报修优先级字典表';

CREATE TABLE IF NOT EXISTS repair_status (
  status_code VARCHAR(30) PRIMARY KEY COMMENT '报修状态编码',
  status_name VARCHAR(30) NOT NULL UNIQUE COMMENT '报修状态名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故障报修状态字典表';

CREATE TABLE IF NOT EXISTS repair (
  repair_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '报修单号',
  room_no VARCHAR(20) NOT NULL COMMENT '报修房间号',
  cust_id INT COMMENT '报修客户',
  reporter_emp_id INT COMMENT '登记报修员工',
  category_id INT NOT NULL COMMENT '故障类型',
  priority_code VARCHAR(30) NOT NULL DEFAULT 'normal' COMMENT '报修优先级',
  status_code VARCHAR(30) NOT NULL DEFAULT 'pending' COMMENT '报修状态',
  fault_title VARCHAR(80) NOT NULL COMMENT '故障标题',
  fault_desc VARCHAR(255) NOT NULL COMMENT '故障描述',
  contact_phone VARCHAR(20) COMMENT '报修联系人电话',
  repair_emp_id INT COMMENT '维修员工',
  result_desc VARCHAR(255) COMMENT '维修结果说明',
  submit_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '报修提交时间',
  accept_time DATETIME COMMENT '维修受理时间',
  finish_time DATETIME COMMENT '维修完成时间',
  CONSTRAINT fk_repair_room
    FOREIGN KEY (room_no) REFERENCES room(room_no)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_repair_customer
    FOREIGN KEY (cust_id) REFERENCES customer(cust_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_repair_reporter
    FOREIGN KEY (reporter_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_repair_category
    FOREIGN KEY (category_id) REFERENCES repair_category(category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_repair_priority
    FOREIGN KEY (priority_code) REFERENCES repair_priority(priority_code)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_repair_status
    FOREIGN KEY (status_code) REFERENCES repair_status(status_code)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_repair_employee
    FOREIGN KEY (repair_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_3nf_repair_accept_time CHECK (accept_time IS NULL OR accept_time >= submit_time),
  CONSTRAINT ck_3nf_repair_finish_time CHECK (finish_time IS NULL OR finish_time >= submit_time),
  INDEX idx_repair_room_status (room_no, status_code),
  INDEX idx_repair_category (category_id),
  INDEX idx_repair_priority (priority_code),
  INDEX idx_repair_customer (cust_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故障报修表单';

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

CREATE TABLE IF NOT EXISTS complaint_status (
  status_code VARCHAR(30) PRIMARY KEY COMMENT '投诉状态编码',
  status_name VARCHAR(30) NOT NULL UNIQUE COMMENT '投诉状态名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='投诉状态字典表';

CREATE TABLE IF NOT EXISTS complaint (
  comp_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '投诉单号',
  cust_id INT COMMENT '投诉客户',
  order_id INT COMMENT '关联订单',
  status_code VARCHAR(30) NOT NULL DEFAULT 'pending' COMMENT '投诉状态编码',
  comp_desc VARCHAR(255) NOT NULL COMMENT '投诉描述',
  emp_id INT COMMENT '处理投诉员工',
  res_desc VARCHAR(255) COMMENT '处理结果描述',
  submit_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '投诉提交时间',
  handle_time DATETIME COMMENT '处理时间',
  CONSTRAINT fk_complaint_customer
    FOREIGN KEY (cust_id) REFERENCES customer(cust_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_complaint_order
    FOREIGN KEY (order_id) REFERENCES hotel_order(order_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_complaint_status
    FOREIGN KEY (status_code) REFERENCES complaint_status(status_code)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_complaint_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_complaint_customer (cust_id),
  INDEX idx_complaint_status (status_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='投诉信息表';

CREATE TABLE IF NOT EXISTS finance_out_type (
  out_type_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '支出类型主键',
  out_type_name VARCHAR(30) NOT NULL UNIQUE COMMENT '支出类型名称'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='支出类型字典表';

CREATE TABLE IF NOT EXISTS finance_out (
  out_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '支出编号',
  out_type_id INT NOT NULL COMMENT '支出类型',
  out_amount DECIMAL(10, 2) NOT NULL COMMENT '支出金额',
  out_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '支出时间',
  pay_emp_id INT COMMENT '操作员工',
  remark VARCHAR(255) COMMENT '支出备注',
  CONSTRAINT fk_out_type
    FOREIGN KEY (out_type_id) REFERENCES finance_out_type(out_type_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_out_employee
    FOREIGN KEY (pay_emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT ck_3nf_out_amount CHECK (out_amount >= 0),
  INDEX idx_out_time (out_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='财务支出表';

CREATE TABLE IF NOT EXISTS sys_log (
  log_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '日志编号',
  emp_id INT COMMENT '关联操作人',
  operate_type VARCHAR(30) NOT NULL COMMENT '操作类型',
  operate_content VARCHAR(255) NOT NULL COMMENT '操作详细内容',
  operate_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  ip_addr VARCHAR(50) COMMENT '操作设备 IP',
  CONSTRAINT fk_log_employee
    FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_log_employee_time (emp_id, operate_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统操作日志表';
