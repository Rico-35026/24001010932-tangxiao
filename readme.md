# 宠物医疗平台

- 学号：24001010932
- 姓名：唐笑
- 项目名称：宠物医疗平台
- 项目类别：自选
- 项目仓库：https://github.com/Rico-35026/24001010932-tangxiao

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（`frontend/`，全站统一引用 `css/tangxiao.css`）
- 后端：Node.js + Express（`backend/`，端口 9932，接口前缀 `/api/`）
- 数据库：MySQL

## 目录结构

```text
.
├── AGENTS.md              # 项目开发规则
├── README.md              # 项目说明
├── tangxiao_prompt.md     # 开发提示词记录
├── data/                  # 预留目录：本项目采用路径 A/B（backend + MySQL），未使用路径 C 的 JSON 数据
├── backend/               # 后端服务
│   ├── app.js             # Express 应用（CORS、静态托管）
│   ├── server.js          # 服务入口（9932）
│   ├── config/tang_db.js  # MySQL 连接池
│   └── .env               # 数据库凭据（不提交）
└── frontend/              # 前端页面
    ├── index.html         # 首页（页面导航入口）
    ├── css/tangxiao.css   # 全站统一样式表（姓名全拼命名）
    ├── js/
    ├── fonts/
    └── images/
```

## 快速开始

1. 在 `backend/.env` 中配置数据库连接（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）。
2. 安装依赖并启动后端：

   ```bash
   cd backend
   npm install
   npm start
   ```

3. 浏览器访问：<http://localhost:9932>
