# 数据库脚本（宠物医疗平台）

<!-- || 按执行顺序追加，仅凭本文件即可在新机器上完整重建数据库 || -->

## 2026-11-30 16:46:37 初始化数据库与业务表

```sql
CREATE DATABASE IF NOT EXISTS tang_pet_medical DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE tang_pet_medical;

CREATE TABLE IF NOT EXISTS tang_pet_category (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  tang_english_name VARCHAR(50) NOT NULL COMMENT '英文名称',
  tang_description VARCHAR(255) NOT NULL COMMENT '分类简介',
  tang_feature VARCHAR(255) NOT NULL COMMENT '饲养特点',
  tang_pet_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '在册宠物数量',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (tang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物分类表';

INSERT INTO tang_pet_category (tang_name, tang_english_name, tang_description, tang_feature, tang_pet_count) VALUES
('猫咪', 'Cat', '优雅独立的家庭伴侣，适合公寓饲养', '性格温顺、爱干净，需定期驱虫与疫苗', 326),
('狗狗', 'Dog', '忠诚亲人，需要充足陪伴与户外运动', '活泼好动、易训练，建议每日遛弯', 418),
('仓鼠', 'Hamster', '体型小巧，饲养成本较低', '夜行性动物，笼养占地小，注意保温', 152),
('兔子', 'Rabbit', '安静温顺的草食宠物', '需持续提供干草磨牙，怕热需通风', 96),
('龙猫', 'Chinchilla', '毛发浓密，需要定期沙浴', '怕热需恒温环境，饲养温度 18-24℃', 64),
('鹦鹉', 'Parrot', '聪明好动，部分品种可学人语', '需要较多陪伴，鸣叫声较大', 58),
('乌龟', 'Turtle', '慢节奏、寿命较长的爬宠', '耐饥饿，需晒背与稳定水温', 73),
('观赏鱼', 'Ornamental Fish', '观赏性强，适合点缀居室', '需控制水温与水质，定期换水', 210);

CREATE TABLE IF NOT EXISTS tang_service (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_type VARCHAR(20) NOT NULL COMMENT '服务类型：foster 寄养 / transport 托运 / home 上门',
  tang_name VARCHAR(50) NOT NULL COMMENT '服务名称',
  tang_description VARCHAR(255) NOT NULL COMMENT '服务说明',
  tang_price DECIMAL(10,2) NOT NULL COMMENT '价格',
  tang_price_unit VARCHAR(20) NOT NULL COMMENT '计价单位',
  tang_duration VARCHAR(30) NOT NULL COMMENT '服务时长',
  tang_tags VARCHAR(120) NOT NULL COMMENT '服务标签，逗号分隔',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (tang_id),
  KEY tang_idx_service_type (tang_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='寄养/托运/上门服务表';

INSERT INTO tang_service (tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags) VALUES
('foster', '标准寄养间', '独立隔间，每日两次喂食与清洁，适合短期寄养', 68.00, '元/天', '1 天起', '独立隔间,每日清洁,视频反馈'),
('foster', '豪华宠物套房', '带监控与独立活动区，24 小时专人看护', 128.00, '元/天', '1 天起', '独立套房,24小时看护,实时监控'),
('foster', '猫咪专属寄养', '猫爬架与独立猫砂区，降低陌生环境应激', 88.00, '元/天', '1 天起', '猫咪专区,安静环境,每日陪玩'),
('foster', '长期寄养套餐', '7 天以上优惠，含每日遛弯与上门取送', 58.00, '元/天', '7 天起', '长期优惠,每日遛弯,免费接送'),
('transport', '市内宠物专车', '恒温车厢，专人陪同，市内门到门接送', 88.00, '元/次', '约 1-2 小时', '恒温车厢,专人陪同,门到门'),
('transport', '跨城空运托运', '全程航空箱，代办检疫与运输手续', 380.00, '元/次', '按航线', '航空箱,手续代办,全程跟踪'),
('transport', '高铁随行托运', '铁路宠物托运，专人接送站并办理交接', 220.00, '元/次', '按车次', '铁路托运,接送站,专人交接'),
('transport', '上门接送服务', '工作人员上门接送，途中提供实时定位', 68.00, '元/次', '约 1 小时', '上门接送,实时定位,安全固定'),
('home', '上门喂养', '每日上门喂食换水、清理猫砂并反馈视频', 58.00, '元/次', '约 40 分钟', '喂食换水,清理猫砂,视频反馈'),
('home', '上门遛狗', '专业遛狗师 45 分钟陪玩与如厕引导', 48.00, '元/次', '45 分钟', '专业遛狗,路线规划,如厕引导'),
('home', '上门洗澡护理', '携带便携设备上门洗护，含吹干与修剪指甲', 128.00, '元/次', '约 90 分钟', '便携设备,洗护吹干,修剪指甲'),
('home', '上门健康巡查', '护理师检查精神、饮食、排泄情况并出具反馈', 78.00, '元/次', '约 30 分钟', '健康检查,情况记录,专业反馈');

CREATE TABLE IF NOT EXISTS tang_product (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_type VARCHAR(20) NOT NULL COMMENT '商品类型：clothing 服装 / toy 玩具 / snack 零食 / medicine 药品',
  tang_name VARCHAR(50) NOT NULL COMMENT '商品名称',
  tang_brand VARCHAR(50) NOT NULL COMMENT '品牌',
  tang_price DECIMAL(10,2) NOT NULL COMMENT '售价',
  tang_stock INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '库存',
  tang_spec VARCHAR(50) NOT NULL COMMENT '规格',
  tang_description VARCHAR(255) NOT NULL COMMENT '商品描述',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (tang_id),
  KEY tang_idx_product_type (tang_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物商品表';

INSERT INTO tang_product (tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description) VALUES
('clothing', '纯棉宠物卫衣', '喵趣', 69.00, 120, 'S/M/L/XL', '柔软纯棉面料，四季可穿的日常卫衣'),
('clothing', '防泼水冲锋衣', '汪星人', 129.00, 80, 'M/L/XL', '外层防泼水，雨天散步不湿身'),
('clothing', '针织毛衣', '暖爪', 89.00, 96, 'S/M/L', '秋冬保暖针织，弹性贴合不勒身'),
('clothing', '反光雨衣', '夜行者', 99.00, 64, 'M/L/XL', '全身反光条设计，夜间出行更安全'),
('clothing', '夏季凉感背心', '清凉派', 59.00, 150, 'S/M/L', '凉感面料，户外活动降温防晒'),
('clothing', '节日斗篷', '萌宠节', 79.00, 45, '均码', '节日造型斗篷，拍照出片利器'),
('clothing', '牵引胸背套装', '稳牵', 139.00, 70, 'S/M/L', '胸背受力均匀，搭配可调节牵引绳'),
('clothing', '保暖加绒马甲', '暖爪', 109.00, 58, 'M/L/XL', '加绒内里，严寒天气户外保暖'),
('toy', '耐咬磨牙绳结', '咬咬乐', 29.00, 200, '中号', '棉绳编织，清洁牙齿同时消耗精力'),
('toy', '发声毛绒玩具', '毛球屋', 39.00, 180, '单个', '内置发声器，吸引宠物注意力'),
('toy', '自动逗猫棒', '喵趣', 79.00, 90, '充电款', '自动摆动羽毛，适合独处时玩耍'),
('toy', '激光逗猫笔', '喵趣', 49.00, 140, 'USB 充电', '多图案激光，互动训练不伤眼'),
('toy', '漏食慢食球', '慢食家', 45.00, 160, '小/中号', '滚动漏食，减缓进食速度保护肠胃'),
('toy', '弹力飞盘', '汪星人', 35.00, 130, '直径 20cm', '软胶材质，抛接不伤牙齿'),
('toy', '猫咪隧道', '毛球屋', 69.00, 85, '折叠款', '可折叠收纳，躲藏与追逐一体'),
('toy', '智能互动球', '智宠', 159.00, 40, '充电款', '自动避障滚动，远程语音互动'),
('snack', '鸡胸肉干', '鲜宠厨房', 25.00, 300, '150g', '低温烘焙鸡胸肉，高蛋白低脂肪'),
('snack', '冻干三文鱼粒', '鲜宠厨房', 59.00, 150, '100g', '整块冻干，保留营养与口感'),
('snack', '磨牙洁齿棒', '洁齿宝', 32.00, 260, '10 支装', '纤维纹理，咀嚼时帮助清洁牙垢'),
('snack', '猫条混合装', '喵趣', 39.00, 220, '30 支装', '三种口味混合，营养膏体易吸收'),
('snack', '羊奶酪粒', '牧场宠', 45.00, 180, '200g', '低乳糖羊奶酪，训练奖励首选'),
('snack', '冻干蛋黄', '鲜宠厨房', 36.00, 190, '120g', '蛋黄冻干，亮泽毛发补充卵磷脂'),
('snack', '低敏火鸡肉粒', '牧场宠', 55.00, 120, '150g', '单一肉源，适合敏感体质宠物'),
('snack', '蔬果磨牙饼干', '洁齿宝', 28.00, 240, '180g', '添加南瓜与胡萝卜，酥脆好消化'),
('medicine', '体外驱虫滴剂', '安宠', 68.00, 150, '3 支装', '滴颈背部使用，预防跳蚤与蜱虫'),
('medicine', '体内驱虫片', '安宠', 45.00, 180, '4 片装', '按体重喂服，驱除肠道寄生虫'),
('medicine', '宠物益生菌', '肠胃宝', 59.00, 200, '30 袋', '调节肠道菌群，缓解软便与应激'),
('medicine', '关节营养软骨素', '健骨灵', 129.00, 90, '60 粒装', '补充软骨素与葡萄糖胺，适合老年犬猫'),
('medicine', '皮肤舒缓喷剂', '皮安', 49.00, 130, '100ml', '缓解皮肤瘙痒与红肿，温和不刺激'),
('medicine', '耳道清洁液', '耳净', 39.00, 160, '120ml', '清洁耳道分泌物，减少异味'),
('medicine', '眼部护理滴液', '亮眼', 42.00, 140, '50ml', '清洁眼周，缓解泪痕与轻微炎症'),
('medicine', '宠物感冒颗粒', '康宠', 36.00, 110, '10 袋', '针对打喷嚏、流涕等轻微感冒症状');

CREATE TABLE IF NOT EXISTS tang_appointment (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_owner_name VARCHAR(30) NOT NULL COMMENT '主人姓名',
  tang_phone VARCHAR(20) NOT NULL COMMENT '联系电话',
  tang_pet_name VARCHAR(30) NOT NULL COMMENT '宠物名称',
  tang_department VARCHAR(30) NOT NULL COMMENT '就诊科室',
  tang_visit_date DATE NOT NULL COMMENT '预约日期',
  tang_symptom VARCHAR(255) NOT NULL COMMENT '症状描述',
  tang_status VARCHAR(20) NOT NULL DEFAULT '待就诊' COMMENT '预约状态',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (tang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='看病预约表';

INSERT INTO tang_appointment (tang_owner_name, tang_phone, tang_pet_name, tang_department, tang_visit_date, tang_symptom, tang_status) VALUES
('张女士', '13800001111', '奶糖', '内科', '2026-12-01', '连续两天食欲下降、精神偏差', '待就诊'),
('李先生', '13900002222', '豆豆', '外科', '2026-12-01', '后腿跛行，疑似扭伤', '待就诊'),
('王女士', '13700003333', '布丁', '皮肤科', '2026-12-02', '背部脱毛伴瘙痒', '待就诊'),
('赵先生', '13600004444', '大福', '口腔科', '2026-12-02', '口臭明显，牙结石较多', '待就诊'),
('陈女士', '13500005555', '咪咪', '内科', '2026-11-28', '频繁呕吐，已就诊拿药', '已完成'),
('周先生', '13400006666', '球球', '影像科', '2026-11-27', 'X 光检查骨折恢复情况', '已完成'),
('吴女士', '13300007777', '小七', '眼科', '2026-12-03', '眼部分泌物增多，轻度红肿', '待就诊'),
('郑先生', '13200008888', '阿黄', '内科', '2026-11-29', '疫苗接种前常规体检', '已完成');
```

## 2026-12-03 15:50:42 新增宠物托运热门城市表

```sql
USE tang_pet_medical;

CREATE TABLE IF NOT EXISTS tang_transport_city (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_city_name VARCHAR(30) NOT NULL COMMENT '城市名称',
  tang_title VARCHAR(50) NOT NULL COMMENT '城市展示标题',
  tang_description VARCHAR(255) NOT NULL COMMENT '城市线路说明',
  tang_tags VARCHAR(120) NOT NULL COMMENT '运输方式标签，逗号分隔',
  tang_sort INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '展示排序，数字越小越靠前',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (tang_id),
  KEY tang_idx_city_sort (tang_sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物托运热门城市表';

INSERT INTO tang_transport_city (tang_city_name, tang_title, tang_description, tang_tags, tang_sort) VALUES
('北京', '北京宠物托运', '北京出发至全国的航空托运、宠物专车与跨省搬家带宠，可预约上门取宠。', '航空托运,宠物专车,上门取宠', 1),
('上海', '上海宠物托运', '上海上门取宠、江浙沪城际运输，以及上海到北京、广州、成都等跨城线路。', '门到门,航空托运,城际专车', 2),
('广州', '广州宠物托运', '华南出发的航空与专车托运，覆盖广州到深圳、武汉、长沙等热门线路。', '航空托运,宠物专车,铁路托运', 3),
('深圳', '深圳宠物托运', '深圳到广州、长沙、武汉、上海等线路，支持专车、顺风车与跨省托运。', '宠物专车,宠物顺风车,门到门', 4),
('杭州', '杭州宠物托运', '杭州到上海、南京、北京等城际与跨省线路，适合异地接宠、搬家和假期返乡。', '城际专车,航空托运,上门取宠', 5),
('成都', '成都宠物托运', '成都到重庆、西安、上海、北京等线路，长途重点关注途中照护与交接反馈。', '宠物专车,航空托运,门到门', 6),
('武汉', '武汉宠物托运', '中部城市出发的宠物托运，铁路与专车接驳方便，可衔接跨省运输。', '铁路托运,宠物专车,航空托运', 7),
('南京', '南京宠物托运', '南京到上海、杭州、北京等线路，支持江浙沪周边城际与跨省托运。', '城际专车,门到门,航空托运', 8),
('重庆', '重庆宠物托运', '重庆到成都、贵阳、西安、武汉等线路，适合成渝短途与跨省接宠。', '城际专车,宠物顺风车,上门取宠', 9),
('西安', '西安宠物托运', '西安到成都、郑州、兰州、北京等方向，长途建议提前准备检疫材料。', '航空托运,宠物专车,铁路托运', 10),
('天津', '天津宠物托运', '天津到北京、济南、石家庄、沈阳等线路，关注京津冀接驳与上门取送。', '京津冀专车,门到门,航空托运', 11),
('苏州', '苏州宠物托运', '苏州到上海、杭州、南京、无锡等周边线路，适合短途专车与上门取送。', '城际专车,宠物顺风车,上门取宠', 12);
```

## 2026-12-03 17:00:00 用户表、登录会话表与 AI 对话日志表

说明：密码字段按「盐:scrypt 哈希」存储，盐为 16 字节随机数的十六进制字符串，
哈希为 64 字节 scrypt 结果；以下 8 个测试账号的明文密码统一为 `Tang123456`。

```sql
USE tang_pet_medical;

CREATE TABLE IF NOT EXISTS tang_user (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_username VARCHAR(30) NOT NULL COMMENT '登录用户名',
  tang_phone VARCHAR(20) NOT NULL COMMENT '手机号',
  tang_password VARCHAR(255) NOT NULL COMMENT '密码：盐:scrypt哈希',
  tang_nickname VARCHAR(30) NOT NULL COMMENT '昵称',
  tang_role VARCHAR(10) NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (tang_id),
  UNIQUE KEY tang_uk_user_username (tang_username),
  UNIQUE KEY tang_uk_user_phone (tang_phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE IF NOT EXISTS tang_user_session (
  tang_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_token CHAR(64) NOT NULL COMMENT '登录令牌',
  tang_user_id INT UNSIGNED NOT NULL COMMENT '用户主键',
  tang_expire_time DATETIME NOT NULL COMMENT '过期时间',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (tang_id),
  UNIQUE KEY tang_uk_session_token (tang_token),
  KEY tang_idx_session_user (tang_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录会话表';

CREATE TABLE IF NOT EXISTS tang_ai_log (
  tang_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_question VARCHAR(255) NOT NULL COMMENT '用户提问',
  tang_answer TEXT NOT NULL COMMENT 'AI 回复',
  tang_model VARCHAR(50) NOT NULL COMMENT '调用的模型名称',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '对话时间',
  PRIMARY KEY (tang_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 客服对话日志表';

INSERT INTO tang_user (tang_id, tang_username, tang_phone, tang_password, tang_nickname, tang_role, tang_create_time) VALUES
(1, 'tangxiao', '13800000001', '420801690ceb75302342af1bb773075b:cb435f704406d11c088cb5d00e2b576ba59334b0a48daade5ea9fb7219664bc60813b70b3b4461293b893807c7cb921f0a179b31dd4cd595ffe3b35eddc62709', '唐笑', 'admin', '2026-12-03 16:16:20'),
(2, 'tang_zhang', '13800000002', '30bb7bf7dcb7367a1b843644ff374b1c:ea829b9c2e3060b8e42b73447f115bede65c59ca365383644d22f59cebdb45d526e2e1a00083bae8dfe4f38558ac865e77c72c470dd9f82c6efd9458f9d22118', '张女士', 'user', '2026-12-03 16:16:20'),
(3, 'tang_li', '13800000003', '1aadcb0e642d85612a5aed2679e14019:4feefe9ff3741ef102ce5953f6998f404a9d12566b59432a412ed9163d6d9ee51cf9e64df55f426c417ece169e09c08672d400b8ca8431252b0521b237d31c9f', '李先生', 'user', '2026-12-03 16:16:20'),
(4, 'tang_wang', '13800000004', '192edcb97cd554a3438ba5a62077b42a:4f6ef4ede7c583a59c9b1c73e6a37c47271e838d4aae58f7b0750260a5edb1ff8853a170b4e4a00f90269cc5d364c3981c870c3c0edecf1a7b0a3b4dd0a40480', '王女士', 'user', '2026-12-03 16:16:20'),
(5, 'tang_zhao', '13800000005', 'b58f40c9ba968d76dabd41c6eabb2dba:3834518903112f3876b63fb22cd8493aee0889531bef464a48ab976df526b9365b76fd69b16e0258769dcc6e30510bdf4e2414747badd83984c0907911fc2a07', '赵先生', 'user', '2026-12-03 16:16:20'),
(6, 'tang_chen', '13800000006', 'be18f562cf61d6aa827608da77d9d3be:a589fdaae122f9dd26cba9285a888fbc53048ad483c01890ca959175c9dec04023cd4b5782ee3fd88932707a7189c0eb70b9ddc1b33e70319b9d4ab1fe3950b8', '陈女士', 'user', '2026-12-03 16:16:20'),
(7, 'tang_zhou', '13800000007', '2655832d148196fa9f78b9cf5e3bbc1d:15c045126f7528c3bf5726ccec358ae52dddc945cabb6b42cc1c6ef0dd288ca86bea59a8194ceb29dffb90ad1159ce1e832d0b24c100c138efeb53f129a5f4f9', '周先生', 'user', '2026-12-03 16:16:20'),
(8, 'tang_wu', '13800000008', '3f3e128266b3389871c3192104f6f10d:f653134da60b9def79021930cc341a7986689b4b5ddcb772f6d2302e4e208e092f6339bf09040bfe4453ed6771d79b8070a638f38765a24f569b9fbb3779e18d', '吴女士', 'user', '2026-12-03 16:16:20');

INSERT INTO tang_ai_log (tang_id, tang_question, tang_answer, tang_model, tang_create_time) VALUES
(1, '猫咪最近食欲下降怎么办？', '建议先观察猫咪的精神状态与饮水情况，记录持续天数；若超过 24 小时不进食或伴随呕吐，请尽快在平台预约内科就诊。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(2, '宠物寄养需要带什么东西？', '建议携带常用粮食、牵引绳或航空箱、疫苗与驱虫记录，以及熟悉的玩具，能帮助宠物更快适应寄养环境。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(3, '跨省托运狗狗需要哪些手续？', '一般需要检疫证明与疫苗记录，航空托运还需符合航空箱要求。可在宠物托运页选择线路并预约上门取宠。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(4, '幼犬一天喂几次比较合适？', '3 个月以内的幼犬建议每天 3-4 次少量多餐，4-6 个月可减为 3 次，并逐步过渡到成犬喂养节奏。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(5, '狗狗洗澡后一直挠痒怎么办？', '可能是皮肤干燥或过敏，建议检查是否有红疹与皮屑，避免频繁洗澡，必要时预约皮肤科检查。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(6, '商城里的驱虫药怎么选？', '需根据宠物体重与年龄选择，体外驱虫与体内驱虫作用不同。处方类药品请遵医嘱，拿不准可先咨询在线客服。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(7, '上门喂猫服务包含哪些内容？', '上门喂养包含喂食换水、清理猫砂、观察精神状态，并会拍摄视频反馈，适合短期出差或旅行。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46'),
(8, '预约就诊后可以改期吗？', '可以。请提前联系前台说明预约编号与新的时间，我们会根据当日号源为您调整。', 'Qwen/Qwen2.5-7B-Instruct', '2026-12-03 16:18:46');
```

-- 新增管理员账号 GLY123（密码：123456），密码按「盐:scrypt哈希」存储
INSERT IGNORE INTO tang_user (tang_username, tang_phone, tang_password, tang_nickname, tang_role)
VALUES ('GLY123', '13900000999', 'fd9a17cbe78b675baa463a9a21c9d653:f0882b0b0d518ee63aa548fb8113327a4dbdbf9720ecdaa39a71eed76aafda26d2963de17c680a20bbbd17bca3ac06ca4eaff7c92c1f007229ee5de872a7ea83', '管理员GLY', 'admin');

## 2026-12-05 11:14:27 新增商品评价表

```sql
CREATE TABLE IF NOT EXISTS tang_review (
  tang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  tang_product_id INT UNSIGNED NOT NULL COMMENT '商品编号',
  tang_user_name VARCHAR(40) NOT NULL COMMENT '评价人昵称',
  tang_rating TINYINT UNSIGNED NOT NULL DEFAULT 5 COMMENT '评分 1-5',
  tang_content VARCHAR(255) NOT NULL COMMENT '评价内容',
  tang_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评价时间',
  PRIMARY KEY (tang_id),
  KEY tang_review_product_idx (tang_product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品评价表';

INSERT INTO tang_review (tang_product_id, tang_user_name, tang_rating, tang_content, tang_create_time) VALUES
(1, '张女士', 5, '面料很柔软，猫咪穿上不抗拒，洗过一次也没有变形，值得回购。', '2026-11-18 10:24:00'),
(1, '李先生', 4, '尺码偏小一点，建议买大一码，整体做工不错，走线整齐。', '2026-11-21 15:06:00'),
(2, '王小姐', 5, '下雨天遛狗神器，防水效果肉眼可见，口袋设计也很实用。', '2026-11-19 09:12:00'),
(9, '陈先生', 5, '狗狗非常喜欢，绳结很结实，玩了一周也没有咬坏。', '2026-11-20 18:40:00'),
(9, '刘女士', 4, '尺寸比想象中大一些，适合中型犬，猫咪玩起来有点吃力。', '2026-11-23 11:35:00'),
(17, '赵同学', 5, '冻干颗粒很香，挑食的猫也爱吃，已经回购第三次了。', '2026-11-17 20:18:00'),
(17, '周女士', 4, '分量足，猫咪吃完没有软便，包装密封性可以再加强。', '2026-11-22 13:47:00'),
(25, '吴先生', 5, '按医嘱使用的，包装正规，说明书清楚，用后症状明显缓解。', '2026-11-16 08:52:00'),
(25, '郑女士', 4, '效果不错，就是滴剂味道有点重，猫咪一开始比较抗拒。', '2026-11-24 16:21:00'),
(26, '孙先生', 5, '驱虫很省心，拌在饭里就吃了，客服也耐心解答用量问题。', '2026-11-25 10:03:00'),
(33, '钱女士', 5, '做工扎实，细节处理很好，宠物用着舒服，物流也快。', '2026-11-26 14:29:00'),
(34, '冯先生', 4, '整体满意，性价比高，希望后续多出几个颜色可选。', '2026-11-27 19:55:00');
```

## 2026-12-05 19:05:52 删除重复商品（激光逗猫笔 id=38，保留 id=12）

```sql
DELETE FROM tang_product WHERE tang_id = 38;
```

## 2026-12-05 19:13:42 补充玩具类商品评价（id 10-16，每个 2 条，共 14 条）

```sql
INSERT INTO tang_review (tang_product_id, tang_user_name, tang_rating, tang_content, tang_create_time) VALUES
(10, '陈女士', 5, '一按就发出吱吱声，我家狗狗叼着满屋跑，毛绒很软不掉毛，洗了也没变形。', '2026-11-18 14:20:00'),
(10, '刘先生', 4, '发声器挺灵敏的，就是声音有点大，半夜玩有点吵，白天互动很合适。', '2026-11-22 09:45:00'),
(11, '林女士', 5, '自动旋转太解放双手了，猫咪能自己玩好久，充电一次能用好几天，很省心。', '2026-11-19 16:30:00'),
(11, '黄先生', 4, '猫主子很喜欢追着玩，就是底座略轻，容易被扑倒，建议压个重物。', '2026-11-24 20:10:00'),
(12, '苏女士', 5, '红点很亮，猫咪疯狂追，USB 充电很方便不用换电池，性价比超高。', '2026-11-17 11:05:00'),
(12, '何先生', 4, '逗猫神器，猫咪玩得很开心，就是要注意别照到眼睛，用完记得收好。', '2026-11-23 15:50:00'),
(13, '许女士', 5, '漏食孔大小合适，狗狗要滚好久才能吃完，进食速度明显慢下来了，还能消耗精力。', '2026-11-20 10:15:00'),
(13, '曹先生', 4, '材质挺耐咬的，清洗也方便，就是装粮口稍小，倒粮时要有点耐心。', '2026-11-25 18:35:00'),
(14, '高女士', 5, '弹力很好，抛出去能飞很远，狗狗接得可开心了，边缘软软的也不怕伤到嘴。', '2026-11-18 08:40:00'),
(14, '罗先生', 4, '户外互动必备，耐咬程度不错，就是颜色在草地上不太显眼，建议买亮色。', '2026-11-26 17:25:00'),
(15, '梁女士', 5, '猫咪超爱钻来钻去，中间还有响纸和吊球，能玩一下午，折叠收纳也不占地方。', '2026-11-21 13:00:00'),
(15, '宋先生', 4, '做工不错，钢丝支撑挺结实，就是我家猫太胖，钻进去有点挤，适合苗条猫咪。', '2026-11-27 19:15:00'),
(16, '邓女士', 5, '智能滚动还会自动避障，猫咪追着满屋跑，不在家时也不怕它无聊了，很值得买。', '2026-11-19 09:30:00'),
(16, '谢先生', 4, '反应灵敏，猫咪很感兴趣，就是在地毯上滚得没地板顺畅，瓷砖地面试着最好。', '2026-11-24 21:40:00');
```

## 2026-12-05 19:16:53 玩具类商品追加评价（id 9-16，每个再补 2 条，共 16 条，现每个玩具 4 条）

```sql
INSERT INTO tang_review (tang_product_id, tang_user_name, tang_rating, tang_content, tang_create_time) VALUES
(9, '赵女士', 5, '绳结很结实，我家金毛啃了一周都没散，洁齿效果也不错，口气清新了不少。', '2026-11-28 10:20:00'),
(9, '钱先生', 4, '耐咬度可以，就是绳子会有点掉絮，建议定期更换，整体性价比不错。', '2026-11-29 15:40:00'),
(10, '孙女士', 5, '造型可爱，狗狗爱不释手，睡觉都要抱着，发声设计很吸引它。', '2026-11-28 09:15:00'),
(10, '周先生', 4, '毛绒手感好，就是发声器位置有点偏，狗狗有时候咬不响，需要按准位置。', '2026-11-30 14:30:00'),
(11, '吴女士', 5, '多种速度可调，猫咪百玩不腻，终于不用我举着逗猫棒手酸了。', '2026-11-28 16:50:00'),
(11, '郑先生', 4, '运转声音能接受，猫很喜欢，就是羽毛头容易被抓秃，希望多出几个替换头。', '2026-11-30 20:05:00'),
(12, '王女士', 5, '笔身小巧好携带，红点距离远也清晰，猫咪运动量明显增加了。', '2026-11-29 11:25:00'),
(12, '冯先生', 4, '续航不错，充一次用好久，就是开关键有点紧，希望后续改进。', '2026-11-30 18:45:00'),
(13, '蒋女士', 5, '狗狗吃饭不再狼吞虎咽了，一边玩一边吃，还能锻炼智商，很满意。', '2026-11-28 08:55:00'),
(13, '沈先生', 4, '滚动顺畅不卡粮，就是大型犬玩起来声音有点大，其他都挺好。', '2026-11-30 13:20:00'),
(14, '韩女士', 5, '飞盘很轻但飞得稳，我家边牧一学就会接，材质耐咬不伤牙。', '2026-11-29 09:35:00'),
(14, '杨先生', 4, '回弹性好，落地也能弹起来，就是雨天玩完要记得擦干，容易沾灰。', '2026-11-30 16:10:00'),
(15, '朱女士', 5, '两只猫在里面捉迷藏玩疯了，响纸声特别吸引它们，质量超出预期。', '2026-11-28 14:45:00'),
(15, '秦先生', 4, '展开和折叠都很方便，就是连接线头要检查一下，整体很值得入手。', '2026-11-30 19:30:00'),
(16, '尤女士', 5, '上班时打开手机就能陪猫玩，自动模式很智能，猫咪再也不孤单了。', '2026-11-29 10:50:00'),
(16, '许先生', 4, '避障灵敏，不会卡在家具底下，就是充电口是老式的，希望换 Type-C。', '2026-11-30 21:15:00');
```
