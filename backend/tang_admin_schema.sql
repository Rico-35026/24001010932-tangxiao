-- ============================================================
-- 宠物医疗平台 · 后台管理系统 建表 SQL
-- 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03
-- 数据库：MySQL 8.0+  字符集：utf8mb4  引擎：InnoDB
-- 说明：本文件包含后台管理涉及的全部数据表（用户认证 + 商品/服务/预约三大实体）
--       可直接在 MySQL Workbench 中全选执行。
-- ============================================================

-- 创建数据库（若不存在）
CREATE DATABASE IF NOT EXISTS `tang_pet_medical`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE `tang_pet_medical`;

-- ------------------------------------------------------------
-- 1. 用户表（后台登录认证，role=admin 为管理员）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_user` (
  `tang_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_username` VARCHAR(30) NOT NULL COMMENT '登录用户名',
  `tang_phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `tang_password` VARCHAR(255) NOT NULL COMMENT '密码：盐:scrypt哈希',
  `tang_nickname` VARCHAR(30) NOT NULL COMMENT '昵称',
  `tang_role` VARCHAR(10) NOT NULL DEFAULT 'user' COMMENT '角色：user 普通用户 / admin 管理员',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`tang_id`),
  UNIQUE KEY `tang_uk_user_username` (`tang_username`),
  UNIQUE KEY `tang_uk_user_phone` (`tang_phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ------------------------------------------------------------
-- 2. 登录会话表（Token 鉴权）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_user_session` (
  `tang_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_token` CHAR(64) NOT NULL COMMENT '登录令牌',
  `tang_user_id` INT UNSIGNED NOT NULL COMMENT '用户主键',
  `tang_expire_time` DATETIME NOT NULL COMMENT '过期时间',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  UNIQUE KEY `tang_uk_session_token` (`tang_token`),
  KEY `tang_idx_session_user` (`tang_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录会话表';

-- ------------------------------------------------------------
-- 3. 商品表（后台管理实体 1：增删改查）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_product` (
  `tang_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_type` VARCHAR(20) NOT NULL COMMENT '商品类型：clothing 服装 / toy 玩具 / snack 零食 / medicine 药品',
  `tang_name` VARCHAR(50) NOT NULL COMMENT '商品名称',
  `tang_brand` VARCHAR(50) NOT NULL COMMENT '品牌',
  `tang_price` DECIMAL(10,2) NOT NULL COMMENT '售价',
  `tang_stock` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '库存',
  `tang_spec` VARCHAR(50) NOT NULL COMMENT '规格',
  `tang_description` VARCHAR(255) NOT NULL COMMENT '商品描述',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  KEY `tang_idx_product_type` (`tang_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物商品表';

-- ------------------------------------------------------------
-- 4. 服务表（后台管理实体 2：增删改查）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_service` (
  `tang_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_type` VARCHAR(20) NOT NULL COMMENT '服务类型：foster 寄养 / transport 托运 / home 上门',
  `tang_name` VARCHAR(50) NOT NULL COMMENT '服务名称',
  `tang_description` VARCHAR(255) NOT NULL COMMENT '服务说明',
  `tang_price` DECIMAL(10,2) NOT NULL COMMENT '价格',
  `tang_price_unit` VARCHAR(20) NOT NULL COMMENT '计价单位（如：元/次、元/天）',
  `tang_duration` VARCHAR(30) NOT NULL COMMENT '服务时长',
  `tang_tags` VARCHAR(120) NOT NULL COMMENT '服务标签，逗号分隔',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  KEY `tang_idx_service_type` (`tang_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='寄养/托运/上门服务表';

-- ------------------------------------------------------------
-- 5. 预约表（后台管理实体 3：增删改查）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_appointment` (
  `tang_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_owner_name` VARCHAR(30) NOT NULL COMMENT '主人姓名',
  `tang_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `tang_pet_name` VARCHAR(30) NOT NULL COMMENT '宠物名称',
  `tang_department` VARCHAR(30) NOT NULL COMMENT '就诊科室',
  `tang_visit_date` DATE NOT NULL COMMENT '预约日期',
  `tang_symptom` VARCHAR(255) NOT NULL COMMENT '症状描述',
  `tang_status` VARCHAR(20) NOT NULL DEFAULT '待就诊' COMMENT '预约状态：待就诊 / 已完成 / 已取消',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='看病预约表';

-- ------------------------------------------------------------
-- 6. 宠物分类表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_pet_category` (
  `tang_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `tang_english_name` VARCHAR(50) NOT NULL COMMENT '英文名称',
  `tang_description` VARCHAR(255) NOT NULL COMMENT '分类简介',
  `tang_feature` VARCHAR(255) NOT NULL COMMENT '饲养特点',
  `tang_pet_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '在册宠物数量',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物分类表';

-- ------------------------------------------------------------
-- 7. 托运热门城市表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_transport_city` (
  `tang_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_city_name` VARCHAR(30) NOT NULL COMMENT '城市名称',
  `tang_title` VARCHAR(50) NOT NULL COMMENT '城市展示标题',
  `tang_description` VARCHAR(255) NOT NULL COMMENT '城市线路说明',
  `tang_tags` VARCHAR(120) NOT NULL COMMENT '运输方式标签，逗号分隔',
  `tang_sort` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '展示排序，数字越小越靠前',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  KEY `tang_idx_city_sort` (`tang_sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物托运热门城市表';

-- ------------------------------------------------------------
-- 8. AI 客服对话日志表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tang_ai_log` (
  `tang_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_question` VARCHAR(255) NOT NULL COMMENT '用户提问',
  `tang_answer` TEXT NOT NULL COMMENT 'AI 回复',
  `tang_model` VARCHAR(50) NOT NULL COMMENT '调用的模型名称',
  `tang_create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '对话时间',
  PRIMARY KEY (`tang_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 客服对话日志表';

-- ============================================================
-- 表创建完成。以下为各表测试数据（可选执行，每张表至少 8 条）
-- ============================================================

-- 用户表测试数据（管理员密码 123456，普通用户密码 Tang123456，均为 scrypt 加盐哈希）
INSERT IGNORE INTO `tang_user` (`tang_username`, `tang_phone`, `tang_password`, `tang_nickname`, `tang_role`) VALUES
('GLY123', '13900000999', 'fd9a17cbe78b675baa463a9a21c9d653:f0882b0b0d518ee63aa548fb8113327a4dbdbf9720ecdaa39a71eed76aafda26d2963de17c680a20bbbd17bca3ac06ca4eaff7c92c1f007229ee5de872a7ea83', '管理员GLY', 'admin');
