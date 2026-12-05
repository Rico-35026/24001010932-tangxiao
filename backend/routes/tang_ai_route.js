/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-05 | 大模型：Kimi-K3.1-Pro
 * AI 宠物健康问答路由
 */
const tang_express = require('express');
const tang_aiController = require('../controllers/tang_ai_controller');

const tang_router = tang_express.Router();

tang_router.post('/chat', tang_aiController.tang_chat);

module.exports = tang_router;
