-- ข้อมูลตั้งต้นสำหรับทดลองระบบ (ไม่ต้องรันถ้าย้ายข้อมูลจาก Firestore ด้วย scripts/migrate-from-firestore.js)
USE kung;

-- ผู้ดูแลระบบ: admin / admin1234  (เปลี่ยนรหัสผ่านหลังติดตั้ง)
INSERT IGNORE INTO admin (id, username, password_hash, name) VALUES
  ('admin-1', 'admin', '$2b$10$BS.HPRvwywODLmAlk/NYc.FY.tO05HC.GbA0Rc6FMYHS2qvwoNQZC', 'ผู้ดูแลระบบ');

INSERT IGNORE INTO farm  (id, name)  VALUES ('farm-1', 'ฟาร์ม 1');
INSERT IGNORE INTO farmp (id, name)  VALUES ('farmp-1', 'ฟาร์มเพาะ 1');
INSERT IGNORE INTO spc   (id, name)  VALUES ('spc-1', 'กุ้งขาวแวนนาไม'), ('spc-2', 'กุ้งกุลาดำ');
INSERT IGNORE INTO food  (id, food)  VALUES ('food-1', 'อาหารเม็ดเบอร์ 1');

-- ตาราง %feed ต้องใส่ค่าจริงของฟาร์ม (ย้ายจาก Firestore อัตโนมัติด้วยสคริปต์ migrate)
-- ตัวอย่างรูปแบบ:
-- INSERT INTO perfeed (MBW, feed_pct) VALUES (2.0, 6.0), (2.1, 5.9);
