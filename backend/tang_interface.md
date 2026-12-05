# 接口文档

<!-- || 记录格式：接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 || -->

## 统一响应格式

所有接口返回统一 JSON 结构：

```json
{ "code": 0, "message": "ok", "data": { ... } }
```

- `code`：0 表示成功，非 0 表示失败（401 未登录、403 无权限、400 参数错误、404 不存在、500 服务器错误）
- `message`：提示信息（同时兼容 `msg` 字段，二者内容一致）
- `data`：业务数据，失败时为 `{}` 或 `null`

未登录示例：

```json
{ "code": 401, "message": "请先登录后再操作", "data": {} }
```

## 2026-11-30 16:18:24

**接口路径**：`/api/tang_database/connect`

**HTTP 方法**：`POST`

**请求参数**（`Content-Type: application/json`）

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user | string | 是 | 数据库用户名 |
| password | string | 是 | 数据库密码 |

请求示例：

```json
{ "user": "root", "password": "123456" }
```

**响应格式**：统一 JSON，`code = 0` 成功，非 0 失败。

连接成功示例（目标库已存在）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "user": "root",
    "host": "127.0.0.1",
    "port": 3306,
    "version": "8.0.43",
    "database": "tang_pet_medical",
    "databaseExists": true,
    "tables": ["tang_pet", "tang_owner"],
    "tableCount": 2
  }
}
```

目标库不存在时 `msg` 为 `数据库连接成功，目标库 tang_pet_medical 尚未创建`，`databaseExists` 为 `false`，`tables` 为空数组。

失败示例（用户名或密码错误）：

```json
{ "code": 500, "msg": "用户名或密码错误，请检查后重试", "data": {} }
```

参数为空示例：

```json
{ "code": 400, "msg": "请输入用户名", "data": {} }
```

**修改时间**：2026-11-30 16:18:24

---

## 2026-11-30 16:56:00 业务接口（分类 / 服务 / 商品 / 预约）

### 1. 宠物分类列表

**接口路径**：`/api/tang_pet/categories`

**HTTP 方法**：`GET`

**请求参数**：无

**响应格式**：

```json
{
  "code": 0,
  "msg": "宠物分类获取成功",
  "data": {
    "total": 8,
    "categories": [
      {
        "tang_id": 1,
        "tang_name": "猫咪",
        "tang_english_name": "Cat",
        "tang_description": "优雅独立的家庭伴侣，适合公寓饲养",
        "tang_feature": "性格温顺、爱干净，需定期驱虫与疫苗",
        "tang_pet_count": 326
      }
    ]
  }
}
```

**修改时间**：2026-11-30 16:56:00

### 2. 服务列表（寄养 / 托运 / 上门）

**接口路径**：`/api/tang_service/list`

**HTTP 方法**：`GET`

**请求参数**（query）：`type` 可选，取值 `foster` 寄养、`transport` 托运、`home` 上门；不传返回全部。

示例：`/api/tang_service/list?type=foster`

**响应格式**：

```json
{
  "code": 0,
  "msg": "服务列表获取成功",
  "data": {
    "type": "foster",
    "total": 4,
    "services": [
      {
        "tang_id": 1,
        "tang_type": "foster",
        "tang_name": "标准寄养间",
        "tang_description": "独立隔间，每日两次喂食与清洁，适合短期寄养",
        "tang_price": 68,
        "tang_price_unit": "元/天",
        "tang_duration": "1 天起",
        "tang_tags": ["独立隔间", "每日清洁", "视频反馈"]
      }
    ]
  }
}
```

类型非法时返回 `{ "code": 400, "msg": "不支持的服务类型", "data": {} }`。

**修改时间**：2026-11-30 16:56:00

### 3. 商品列表（服装 / 玩具 / 零食 / 药品）

**接口路径**：`/api/tang_product/list`

**HTTP 方法**：`GET`

**请求参数**（query）：
- `type` 可选，取值 `clothing`、`toy`、`snack`、`medicine`；不传返回全部。
- `limit` 可选，正整数，限制返回条数。

示例：`/api/tang_product/list?type=medicine&limit=3`

**响应格式**：

```json
{
  "code": 0,
  "msg": "商品列表获取成功",
  "data": {
    "type": "medicine",
    "total": 3,
    "products": [
      {
        "tang_id": 25,
        "tang_type": "medicine",
        "tang_name": "体外驱虫滴剂",
        "tang_brand": "安宠",
        "tang_price": 68,
        "tang_stock": 150,
        "tang_spec": "3 支装",
        "tang_description": "滴颈背部使用，预防跳蚤与蜱虫"
      }
    ]
  }
}
```

**修改时间**：2026-11-30 16:56:00

### 4. 预约记录列表

**接口路径**：`/api/tang_appointment/list`

**HTTP 方法**：`GET`

**请求参数**：无（返回最近 10 条）

**响应格式**：

```json
{
  "code": 0,
  "msg": "预约记录获取成功",
  "data": {
    "total": 8,
    "departments": ["内科", "外科", "皮肤科", "口腔科", "影像科", "眼科"],
    "appointments": [
      {
        "tang_id": 1,
        "tang_owner_name": "张女士",
        "tang_phone": "13800001111",
        "tang_pet_name": "奶糖",
        "tang_department": "内科",
        "tang_visit_date": "2026-12-01",
        "tang_symptom": "连续两天食欲下降、精神偏差",
        "tang_status": "待就诊",
        "tang_create_time": "2026-11-30 16:46"
      }
    ]
  }
}
```

**修改时间**：2026-11-30 16:56:00

### 5. 提交预约

**接口路径**：`/api/tang_appointment/create`

**HTTP 方法**：`POST`

**请求参数**（`Content-Type: application/json`）

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| ownerName | string | 是 | 主人姓名 |
| phone | string | 是 | 11 位手机号 |
| petName | string | 是 | 宠物名称 |
| department | string | 是 | 科室：内科/外科/皮肤科/口腔科/影像科/眼科 |
| visitDate | string | 是 | 预约日期，格式 `YYYY-MM-DD` |
| symptom | string | 是 | 症状描述 |

请求示例：

```json
{
  "ownerName": "张女士",
  "phone": "13800001111",
  "petName": "奶糖",
  "department": "内科",
  "visitDate": "2026-12-05",
  "symptom": "食欲下降、精神偏差"
}
```

**响应格式**：

```json
{
  "code": 0,
  "msg": "预约提交成功，请按时到院就诊",
  "data": {
    "tang_id": 9,
    "tang_owner_name": "张女士",
    "tang_pet_name": "奶糖",
    "tang_department": "内科",
    "tang_visit_date": "2026-12-05",
    "tang_status": "待就诊"
  }
}
```

参数校验失败示例：`{ "code": 400, "msg": "请填写 11 位手机号码", "data": {} }`

**修改时间**：2026-11-30 16:56:00

### 6. 宠物托运热门城市列表

**接口路径**：`/api/tang_city/list`

**HTTP 方法**：`GET`

**请求参数**：无（按 `tang_sort` 升序返回全部城市）

**响应格式**：

```json
{
  "code": 0,
  "msg": "热门城市获取成功",
  "data": {
    "total": 12,
    "cities": [
      {
        "tang_id": 1,
        "tang_city_name": "北京",
        "tang_title": "北京宠物托运",
        "tang_description": "北京出发至全国的航空托运、宠物专车与跨省搬家带宠，可预约上门取宠。",
        "tang_tags": ["航空托运", "宠物专车", "上门取宠"],
        "tang_sort": 1
      }
    ]
  }
}
```

**修改时间**：2026-12-03 15:54:00

## 2026-12-03 16:59:00 商品列表（新增分页与关键词参数）

**接口路径**：`/api/tang_product/list`

**HTTP 方法**：`GET`

**请求参数**

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| type | string | 否 | `clothing` / `toy` / `snack` / `medicine`，不传为全部 |
| keyword | string | 否 | 按名称、品牌、描述模糊匹配 |
| page | number | 否 | 页码，从 1 开始；传入时返回分页结构 |
| pageSize | number | 否 | 每页条数，默认 9，最大 50 |
| limit | number | 否 | 不分页时限制返回条数（旧参数，保留兼容） |

请求示例：`/api/tang_product/list?type=clothing&page=1&pageSize=9`

**响应格式**

```json
{
  "code": 0,
  "msg": "商品列表获取成功",
  "data": {
    "type": "clothing",
    "keyword": "",
    "page": 1,
    "pageSize": 9,
    "total": 8,
    "totalPages": 1,
    "products": [
      {
        "tang_id": 1,
        "tang_type": "clothing",
        "tang_type_label": "宠物服装",
        "tang_name": "反光防水冲锋衣",
        "tang_brand": "PAW&CO",
        "tang_price": 129.00,
        "tang_stock": 36,
        "tang_spec": "M/L/XL",
        "tang_description": "夜间反光条设计，雨天出行防泼水。"
      }
    ]
  }
}
```

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 商品详情

**接口路径**：`/api/tang_product/detail`

**HTTP 方法**：`GET`

**请求参数**

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 商品主键 |

请求示例：`/api/tang_product/detail?id=1`

**响应格式**

```json
{
  "code": 0,
  "msg": "商品详情获取成功",
  "data": {
    "product": {
      "tang_id": 1,
      "tang_type": "clothing",
      "tang_type_label": "宠物服装",
      "tang_name": "反光防水冲锋衣",
      "tang_brand": "PAW&CO",
      "tang_price": 129.00,
      "tang_stock": 36,
      "tang_spec": "M/L/XL",
      "tang_description": "夜间反光条设计，雨天出行防泼水。"
    },
    "related": []
  }
}
```

参数错误：`{ "code": 400, "msg": "请提供正确的商品编号", "data": {} }`

商品不存在：`{ "code": 404, "msg": "商品不存在或已下架", "data": {} }`

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 商品搜索

**接口路径**：`/api/tang_product/search`

**HTTP 方法**：`GET`

**请求参数**

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| keyword | string | 是 | 搜索关键词 |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页条数，默认 9 |

请求示例：`/api/tang_product/search?keyword=玩具&page=1&pageSize=9`

**响应格式**

```json
{
  "code": 0,
  "msg": "搜索完成",
  "data": {
    "keyword": "玩具",
    "page": 1,
    "pageSize": 9,
    "total": 6,
    "totalPages": 1,
    "products": []
  }
}
```

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 用户注册

**接口路径**：`/api/tang_user/register`

**HTTP 方法**：`POST`

**请求参数**（`Content-Type: application/json`）

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 3-20 位字母、数字或下划线 |
| phone | string | 是 | 11 位手机号 |
| password | string | 是 | 6-32 位密码，服务端 scrypt 加盐哈希后入库 |
| nickname | string | 否 | 昵称，默认与用户名相同 |

请求示例：

```json
{ "username": "tang_test", "phone": "13900000001", "password": "Tang123456", "nickname": "测试用户" }
```

**响应格式**

```json
{
  "code": 0,
  "msg": "注册成功，请登录",
  "data": {
    "tang_id": 9,
    "tang_username": "tang_test",
    "tang_phone": "13900000001",
    "tang_nickname": "测试用户",
    "tang_role": "user"
  }
}
```

重复注册：`{ "code": 409, "msg": "该用户名已被注册", "data": {} }`

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 用户登录

**接口路径**：`/api/tang_user/login`

**HTTP 方法**：`POST`

**请求参数**

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| account | string | 是 | 用户名或手机号 |
| password | string | 是 | 登录密码 |

请求示例：

```json
{ "account": "tangxiao", "password": "Tang123456" }
```

**响应格式**

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "744fae2c3fe2a94933ed44f854e0213cc916033844090b708e656aebb3eac024",
    "expireDays": 7,
    "user": {
      "tang_id": 1,
      "tang_username": "tangxiao",
      "tang_phone": "13800000001",
      "tang_nickname": "唐笑",
      "tang_role": "admin"
    }
  }
}
```

登录失败：`{ "code": 401, "msg": "账号或密码错误", "data": {} }`

后续需登录的接口在请求头携带：`Authorization: Bearer <token>`。

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 退出登录

**接口路径**：`/api/tang_user/logout`

**HTTP 方法**：`POST`

**请求参数**：请求头 `Authorization: Bearer <token>`，无请求体。

**响应格式**

```json
{ "code": 0, "msg": "已退出登录", "data": {} }
```

未登录或令牌失效：`{ "code": 401, "msg": "登录状态已失效，请重新登录", "data": {} }`

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 个人资料

**接口路径**：`/api/tang_user/profile`

**HTTP 方法**：`GET` / `PUT`

**请求参数**：请求头 `Authorization: Bearer <token>`。

`GET` 无参数；`PUT` 请求体：

```json
{ "nickname": "唐笑", "phone": "13800000001" }
```

**响应格式（GET）**

```json
{
  "code": 0,
  "msg": "个人资料获取成功",
  "data": {
    "user": {
      "tang_id": 1,
      "tang_username": "tangxiao",
      "tang_phone": "13800000001",
      "tang_nickname": "唐笑",
      "tang_role": "admin",
      "tang_create_time": "2026-12-03"
    },
    "appointmentTotal": 0
  }
}
```

**响应格式（PUT）**

```json
{
  "code": 0,
  "msg": "资料保存成功",
  "data": {
    "user": {
      "tang_id": 1,
      "tang_username": "tangxiao",
      "tang_nickname": "唐笑",
      "tang_phone": "13800000001",
      "tang_role": "admin"
    }
  }
}
```

**修改时间**：2026-12-03 16:59:00

## 2026-12-03 16:59:00 我的预约

**接口路径**：`/api/tang_user/appointments`

**HTTP 方法**：`GET`

**请求参数**：请求头 `Authorization: Bearer <token>`，按当前登录用户手机号匹配预约记录。

**响应格式**

```json
{
  "code": 0,
  "msg": "我的预约获取成功",
  "data": {
    "total": 1,
    "appointments": [
      {
        "tang_id": 9,
        "tang_owner_name": "唐笑",
        "tang_phone": "13800000001",
        "tang_pet_name": "布丁",
        "tang_department": "内科",
        "tang_visit_date": "2026-12-05",
        "tang_symptom": "食欲下降两天",
        "tang_status": "待就诊",
        "tang_create_time": "2026-12-03 17:00"
      }
    ]
  }
}
```

**修改时间**：2026-12-03 16:59:00



---

## 后台管理接口（需管理员权限）

> 所有接口需在请求头携带 `Authorization: Bearer <token>`，且登录用户 `tang_role === 'admin'`。
> 未登录返回 `{ "code": 401, "msg": "请先登录后再操作" }`；非管理员返回 `{ "code": 403, "msg": "无权访问后台管理接口" }`。

### 1. 数据统计

`GET /api/tang_admin/stats`

**请求参数**：无

**响应示例**：
```json
{ "code": 0, "msg": "统计数据获取成功", "data": {
  "totalProduct": 32, "totalService": 12, "totalAppointment": 8, "totalUser": 8,
  "productByType": [{"name":"宠物服装","value":8}],
  "appointmentByStatus": [{"name":"待就诊","value":5},{"name":"已完成","value":3}],
  "appointmentByDept": [{"name":"内科","value":3}]
}}
```

---

### 2. 商品管理

#### 列表（分页+搜索）
`GET /api/tang_admin/product/list?page=1&pageSize=8&keyword=&type=`

**参数**：`page`、`pageSize`、`keyword`（名称/品牌/描述）、`type`（clothing/toy/snack/medicine）

**响应**：
```json
{ "code": 0, "data": { "page":1, "pageSize":8, "total":32, "totalPages":4,
  "products": [{ "tang_id":1, "tang_type":"snack", "tang_type_label":"宠物零食",
    "tang_name":"...", "tang_brand":"...", "tang_price":29.99, "tang_stock":100,
    "tang_spec":"100g", "tang_description":"...", "tang_create_time":"2026-12-01 10:00" }]
}}
```

#### 详情
`GET /api/tang_admin/product/detail?id=1`

#### 新增
`POST /api/tang_admin/product/create`
Body: `{ "type":"snack", "name":"测试商品", "brand":"测试品牌", "price":29.99, "stock":100, "spec":"100g", "description":"..." }`

#### 修改
`PUT /api/tang_admin/product/update`
Body: `{ "id":1, "type":"snack", "name":"...", "brand":"...", "price":29.99, "stock":100, "spec":"100g", "description":"..." }`

#### 删除
`DELETE /api/tang_admin/product/delete?id=1`

---

### 3. 服务管理（路径前缀 `/api/tang_admin/service`）

| 接口 | 方法 | 说明 |
|------|------|------|
| `/list?page=&pageSize=&keyword=&type=` | GET | 列表，type: foster/transport/home |
| `/detail?id=` | GET | 详情 |
| `/create` | POST | 新增：`type,name,description,price,priceUnit,duration,tags` |
| `/update` | PUT | 修改：`id,type,name,description,price,priceUnit,duration,tags` |
| `/delete?id=` | DELETE | 删除 |

**响应示例**（列表）：
```json
{ "code":0, "data":{ "page":1, "pageSize":8, "total":12, "totalPages":2,
  "services":[{ "tang_id":1, "tang_type":"foster", "tang_type_label":"宠物寄养",
    "tang_name":"...", "tang_description":"...", "tang_price":80, "tang_price_unit":"天",
    "tang_duration":"1天", "tang_tags":"独立空间,定时喂食", "tang_create_time":"2026-12-01 10:00" }]
}}
```

---

### 4. 预约管理（路径前缀 `/api/tang_admin/appointment`）

| 接口 | 方法 | 说明 |
|------|------|------|
| `/list?page=&pageSize=&keyword=&status=` | GET | 列表，status: 待就诊/已完成/已取消 |
| `/detail?id=` | GET | 详情 |
| `/create` | POST | 新增：`ownerName,phone,petName,department,visitDate,symptom,status` |
| `/update` | PUT | 修改：`id,ownerName,phone,petName,department,visitDate,symptom,status` |
| `/delete?id=` | DELETE | 删除 |

**响应示例**（列表）：
```json
{ "code":0, "data":{ "page":1, "pageSize":8, "total":8, "totalPages":1,
  "appointments":[{ "tang_id":1, "tang_owner_name":"唐笑", "tang_phone":"13800000001",
    "tang_pet_name":"布丁", "tang_department":"内科", "tang_visit_date":"2026-12-05",
    "tang_symptom":"食欲下降两天", "tang_status":"待就诊", "tang_create_time":"2026-12-03 17:00" }]
}}
```

**修改时间**：2026-12-03 17:30:00

## 2026-12-05 11:16:07

**接口路径**：`/api/tang_product/reviews`

**HTTP 方法**：`GET`

**请求参数**（Query）

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 商品编号 |

请求示例：`/api/tang_product/reviews?id=1`

**响应格式**：统一 JSON，`code = 0` 成功，非 0 失败。

成功示例：

```json
{
  "code": 0,
  "msg": "商品评价获取成功",
  "data": {
    "count": 2,
    "average": 4.5,
    "reviews": [
      {
        "tang_id": 2,
        "tang_user_name": "李先生",
        "tang_rating": 4,
        "tang_content": "尺码偏小一点，建议买大一码，整体做工不错，走线整齐。",
        "tang_create_time": "2026-11-21T07:06:00.000Z"
      }
    ]
  }
}
```

失败示例：

```json
{ "code": 400, "msg": "请提供正确的商品编号", "data": {} }
```

## 2026-12-05 20:41:49

**接口路径**：`/api/tang_ai/chat`

**HTTP 方法**：`POST`

**请求参数**（Body，JSON）

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| question | string | 是 | 用户的宠物健康问题（1-500 字） |
| history | array | 否 | 对话历史，元素为 {role:'user'/'assistant', content:string}，最多取最近 6 条 |

请求示例：

```json
{ "question": "狗狗多久驱一次虫？", "history": [] }
```

**响应格式**：统一 JSON，`code = 0` 成功，非 0 失败。

成功示例：

```json
{
  "code": 0,
  "msg": "AI 回答成功",
  "data": {
    "answer": "狗狗体内驱虫建议每3个月一次，体外每月一次……",
    "model": "Qwen/Qwen2.5-7B-Instruct"
  }
}
```

失败示例：

```json
{ "code": 400, "msg": "请输入你想咨询的宠物健康问题", "data": {} }
```

**说明**：后端代理调用硅基流动大模型（https://api.siliconflow.cn/v1/chat/completions），密钥 `SILICONFLOW_API_KEY` 仅保存在服务端 `.env`，不暴露到前端；含 30 秒超时与异常兜底。
