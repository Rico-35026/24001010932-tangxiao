/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户路由：/api/tang_user
 */
const tang_express = require('express');
const tang_userController = require('../controllers/tang_user_controller');
const tang_auth = require('../middleware/tang_auth');

const tang_router = tang_express.Router();

tang_router.post('/register', tang_userController.tang_register);
tang_router.post('/login', tang_userController.tang_login);
tang_router.post('/logout', tang_auth.tang_requireAuth, tang_userController.tang_logout);
tang_router.get('/profile', tang_auth.tang_requireAuth, tang_userController.tang_getProfile);
tang_router.put('/profile', tang_auth.tang_requireAuth, tang_userController.tang_updateProfile);
tang_router.get('/appointments', tang_auth.tang_requireAuth, tang_userController.tang_myAppointments);

module.exports = tang_router;
