-- ระบบบันทึกการเลี้ยงกุ้งรายสัปดาห์ (MySQL / MariaDB)
CREATE DATABASE IF NOT EXISTS kung CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kung;

-- ผู้ดูแลระบบ (สำนักงาน)
CREATE TABLE IF NOT EXISTS admin (
  id            VARCHAR(40)  PRIMARY KEY,
  username      VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  title         VARCHAR(50)  NOT NULL DEFAULT '',
  name          VARCHAR(100) NOT NULL DEFAULT '',
  surname       VARCHAR(100) NOT NULL DEFAULT '',
  img           MEDIUMTEXT
);

-- ฟาร์ม, ฟาร์มเพาะ (แหล่งลูกกุ้ง), ชนิดกุ้ง, อาหาร
CREATE TABLE IF NOT EXISTS farm  (id VARCHAR(40) PRIMARY KEY, name VARCHAR(100) NOT NULL, color VARCHAR(20) NOT NULL DEFAULT '#fff');
CREATE TABLE IF NOT EXISTS farmp (id VARCHAR(40) PRIMARY KEY, name VARCHAR(100) NOT NULL, color VARCHAR(20) NOT NULL DEFAULT '#fff');
CREATE TABLE IF NOT EXISTS spc   (id VARCHAR(40) PRIMARY KEY, name VARCHAR(100) NOT NULL, color VARCHAR(20) NOT NULL DEFAULT '#fff');
CREATE TABLE IF NOT EXISTS food  (id VARCHAR(40) PRIMARY KEY, food VARCHAR(100) NOT NULL, color VARCHAR(20) NOT NULL DEFAULT '#fff');

-- บ่อ: status 'e' = บ่อว่าง, '-' = กำลังเลี้ยง, 'YYYY-MM-DD' = ล้างบ่อแล้ว (เก็บเป็นประวัติ)
CREATE TABLE IF NOT EXISTS sump (
  id         VARCHAR(40)  PRIMARY KEY,
  farm_id    VARCHAR(40)  NOT NULL,
  name       VARCHAR(100) NOT NULL,
  ord        INT          NOT NULL DEFAULT 0,
  area       DECIMAL(10,2) NOT NULL DEFAULT 0,   -- ไร่
  let_count  INT          NOT NULL DEFAULT 0,    -- จำนวนกุ้งที่ปล่อย (ตัว)
  farmp_id   VARCHAR(40)  NULL,
  food_id    VARCHAR(40)  NULL,
  spc_id     VARCHAR(40)  NULL,
  start_date DATE         NULL,                  -- วันปล่อยกุ้ง (ใช้คำนวณอายุ)
  status     VARCHAR(10)  NOT NULL DEFAULT 'e',
  message    VARCHAR(100) NOT NULL DEFAULT '',   -- ปริมาณอาหารที่สำนักงานส่งให้ผู้ดูแลบ่อ (กก.)
  send       TINYINT(1)   NOT NULL DEFAULT 0,    -- ส่งแจ้งเตือน LINE ไปแล้ว
  INDEX (farm_id),
  FOREIGN KEY (farm_id) REFERENCES farm(id)
);

-- ผู้ดูแลบ่อ (เกษตรกร)
CREATE TABLE IF NOT EXISTS user (
  id            VARCHAR(40)  PRIMARY KEY,
  username      VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  title         VARCHAR(50)  NOT NULL DEFAULT '',
  name          VARCHAR(100) NOT NULL DEFAULT '',
  surname       VARCHAR(100) NOT NULL DEFAULT '',
  img           MEDIUMTEXT,
  sump_id       VARCHAR(40)  NULL,
  FOREIGN KEY (sump_id) REFERENCES sump(id) ON DELETE SET NULL
);

-- บันทึกรายสัปดาห์ (สุ่มจับกุ้ง)
CREATE TABLE IF NOT EXISTS weeklytable (
  seq           BIGINT AUTO_INCREMENT UNIQUE,  -- insertion order (tie-break for equal times)
  id            VARCHAR(40) PRIMARY KEY,
  sump_id       VARCHAR(40) NOT NULL,
  time          DATETIME    NOT NULL,
  random_num    DECIMAL(10,2) NOT NULL,   -- จำนวนที่สุ่ม (ตัว)
  random_weight DECIMAL(10,3) NOT NULL,   -- น้ำหนักที่สุ่ม (กก.)
  pH            DECIMAL(4,2)  NULL,
  INDEX (sump_id, time),
  FOREIGN KEY (sump_id) REFERENCES sump(id) ON DELETE CASCADE
);

-- อาหารที่ให้ต่อวัน
CREATE TABLE IF NOT EXISTS fooday (
  seq           BIGINT AUTO_INCREMENT UNIQUE,  -- insertion order (tie-break for equal times)
  id      VARCHAR(40) PRIMARY KEY,
  sump_id VARCHAR(40) NOT NULL,
  time    DATETIME    NOT NULL,
  food    DECIMAL(10,2) NOT NULL,         -- กก.
  INDEX (sump_id, time),
  FOREIGN KEY (sump_id) REFERENCES sump(id) ON DELETE CASCADE
);

-- ตาราง %อาหารต่อน้ำหนักตัว: MBW = น้ำหนักกุ้งเฉลี่ย (กรัม/ตัว)
CREATE TABLE IF NOT EXISTS perfeed (
  MBW      DECIMAL(6,1) PRIMARY KEY,
  feed_pct DECIMAL(6,2) NOT NULL
);
