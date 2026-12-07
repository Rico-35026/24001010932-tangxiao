/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库相关接口路由：/api/tang_database
 */
const tang_express = require('express');
const tang_databaseController = require('../controllers/tang_database_controller');

const tang_router = tang_express.Router();

tang_router.post('/connect', tang_databaseController.tang_connect);

module.exports = tang_router;
