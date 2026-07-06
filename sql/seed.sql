SET NAMES utf8mb4;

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
  ((SELECT role_id FROM employee_role WHERE role_code = 'manager'), '系统管理员', 35, '男', 6500.00, '江西省南昌市红谷滩区', '13800000001', 'admin', '123456', '在职', '2024-01-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'front_desk'), '前台员工A', 24, '女', 4200.00, '江西省南昌市东湖区', '13800000002', 'front001', '123456', '在职', '2025-03-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'front_desk'), '前台员工B', 27, '男', 4500.00, '江西省南昌市西湖区', '13800000005', 'front002', '123456', '在职', '2025-06-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'cleaner'), '保洁员工', 42, '女', 3600.00, '江西省南昌市青山湖区', '13800000003', 'clean001', '123456', '在职', '2025-04-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'maintenance'), '维修员工', 39, '男', 4300.00, '江西省南昌市青云谱区', '13800000004', 'repair001', '123456', '在职', '2025-05-01'),
  ((SELECT role_id FROM employee_role WHERE role_code = 'finance'), '财务员工', 31, '女', 5200.00, '江西省南昌市经开区', '13800000006', 'finance001', '123456', '在职', '2025-02-15');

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
  ('101', (SELECT type_id FROM room_type WHERE type_name = '标准间'), 'available', 1, 25.00, '空调、电视、独立卫浴', 'ZakoInn-101', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('102', (SELECT type_id FROM room_type WHERE type_name = '标准间'), 'available', 1, 25.00, '空调、电视、独立卫浴', 'ZakoInn-102', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('103', (SELECT type_id FROM room_type WHERE type_name = '标准间'), 'available', 1, 25.00, '空调、电视、独立卫浴', 'ZakoInn-103', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('201', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'available', 2, 28.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-201', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('202', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'available', 2, 28.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-202', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('203', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'available', 2, 28.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-203', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('204', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'available', 2, 28.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-204', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('205', (SELECT type_id FROM room_type WHERE type_name = '大床房'), 'cleaning', 2, 28.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-205', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('301', (SELECT type_id FROM room_type WHERE type_name = '三人间'), 'available', 3, 35.00, '空调、电视、独立卫浴、加床空间', 'ZakoInn-301', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('302', (SELECT type_id FROM room_type WHERE type_name = '三人间'), 'available', 3, 35.00, '空调、电视、独立卫浴、加床空间', 'ZakoInn-302', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('401', (SELECT type_id FROM room_type WHERE type_name = '套房'), 'available', 4, 48.00, '空调、电视、独立卫浴、客厅', 'ZakoInn-401', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('402', (SELECT type_id FROM room_type WHERE type_name = '套房'), 'available', 4, 48.00, '空调、电视、独立卫浴、客厅', 'ZakoInn-402', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001'));

INSERT IGNORE INTO customer
  (vip_id, cust_name, cust_age, cust_phone, cust_idcard, cust_sex, cust_remark)
VALUES
  ((SELECT vip_id FROM vip_level WHERE vip_name = '普通'), '张三', 28, '13900000001', '360102199901010011', '男', '普通客户'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '银卡'), '李四', 26, '13900000002', '360102199802020022', '女', '商务出行'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '金卡'), '王五', 32, '13900000003', '360102199703030033', '男', '提前预订'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '普通'), '赵敏', 29, '13900000004', '360102199704040044', '女', '偏好安静房间'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '银卡'), '陈晨', 35, '13900000005', '360102198905050055', '男', '常住客户'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '金卡'), '刘芳', 41, '13900000006', '360102198306060066', '女', '家庭出行'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '普通'), '孙浩', 23, '13900000007', '360102200107070077', '男', '首次入住'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '银卡'), '周洁', 30, '13900000008', '360102199408080088', '女', '需要发票'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '金卡'), '吴磊', 37, '13900000009', '360102198709090099', '男', '偏好高楼层'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '普通'), '郑欣', 25, '13900000010', '360102199910100010', '女', '旅游入住'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '银卡'), '钱伟', 45, '13900000011', '360102197911110011', '男', '公司协议客户'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '金卡'), '冯雪', 33, '13900000012', '360102199112120012', '女', '延迟退房需求'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '普通'), '曹阳', 27, '13900000013', '360102199713130013', '男', '短住客户'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '银卡'), '蒋怡', 31, '13900000014', '360102199314140014', '女', '偏好无烟房'),
  ((SELECT vip_id FROM vip_level WHERE vip_name = '金卡'), '韩林', 39, '13900000015', '360102198515150015', '男', '贵宾客户');

INSERT INTO hotel_order
  (cust_id, type_id, room_no, status_code, order_re_checkin, expected_checkout_time, room_rate, deposit, emp_id, pay_method_id, order_act_checkin, order_act_checkout)
VALUES
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000001'), (SELECT type_id FROM room_type WHERE type_name = '标准间'), '101', 'pending', '2026-07-08 14:00:00', '2026-07-09 12:00:00', 188.00, 100.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), (SELECT method_id FROM payment_method WHERE method_code = 'wechat'), NULL, NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000002'), (SELECT type_id FROM room_type WHERE type_name = '大床房'), '201', 'living', '2026-07-06 14:00:00', '2026-07-08 12:00:00', 198.00, 100.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), (SELECT method_id FROM payment_method WHERE method_code = 'alipay'), '2026-07-06 14:20:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000003'), (SELECT type_id FROM room_type WHERE type_name = '套房'), '401', 'living', '2026-07-06 16:00:00', '2026-07-09 12:00:00', 328.00, 300.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), (SELECT method_id FROM payment_method WHERE method_code = 'bank_card'), '2026-07-06 16:15:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000004'), (SELECT type_id FROM room_type WHERE type_name = '三人间'), '301', 'pending', '2026-07-10 15:00:00', '2026-07-11 12:00:00', 268.00, 150.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), (SELECT method_id FROM payment_method WHERE method_code = 'cash'), NULL, NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000005'), (SELECT type_id FROM room_type WHERE type_name = '标准间'), '102', 'checked_out', '2026-07-01 14:00:00', '2026-07-02 12:00:00', 188.00, 100.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), (SELECT method_id FROM payment_method WHERE method_code = 'wechat'), NULL, '2026-07-02 11:30:00'),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000006'), (SELECT type_id FROM room_type WHERE type_name = '三人间'), '302', 'checked_out', '2026-07-03 14:00:00', '2026-07-05 12:00:00', 268.00, 150.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), (SELECT method_id FROM payment_method WHERE method_code = 'alipay'), NULL, '2026-07-05 10:45:00'),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000007'), (SELECT type_id FROM room_type WHERE type_name = '大床房'), NULL, 'cancelled', '2026-07-04 14:00:00', '2026-07-05 12:00:00', 198.00, 0.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), (SELECT method_id FROM payment_method WHERE method_code = 'cash'), NULL, NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000008'), (SELECT type_id FROM room_type WHERE type_name = '套房'), '402', 'pending', '2026-07-12 14:00:00', '2026-07-14 12:00:00', 328.00, 300.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), (SELECT method_id FROM payment_method WHERE method_code = 'bank_card'), NULL, NULL);

INSERT IGNORE INTO shop_goods
  (goods_name, goods_price, goods_stock, goods_supplier, goods_unit)
VALUES
  ('矿泉水', 3.00, 100, '本地供应商', '瓶'),
  ('方便面', 6.00, 50, '本地供应商', '桶'),
  ('牙刷套装', 5.00, 80, '日用品供应商', '套'),
  ('毛巾', 18.00, 40, '日用品供应商', '条'),
  ('拖鞋', 8.00, 60, '日用品供应商', '双'),
  ('咖啡包', 4.00, 90, '饮品供应商', '包');

SET @goods_water = (SELECT goods_id FROM shop_goods WHERE goods_name = '矿泉水' LIMIT 1);
SET @goods_noodle = (SELECT goods_id FROM shop_goods WHERE goods_name = '方便面' LIMIT 1);
SET @goods_toothbrush = (SELECT goods_id FROM shop_goods WHERE goods_name = '牙刷套装' LIMIT 1);
SET @goods_coffee = (SELECT goods_id FROM shop_goods WHERE goods_name = '咖啡包' LIMIT 1);

INSERT INTO room_consume
  (order_id, goods_id, consume_num, unit_price, consume_time)
VALUES
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), @goods_water, 2, 3.00, '2026-07-06 18:30:00'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), @goods_noodle, 1, 6.00, '2026-07-06 21:10:00'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000003') AND room_no = '401' LIMIT 1), @goods_coffee, 3, 4.00, '2026-07-07 09:20:00'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000005') AND room_no = '102' LIMIT 1), @goods_toothbrush, 1, 5.00, '2026-07-01 20:00:00');

INSERT INTO order_charge
  (order_id, charge_type_id, charge_name, quantity, unit_price, charge_time, remark)
VALUES
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), (SELECT charge_type_id FROM charge_type WHERE charge_code = 'service'), '加送被褥服务费', 1, 20.00, '2026-07-06 19:00:00', '住客要求加送被褥'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000003') AND room_no = '401' LIMIT 1), (SELECT charge_type_id FROM charge_type WHERE charge_code = 'overtime'), '延迟退房预收', 1, 60.00, '2026-07-07 10:00:00', '预计延迟退房'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000005') AND room_no = '102' LIMIT 1), (SELECT charge_type_id FROM charge_type WHERE charge_code = 'damage'), '杯具破损赔偿', 1, 30.00, '2026-07-02 10:50:00', '退房查房发现杯具破损');

INSERT INTO payment
  (order_id, method_id, emp_id, payment_type, amount, pay_time, remark)
VALUES
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000001') AND room_no = '101' LIMIT 1), (SELECT method_id FROM payment_method WHERE method_code = 'wechat'), (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '收款', 100.00, '2026-07-05 10:00:00', '预订押金'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), (SELECT method_id FROM payment_method WHERE method_code = 'alipay'), (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '收款', 298.00, '2026-07-06 14:25:00', '入住押金及首日房费'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000003') AND room_no = '401' LIMIT 1), (SELECT method_id FROM payment_method WHERE method_code = 'bank_card'), (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '收款', 628.00, '2026-07-06 16:20:00', '套房押金及预收款'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000005') AND room_no = '102' LIMIT 1), (SELECT method_id FROM payment_method WHERE method_code = 'wechat'), (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '收款', 223.00, '2026-07-02 11:20:00', '退房结算收款'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000007') LIMIT 1), (SELECT method_id FROM payment_method WHERE method_code = 'cash'), (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '退款', 50.00, '2026-07-04 09:30:00', '取消订单退还订金');

INSERT INTO repair
  (room_no, cust_id, reporter_emp_id, category_id, priority_code, status_code, fault_title, fault_desc, contact_phone, repair_emp_id, result_desc, submit_time, accept_time, finish_time)
VALUES
  ('102', (SELECT cust_id FROM customer WHERE cust_phone = '13900000005'), (SELECT emp_id FROM employee WHERE emp_account = 'front001'), (SELECT category_id FROM repair_category WHERE category_code = 'electrical'), 'urgent', 'pending', '空调不制冷', '客人退房后发现空调制冷效果异常，需要尽快检查。', '13900000005', NULL, NULL, '2026-07-02 12:10:00', NULL, NULL),
  ('202', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), (SELECT category_id FROM repair_category WHERE category_code = 'plumbing'), 'normal', 'processing', '卫生间漏水', '卫生间洗手台下方持续渗水，已安排维修。', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'repair001'), '已受理，等待配件到货。', '2026-07-05 09:30:00', '2026-07-05 10:00:00', NULL),
  ('302', (SELECT cust_id FROM customer WHERE cust_phone = '13900000006'), (SELECT emp_id FROM employee WHERE emp_account = 'front001'), (SELECT category_id FROM repair_category WHERE category_code = 'furniture'), 'low', 'finished', '床头柜抽屉松动', '床头柜抽屉滑轨松动，已完成加固。', '13900000006', (SELECT emp_id FROM employee WHERE emp_account = 'repair001'), '已更换滑轨并完成复检。', '2026-07-05 11:00:00', '2026-07-05 11:20:00', '2026-07-05 12:10:00'),
  ('204', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), (SELECT category_id FROM repair_category WHERE category_code = 'network'), 'normal', 'cancelled', '网络连接不稳定', '前台误报，复查后网络正常。', NULL, NULL, '复查后取消报修。', '2026-07-04 16:00:00', NULL, NULL);

INSERT INTO complaint
  (cust_id, order_id, status_code, comp_desc, emp_id, res_desc, submit_time, handle_time)
VALUES
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000002'), (SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), 'pending', '入住时等待时间较长，希望优化前台办理速度。', NULL, NULL, '2026-07-06 15:00:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000003'), (SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000003') AND room_no = '401' LIMIT 1), 'processing', '房间欢迎水果未及时送达。', (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '已联系客房服务补送。', '2026-07-06 18:00:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000005'), (SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000005') AND room_no = '102' LIMIT 1), 'resolved', '退房发票开具等待较久。', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '已补开发票并电话致歉。', '2026-07-02 13:00:00', '2026-07-02 14:00:00'),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000008'), (SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000008') AND room_no = '402' LIMIT 1), 'closed', '预订确认短信未收到。', (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '已人工确认订单并关闭。', '2026-07-05 17:30:00', '2026-07-05 18:00:00');

INSERT INTO clean_record
  (room_no, emp_id, clean_time, clean_status, remark)
VALUES
  ('205', (SELECT emp_id FROM employee WHERE emp_account = 'clean001'), '2026-07-06 10:00:00', '待二次清理', '客房布草待补齐'),
  ('302', (SELECT emp_id FROM employee WHERE emp_account = 'clean001'), '2026-07-05 13:00:00', '已打扫', '退房后常规清洁完成'),
  ('103', (SELECT emp_id FROM employee WHERE emp_account = 'clean001'), '2026-07-06 09:20:00', '已打扫', '日常空房巡检');

INSERT INTO finance_out
  (out_type_id, out_amount, out_time, pay_emp_id, remark)
VALUES
  ((SELECT out_type_id FROM finance_out_type WHERE out_type_name = '水电'), 860.00, '2026-07-01 09:00:00', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '月初水电预缴'),
  ((SELECT out_type_id FROM finance_out_type WHERE out_type_name = '维修耗材'), 320.00, '2026-07-05 15:00:00', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '采购水管配件和空调滤网'),
  ((SELECT out_type_id FROM finance_out_type WHERE out_type_name = '日用品采购'), 480.00, '2026-07-03 11:30:00', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '补充牙刷、拖鞋、毛巾等客用品');
