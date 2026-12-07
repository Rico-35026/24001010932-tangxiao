/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 热门城市路由：/api/tang_city
 */
const tang_express = require('express');
const tang_cityController = require('../controllers/tang_city_controller');

const tang_router = tang_express.Router();

tang_router.get('/list', tang_cityController.tang_listCities);

module.exports = tang_router;
