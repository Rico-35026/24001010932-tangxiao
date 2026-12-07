/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由：/api/tang_admin，全部需管理员鉴权
 */
const tang_express = require('express');
const tang_adminController = require('../controllers/tang_admin_controller');
const tang_adminAuth = require('../middleware/tang_admin_auth');

const tang_router = tang_express.Router();

// 所有后台接口均需管理员登录
tang_router.use(tang_adminAuth.tang_requireAdmin);

// 仪表盘
tang_router.get('/stats', tang_adminController.tang_getStats);

// 商品管理
tang_router.get('/product/list', tang_adminController.tang_listProducts);
tang_router.get('/product/detail', tang_adminController.tang_getProductDetail);
tang_router.post('/product/create', tang_adminController.tang_createProduct);
tang_router.put('/product/update', tang_adminController.tang_updateProduct);
tang_router.delete('/product/delete', tang_adminController.tang_deleteProduct);

// 服务管理
tang_router.get('/service/list', tang_adminController.tang_listServices);
tang_router.get('/service/detail', tang_adminController.tang_getServiceDetail);
tang_router.post('/service/create', tang_adminController.tang_createService);
tang_router.put('/service/update', tang_adminController.tang_updateService);
tang_router.delete('/service/delete', tang_adminController.tang_deleteService);

// 预约管理
tang_router.get('/appointment/list', tang_adminController.tang_listAppointments);
tang_router.get('/appointment/detail', tang_adminController.tang_getAppointmentDetail);
tang_router.post('/appointment/create', tang_adminController.tang_createAppointment);
tang_router.put('/appointment/update', tang_adminController.tang_updateAppointment);
tang_router.delete('/appointment/delete', tang_adminController.tang_deleteAppointment);

module.exports = tang_router;
