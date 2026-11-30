/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * Express 应用：跨域全开、JSON 解析、托管 frontend 静态资源
 */
const tang_path = require('path');
const tang_express = require('express');
const tang_cors = require('cors');

const tang_app = tang_express();

tang_app.use(tang_cors());
tang_app.use(tang_express.json());
tang_app.use(tang_express.urlencoded({ extended: true }));

// 托管前端静态资源
tang_app.use(tang_express.static(tang_path.join(__dirname, '..', 'frontend')));

// /api 下未匹配的请求统一返回标准 JSON
tang_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: {} });
});

module.exports = tang_app;
