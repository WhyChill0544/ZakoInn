INSERT IGNORE INTO employee_role (role_code, role_name) VALUES
  ('front_desk', '前台'),
  ('manager', '店长'),
  ('cleaner', '保洁'),
  ('maintenance', '维修'),
  ('finance', '财务');

INSERT IGNORE INTO room_status (status_code, status_name) VALUES
  ('available', '空闲'),
  ('occupied', '已入住'),
  ('maintenance', '维修中'),
  ('cleaning', '打扫中'),
  ('disabled', '停用');

INSERT IGNORE INTO order_status (status_code, status_name) VALUES
  ('pending', '待入住'),
  ('living', '已入住'),
  ('checked_out', '已退房'),
  ('cancelled', '取消');

INSERT IGNORE INTO payment_method (method_code, method_name) VALUES
  ('cash', '现金'),
  ('wechat', '微信'),
  ('alipay', '支付宝'),
  ('bank_card', '银行卡');

INSERT IGNORE INTO charge_type (charge_code, charge_name) VALUES
  ('room_fee', '房费'),
  ('goods', '小商品'),
  ('service', '服务费'),
  ('damage', '赔偿'),
  ('overtime', '超时费'),
  ('other', '其他');

INSERT IGNORE INTO vip_level (vip_name, discount_rate) VALUES
  ('普通', 1.00),
  ('银卡', 0.95),
  ('金卡', 0.90);

INSERT IGNORE INTO complaint_status (status_code, status_name) VALUES
  ('pending', '待处理'),
  ('processing', '处理中'),
  ('resolved', '已解决'),
  ('closed', '已关闭');

INSERT IGNORE INTO finance_out_type (out_type_name) VALUES
  ('工资'),
  ('水电'),
  ('维修耗材'),
  ('日用品采购'),
  ('其他');

INSERT IGNORE INTO repair_category (category_code, category_name) VALUES
  ('electrical', '电器故障'),
  ('plumbing', '水暖故障'),
  ('furniture', '家具损坏'),
  ('network', '网络故障'),
  ('cleaning', '清洁问题'),
  ('other', '其他故障');

INSERT IGNORE INTO repair_priority (priority_code, priority_name, sort_order) VALUES
  ('low', '低', 10),
  ('normal', '普通', 20),
  ('urgent', '紧急', 30);

INSERT IGNORE INTO repair_status (status_code, status_name) VALUES
  ('pending', '待处理'),
  ('processing', '维修中'),
  ('finished', '已修复'),
  ('cancelled', '已取消');

INSERT IGNORE INTO employee
  (role_id, emp_name, emp_age, emp_sex, emp_salary, emp_address, emp_phone, emp_account, emp_pwd, emp_status, entry_time)
VALUES
  ((SELECT role_id FROM employee_role WHERE role_code = 'manager'), '系统管理员', 35, '男', 6500.00, '江西省南昌市', '13800000001', 'admin', '123456', '在职', '2024-01-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'front_desk'), '前台员工', 24, '女', 4200.00, '江西省南昌市', '13800000002', 'front001', '123456', '在职', '2025-03-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'cleaner'), '保洁员工', 42, '女', 3600.00, '江西省南昌市', '13800000003', 'clean001', '123456', '在职', '2025-04-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'maintenance'), '维修员工', 39, '男', 4300.00, '江西省南昌市', '13800000004', 'repair001', '123456', '在职', '2025-05-01');

INSERT IGNORE INTO room_type (type_name, bed_num, max_people, type_desc) VALUES
  ('标准间', 2, 2, '两张单人床，适合朋友或同事入住'),
  ('大床房', 1, 2, '一张双人大床，适合双人入住'),
  ('三人间', 3, 3, '三张单人床，适合多人入住'),
  ('套房', 2, 4, '带客厅，适合家庭入住');

INSERT IGNORE INTO room_type_price (type_id, price_kind, price_amount, effective_from) VALUES
  ((SELECT type_id FROM room_type WHERE type_name = '标准间'), '平日', 188.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '标准间'), '节假日', 238.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '大床房'), '平日', 198.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '大床房'), '节假日', 258.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '三人间'), '平日', 268.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '三人间'), '节假日', 328.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '套房'), '平日', 328.00, '2024-01-01'),
  ((SELECT type_id FROM room_type WHERE type_name = '套房'), '节假日', 428.00, '2024-01-01');

INSERT IGNORE INTO room
  (room_no, type_id, status_code, floor, room_area, room_facility, wifi, use_start_time, fault_desc, clean_emp_id)
VALUES
  ('101', (SELECT type_id FROM room_type WHERE type_name = '标准间'), 'available', 1, 25.00, '空调、电视、独立卫浴', 'ZakoInn-101', '2024-01-01', NULL, 3),
  ('102', (SELECT type_id FROM room_type WHERE type_name = '标准间'), 'available', 1, 25.00, '空调、电视、独立卫浴', 'ZakoInn-102', '2024-01-01', NULL, 3),
  ('201', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'available', 2, 28.00, '空调、电视、独立卫浴', 'ZakoInn-201', '2024-01-01', NULL, 3),
  ('202', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'maintenance', 2, 28.00, '空调、电视、独立卫浴', 'ZakoInn-202', '2024-01-01', '空调故障', 3),
  ('301', (SELECT type_id FROM room_type WHERE type_name = '三人间'), 'available', 3, 35.00, '空调、电视、独立卫浴', 'ZakoInn-301', '2024-01-01', NULL, 3),
  ('401', (SELECT type_id FROM room_type WHERE type_name = '套房'), 'available', 4, 48.00, '空调、电视、独立卫浴、客厅', 'ZakoInn-401', '2024-01-01', NULL, 3);

INSERT IGNORE INTO customer
  (vip_id, cust_name, cust_age, cust_phone, cust_idcard, cust_sex, cust_remark)
VALUES
  ((SELECT vip_id FROM vip_level WHERE vip_name = '普通'), '张三', 28, '13900000001', '360102199901010011', '男', '普通客户'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '银卡'), '李四', 26, '13900000002', '360102199802020022', '女', '商务出行'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '金卡'), '王五', 32, '13900000003', '360102199703030033', '男', '提前预订');

INSERT IGNORE INTO hotel_order
  (cust_id, type_id, room_no, status_code, order_re_checkin, expected_checkout_time, room_rate, deposit, emp_id, pay_method_id)
VALUES
  (1, (SELECT type_id FROM room_type WHERE type_name = '标准间'), '101', 'pending', '2026-07-05 14:00:00', '2026-07-06 12:00:00', 188.00, 100.00, 2, (SELECT method_id FROM payment_method WHERE method_code = 'wechat')),
  (2, (SELECT type_id FROM room_type WHERE type_name = '大床房'), '201', 'pending', '2026-07-05 15:00:00', '2026-07-06 12:00:00', 198.00, 100.00, 2, (SELECT method_id FROM payment_method WHERE method_code = 'alipay'));

INSERT IGNORE INTO shop_goods
  (goods_name, goods_price, goods_stock, goods_supplier, goods_unit)
VALUES
  ('矿泉水', 3.00, 100, '本地供应商', '瓶'),
  ('方便面', 6.00, 50, '本地供应商', '桶'),
  ('牙刷套装', 5.00, 80, '日用品供应商', '套');
