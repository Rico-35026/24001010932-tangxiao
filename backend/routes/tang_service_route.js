/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 寄养 / 托运 / 上门服务路由：/api/tang_service
 */
const tang_express = require('express');
const tang_serviceController = require('../controllers/tang_service_controller');

const tang_router = tang_express.Router();

tang_router.get('/list', tang_serviceController.tang_listServices);

module.exports = tang_router;
