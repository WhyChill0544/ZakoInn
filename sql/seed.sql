SET NAMES utf8mb4;

INSERT IGNORE INTO employee
  (emp_name, emp_age, emp_sex, emp_post, emp_salary, emp_address, emp_phone, emp_account, emp_pwd, emp_status, entry_time)
VALUES
  ('系统管理员', 35, '男', '店长', 6500.00, '江西省南昌市红谷滩区', '13800000001', 'admin', '123456', '在职', '2024-01-01'),
  ('前台员工A', 24, '女', '前台', 4200.00, '江西省南昌市东湖区', '13800000002', 'front001', '123456', '在职', '2025-03-01'),
  ('前台员工B', 27, '男', '前台', 4500.00, '江西省南昌市西湖区', '13800000005', 'front002', '123456', '在职', '2025-06-01'),
  ('保洁员工', 42, '女', '保洁', 3600.00, '江西省南昌市青山湖区', '13800000003', 'clean001', '123456', '在职', '2025-04-01'),
  ('维修员工', 39, '男', '维修', 4300.00, '江西省南昌市青云谱区', '13800000004', 'repair001', '123456', '在职', '2025-05-01'),
  ('财务员工', 31, '女', '财务', 5200.00, '江西省南昌市经开区', '13800000006', 'finance001', '123456', '在职', '2025-02-15');

INSERT IGNORE INTO room_type_price
  (type_name, base_price, holiday_price, bed_num, max_people, type_desc)
VALUES
  ('标准间', 188.00, 238.00, 2, 2, '两张单人床，适合朋友或同事入住'),
  ('大床房', 198.00, 258.00, 1, 2, '一张双人大床，适合双人入住'),
  ('三人间', 268.00, 328.00, 3, 3, '三张单人床，适合多人入住'),
  ('套房', 328.00, 428.00, 2, 4, '带客厅，适合家庭入住');

INSERT IGNORE INTO room
  (room_no, room_type, room_status, floor, room_area, room_price, room_facility, wifi, use_start_time, fault_desc, clean_emp_id)
VALUES
  ('101', '标准间', '空闲', 1, 25.00, 188.00, '空调、电视、独立卫浴', 'ZakoInn-101', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('102', '标准间', '空闲', 1, 25.00, 188.00, '空调、电视、独立卫浴', 'ZakoInn-102', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('103', '标准间', '空闲', 1, 25.00, 188.00, '空调、电视、独立卫浴', 'ZakoInn-103', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('201', '大床房', '空闲', 2, 28.00, 198.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-201', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('202', '大床房', '空闲', 2, 28.00, 198.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-202', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('203', '大床房', '空闲', 2, 28.00, 198.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-203', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('204', '大床房', '空闲', 2, 28.00, 198.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-204', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('205', '大床房', '打扫中', 2, 28.00, 198.00, '空调、电视、独立卫浴、书桌', 'ZakoInn-205', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('301', '三人间', '空闲', 3, 35.00, 268.00, '空调、电视、独立卫浴、加床空间', 'ZakoInn-301', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('302', '三人间', '空闲', 3, 35.00, 268.00, '空调、电视、独立卫浴、加床空间', 'ZakoInn-302', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('401', '套房', '空闲', 4, 48.00, 328.00, '空调、电视、独立卫浴、客厅', 'ZakoInn-401', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001')),
  ('402', '套房', '空闲', 4, 48.00, 328.00, '空调、电视、独立卫浴、客厅', 'ZakoInn-402', '2024-01-01', NULL, (SELECT emp_id FROM employee WHERE emp_account = 'clean001'));

INSERT IGNORE INTO customer
  (cust_name, cust_age, cust_phone, cust_idcard, reserve_room_type, live_room_no, checkin_time, checkout_time, cust_sex, cust_remark, vip_level)
VALUES
  ('张三', 28, '13900000001', '360102199901010011', '标准间', NULL, NULL, NULL, '男', '普通客户', '普通'),
  ('李四', 26, '13900000002', '360102199802020022', '大床房', '201', '2026-07-06 14:20:00', NULL, '女', '商务出行', '银卡'),
  ('王五', 32, '13900000003', '360102199703030033', '套房', '401', '2026-07-06 16:15:00', NULL, '男', '提前预订', '金卡'),
  ('赵敏', 29, '13900000004', '360102199704040044', '三人间', NULL, NULL, NULL, '女', '偏好安静房间', '普通'),
  ('陈晨', 35, '13900000005', '360102198905050055', '标准间', '102', '2026-07-01 14:00:00', '2026-07-02 11:30:00', '男', '常住客户', '银卡'),
  ('刘芳', 41, '13900000006', '360102198306060066', '三人间', '302', '2026-07-03 14:00:00', '2026-07-05 10:45:00', '女', '家庭出行', '金卡'),
  ('孙浩', 23, '13900000007', '360102200107070077', '大床房', NULL, NULL, NULL, '男', '首次入住', '普通'),
  ('周洁', 30, '13900000008', '360102199408080088', '套房', NULL, NULL, NULL, '女', '需要发票', '银卡'),
  ('吴磊', 37, '13900000009', '360102198709090099', '标准间', NULL, NULL, NULL, '男', '偏好高楼层', '金卡'),
  ('郑欣', 25, '13900000010', '360102199910100010', '大床房', NULL, NULL, NULL, '女', '旅游入住', '普通'),
  ('钱伟', 45, '13900000011', '360102197911110011', '套房', NULL, NULL, NULL, '男', '公司协议客户', '银卡'),
  ('冯雪', 33, '13900000012', '360102199112120012', '三人间', NULL, NULL, NULL, '女', '延迟退房需求', '金卡'),
  ('曹阳', 27, '13900000013', '360102199713130013', '标准间', NULL, NULL, NULL, '男', '短住客户', '普通'),
  ('蒋怡', 31, '13900000014', '360102199314140014', '大床房', NULL, NULL, NULL, '女', '偏好无烟房', '银卡'),
  ('韩林', 39, '13900000015', '360102198515150015', '套房', NULL, NULL, NULL, '男', '贵宾客户', '金卡');

INSERT INTO hotel_order
  (cust_id, cust_name, cust_idcard, order_room_type, room_no, order_re_checkin, expected_checkout_time, order_price, order_status, deposit, emp_id, pay_type, order_act_checkin, order_act_checkout)
VALUES
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000001'), '张三', '360102199901010011', '标准间', '101', '2026-07-08 14:00:00', '2026-07-09 12:00:00', 188.00, '待入住', 100.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '微信支付', NULL, NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000002'), '李四', '360102199802020022', '大床房', '201', '2026-07-06 14:00:00', '2026-07-08 12:00:00', 198.00, '已入住', 100.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '支付宝支付', '2026-07-06 14:20:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000003'), '王五', '360102199703030033', '套房', '401', '2026-07-06 16:00:00', '2026-07-09 12:00:00', 328.00, '已入住', 300.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '银行卡支付', '2026-07-06 16:15:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000004'), '赵敏', '360102199704040044', '三人间', '301', '2026-07-10 15:00:00', '2026-07-11 12:00:00', 268.00, '待入住', 150.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '现金支付', NULL, NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000005'), '陈晨', '360102198905050055', '标准间', '102', '2026-07-01 14:00:00', '2026-07-02 12:00:00', 188.00, '已退房', 100.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '微信支付', NULL, '2026-07-02 11:30:00'),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000006'), '刘芳', '360102198306060066', '三人间', '302', '2026-07-03 14:00:00', '2026-07-05 12:00:00', 268.00, '已退房', 150.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '支付宝支付', NULL, '2026-07-05 10:45:00'),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000007'), '孙浩', '360102200107070077', '大床房', NULL, '2026-07-04 14:00:00', '2026-07-05 12:00:00', 198.00, '取消', 0.00, (SELECT emp_id FROM employee WHERE emp_account = 'front001'), '现金支付', NULL, NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000008'), '周洁', '360102199408080088', '套房', '402', '2026-07-12 14:00:00', '2026-07-14 12:00:00', 328.00, '待入住', 300.00, (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '银行卡支付', NULL, NULL);

INSERT INTO finance_income
  (order_id, income_amount, income_source, pay_type, pay_time, emp_id, deposit, deposit_back, remark)
VALUES
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000001') AND room_no = '101' LIMIT 1), 100.00, '押金', '微信', '2026-07-05 10:00:00', (SELECT emp_id FROM employee WHERE emp_account = 'front001'), 100.00, 0.00, '预订押金'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), 298.00, '房费', '支付宝', '2026-07-06 14:25:00', (SELECT emp_id FROM employee WHERE emp_account = 'front001'), 100.00, 0.00, '入住押金及首日房费'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000003') AND room_no = '401' LIMIT 1), 628.00, '房费', '银行卡', '2026-07-06 16:20:00', (SELECT emp_id FROM employee WHERE emp_account = 'front002'), 300.00, 0.00, '套房押金及预收款'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000005') AND room_no = '102' LIMIT 1), 223.00, '房费', '微信', '2026-07-02 11:20:00', (SELECT emp_id FROM employee WHERE emp_account = 'front001'), 100.00, 0.00, '退房结算收款'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000007') LIMIT 1), 50.00, '其他', '现金', '2026-07-04 09:30:00', (SELECT emp_id FROM employee WHERE emp_account = 'front001'), 0.00, 50.00, '取消订单退还订金');

INSERT INTO repair
  (room_no, cust_name, repair_content, repair_emp_id, repair_status, submit_time, start_time, finish_time)
VALUES
  ('102', '陈晨', '客人退房后发现空调制冷效果异常，需要尽快检查。', NULL, '待处理', '2026-07-02 12:10:00', NULL, NULL),
  ('202', NULL, '卫生间洗手台下方持续渗水，已安排维修。', (SELECT emp_id FROM employee WHERE emp_account = 'repair001'), '维修中', '2026-07-05 09:30:00', '2026-07-05 10:00:00', NULL),
  ('302', '刘芳', '床头柜抽屉滑轨松动，已完成加固。', (SELECT emp_id FROM employee WHERE emp_account = 'repair001'), '已修复', '2026-07-05 11:00:00', '2026-07-05 11:20:00', '2026-07-05 12:10:00');

INSERT INTO finance_out
  (out_amount, out_type, out_time, pay_emp_id, remark)
VALUES
  (860.00, '水电', '2026-07-01 09:00:00', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '月初水电预缴'),
  (320.00, '维修耗材', '2026-07-05 15:00:00', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '采购水管配件和空调滤网'),
  (480.00, '日用品采购', '2026-07-03 11:30:00', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '补充牙刷、拖鞋、毛巾等客用品');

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
  (order_id, room_no, goods_id, consume_num, consume_money, consume_time)
VALUES
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), '201', @goods_water, 2, 6.00, '2026-07-06 18:30:00'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000002') AND room_no = '201' LIMIT 1), '201', @goods_noodle, 1, 6.00, '2026-07-06 21:10:00'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000003') AND room_no = '401' LIMIT 1), '401', @goods_coffee, 3, 12.00, '2026-07-07 09:20:00'),
  ((SELECT order_id FROM hotel_order WHERE cust_id = (SELECT cust_id FROM customer WHERE cust_phone = '13900000005') AND room_no = '102' LIMIT 1), '102', @goods_toothbrush, 1, 5.00, '2026-07-01 20:00:00');

INSERT INTO clean_record
  (room_no, emp_id, clean_time, clean_status, remark)
VALUES
  ('205', (SELECT emp_id FROM employee WHERE emp_account = 'clean001'), '2026-07-06 10:00:00', '待二次清理', '客房布草待补齐'),
  ('302', (SELECT emp_id FROM employee WHERE emp_account = 'clean001'), '2026-07-05 13:00:00', '已打扫', '退房后常规清洁完成'),
  ('103', (SELECT emp_id FROM employee WHERE emp_account = 'clean001'), '2026-07-06 09:20:00', '已打扫', '日常空房巡检');

INSERT INTO complaint
  (cust_id, cust_name, comp_desc, emp_id, res_desc, submit_time, handle_time)
VALUES
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000002'), '李四', '入住时等待时间较长，希望优化前台办理速度。', NULL, NULL, '2026-07-06 15:00:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000003'), '王五', '房间欢迎水果未及时送达。', (SELECT emp_id FROM employee WHERE emp_account = 'front002'), '已联系客房服务补送。', '2026-07-06 18:00:00', NULL),
  ((SELECT cust_id FROM customer WHERE cust_phone = '13900000005'), '陈晨', '退房发票开具等待较久。', (SELECT emp_id FROM employee WHERE emp_account = 'finance001'), '已补开发票并电话致歉。', '2026-07-02 13:00:00', '2026-07-02 14:00:00');
