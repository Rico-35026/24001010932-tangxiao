/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 宠物分类路由：/api/tang_pet
 */
const tang_express = require('express');
const tang_petController = require('../controllers/tang_pet_controller');

const tang_router = tang_express.Router();

tang_router.get('/categories', tang_petController.tang_listCategories);

module.exports = tang_router;
