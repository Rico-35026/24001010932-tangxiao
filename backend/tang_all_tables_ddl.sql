-- ============================================================
-- 宠物医疗平台 tang_pet_medical 全部建表语句（多行格式）
-- 导出时间：2026/12/3 19:42:56
-- ============================================================

USE `tang_pet_medical`;

-- tang_user
CREATE TABLE `tang_user` (
  `tang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_username` varchar(30) NOT NULL COMMENT '登录用户名',
  `tang_phone` varchar(20) NOT NULL COMMENT '手机号',
  `tang_password` varchar(255) NOT NULL COMMENT '密码：盐:scrypt哈希',
  `tang_nickname` varchar(30) NOT NULL COMMENT '昵称',
  `tang_role` varchar(10) NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`tang_id`),
  UNIQUE KEY `tang_uk_user_username` (`tang_username`),
  UNIQUE KEY `tang_uk_user_phone` (`tang_phone`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

-- tang_user_session
CREATE TABLE `tang_user_session` (
  `tang_id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_token` char(64) NOT NULL COMMENT '登录令牌',
  `tang_user_id` int unsigned NOT NULL COMMENT '用户主键',
  `tang_expire_time` datetime NOT NULL COMMENT '过期时间',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  UNIQUE KEY `tang_uk_session_token` (`tang_token`),
  KEY `tang_idx_session_user` (`tang_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录会话表';

-- tang_product
CREATE TABLE `tang_product` (
  `tang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_type` varchar(20) NOT NULL COMMENT '商品类型：clothing 服装 / toy 玩具 / snack 零食 / medicine 药品',
  `tang_name` varchar(50) NOT NULL COMMENT '商品名称',
  `tang_brand` varchar(50) NOT NULL COMMENT '品牌',
  `tang_price` decimal(10,2) NOT NULL COMMENT '售价',
  `tang_stock` int unsigned NOT NULL DEFAULT '0' COMMENT '库存',
  `tang_spec` varchar(50) NOT NULL COMMENT '规格',
  `tang_description` varchar(255) NOT NULL COMMENT '商品描述',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  KEY `tang_idx_product_type` (`tang_type`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='宠物商品表';

-- tang_service
CREATE TABLE `tang_service` (
  `tang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_type` varchar(20) NOT NULL COMMENT '服务类型：foster 寄养 / transport 托运 / home 上门',
  `tang_name` varchar(50) NOT NULL COMMENT '服务名称',
  `tang_description` varchar(255) NOT NULL COMMENT '服务说明',
  `tang_price` decimal(10,2) NOT NULL COMMENT '价格',
  `tang_price_unit` varchar(20) NOT NULL COMMENT '计价单位',
  `tang_duration` varchar(30) NOT NULL COMMENT '服务时长',
  `tang_tags` varchar(120) NOT NULL COMMENT '服务标签，逗号分隔',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  KEY `tang_idx_service_type` (`tang_type`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='寄养/托运/上门服务表';

-- tang_appointment
CREATE TABLE `tang_appointment` (
  `tang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_owner_name` varchar(30) NOT NULL COMMENT '主人姓名',
  `tang_phone` varchar(20) NOT NULL COMMENT '联系电话',
  `tang_pet_name` varchar(30) NOT NULL COMMENT '宠物名称',
  `tang_department` varchar(30) NOT NULL COMMENT '就诊科室',
  `tang_visit_date` date NOT NULL COMMENT '预约日期',
  `tang_symptom` varchar(255) NOT NULL COMMENT '症状描述',
  `tang_status` varchar(20) NOT NULL DEFAULT '待就诊' COMMENT '预约状态',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='看病预约表';

-- tang_pet_category
CREATE TABLE `tang_pet_category` (
  `tang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_name` varchar(50) NOT NULL COMMENT '分类名称',
  `tang_english_name` varchar(50) NOT NULL COMMENT '英文名称',
  `tang_description` varchar(255) NOT NULL COMMENT '分类简介',
  `tang_feature` varchar(255) NOT NULL COMMENT '饲养特点',
  `tang_pet_count` int unsigned NOT NULL DEFAULT '0' COMMENT '在册宠物数量',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='宠物分类表';

-- tang_transport_city
CREATE TABLE `tang_transport_city` (
  `tang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_city_name` varchar(30) NOT NULL COMMENT '城市名称',
  `tang_title` varchar(50) NOT NULL COMMENT '城市展示标题',
  `tang_description` varchar(255) NOT NULL COMMENT '城市线路说明',
  `tang_tags` varchar(120) NOT NULL COMMENT '运输方式标签，逗号分隔',
  `tang_sort` int unsigned NOT NULL DEFAULT '0' COMMENT '展示排序，数字越小越靠前',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tang_id`),
  KEY `tang_idx_city_sort` (`tang_sort`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='宠物托运热门城市表';

-- tang_ai_log
CREATE TABLE `tang_ai_log` (
  `tang_id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tang_question` varchar(255) NOT NULL COMMENT '用户提问',
  `tang_answer` text NOT NULL COMMENT 'AI 回复',
  `tang_model` varchar(50) NOT NULL COMMENT '调用的模型名称',
  `tang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '对话时间',
  PRIMARY KEY (`tang_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='AI 客服对话日志表';

