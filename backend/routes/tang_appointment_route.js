/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 看病预约路由：/api/tang_appointment
 */
const tang_express = require('express');
const tang_appointmentController = require('../controllers/tang_appointment_controller');

const tang_router = tang_express.Router();

tang_router.get('/list', tang_appointmentController.tang_listAppointments);
tang_router.post('/create', tang_appointmentController.tang_createAppointment);

module.exports = tang_router;
