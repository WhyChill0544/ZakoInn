USE zakoinn;

INSERT INTO employee
  (emp_name, emp_age, emp_sex, emp_post, emp_salary, emp_address, emp_phone, emp_account, emp_pwd, emp_status, entry_time)
VALUES
  ('系统管理员', 35, '男', '店长', 6500.00, '江西省南昌市', '13800000001', 'admin', '123456', '在职', '2024-01-01'),
  ('前台员工', 24, '女', '前台', 4200.00, '江西省南昌市', '13800000002', 'front001', '123456', '在职', '2025-03-01'),
  ('保洁员工', 42, '女', '保洁', 3600.00, '江西省南昌市', '13800000003', 'clean001', '123456', '在职', '2025-04-01'),
  ('维修员工', 39, '男', '维修', 4300.00, '江西省南昌市', '13800000004', 'repair001', '123456', '在职', '2025-05-01');

INSERT INTO room_type_price
  (type_name, base_price, holiday_price, bed_num, max_people, type_desc)
VALUES
  ('标准间', 188.00, 238.00, 2, 2, '两张单人床，适合朋友或同事入住'),
  ('大床房', 198.00, 258.00, 1, 2, '一张双人大床，适合双人入住'),
  ('三人间', 268.00, 328.00, 3, 3, '三张单人床，适合多人入住'),
  ('套房', 328.00, 428.00, 2, 4, '带客厅，适合家庭入住');

INSERT INTO room
  (room_no, room_type, room_status, floor, room_area, room_price, room_facility, wifi, use_start_time, fault_desc, clean_emp_id)
VALUES
  ('101', '标准间', '空闲', 1, 25.00, 188.00, '空调、电视、独立卫浴', 'ZakoInn-101', '2024-01-01', NULL, 3),
  ('102', '标准间', '空闲', 1, 25.00, 188.00, '空调、电视、独立卫浴', 'ZakoInn-102', '2024-01-01', NULL, 3),
  ('201', '大床房', '空闲', 2, 28.00, 198.00, '空调、电视、独立卫浴', 'ZakoInn-201', '2024-01-01', NULL, 3),
  ('202', '大床房', '维修中', 2, 28.00, 198.00, '空调、电视、独立卫浴', 'ZakoInn-202', '2024-01-01', '空调故障', 3),
  ('301', '三人间', '空闲', 3, 35.00, 268.00, '空调、电视、独立卫浴', 'ZakoInn-301', '2024-01-01', NULL, 3),
  ('401', '套房', '空闲', 4, 48.00, 328.00, '空调、电视、独立卫浴、客厅', 'ZakoInn-401', '2024-01-01', NULL, 3);

INSERT INTO customer
  (cust_name, cust_age, cust_phone, cust_idcard, reserve_room_type, live_room_no, cust_sex, cust_remark, vip_level)
VALUES
  ('张三', 28, '13900000001', '360102199901010011', '标准间', NULL, '男', '普通客户', '普通'),
  ('李四', 26, '13900000002', '360102199802020022', '大床房', NULL, '女', '商务出行', '银卡'),
  ('王五', 32, '13900000003', '360102199703030033', '套房', NULL, '男', '提前预订', '金卡');

INSERT INTO hotel_order
  (cust_id, cust_name, cust_idcard, order_room_type, room_no, order_re_checkin, order_price, order_status, deposit, emp_id, pay_type)
VALUES
  (1, '张三', '360102199901010011', '标准间', '101', '2026-07-05 14:00:00', 188.00, '待入住', 100.00, 2, '微信支付'),
  (2, '李四', '360102199802020022', '大床房', '201', '2026-07-05 15:00:00', 198.00, '待入住', 100.00, 2, '支付宝支付');

INSERT INTO shop_goods
  (goods_name, goods_price, goods_stock, goods_supplier, goods_unit)
VALUES
  ('矿泉水', 3.00, 100, '本地供应商', '瓶'),
  ('方便面', 6.00, 50, '本地供应商', '桶'),
  ('牙刷套装', 5.00, 80, '日用品供应商', '套');

