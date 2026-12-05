/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 商品路由：/api/tang_product
 */
const tang_express = require('express');
const tang_productController = require('../controllers/tang_product_controller');

const tang_router = tang_express.Router();

tang_router.get('/list', tang_productController.tang_listProducts);
tang_router.get('/detail', tang_productController.tang_getProductDetail);
tang_router.get('/reviews', tang_productController.tang_listProductReviews);
tang_router.get('/search', tang_productController.tang_searchProducts);

module.exports = tang_router;
