/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * Express 应用：跨域全开、JSON 解析、托管 frontend 静态资源
 */
const tang_path = require('path');
const tang_express = require('express');
const tang_cors = require('cors');
const tang_databaseRoute = require('./routes/tang_database_route');
const tang_petRoute = require('./routes/tang_pet_route');
const tang_serviceRoute = require('./routes/tang_service_route');
const tang_productRoute = require('./routes/tang_product_route');
const tang_appointmentRoute = require('./routes/tang_appointment_route');
const tang_cityRoute = require('./routes/tang_city_route');
const tang_userRoute = require('./routes/tang_user_route');
const tang_adminRoute = require('./routes/tang_admin_route');
const tang_aiRoute = require('./routes/tang_ai_route');

const tang_app = tang_express();

tang_app.use(tang_cors());
tang_app.use(tang_express.json());
tang_app.use(tang_express.urlencoded({ extended: true }));

// 统一响应格式拦截：将 msg 镜像为 message，兼容实验要求 {code,message,data} 与既有前端 {code,msg,data}
tang_app.use(function (tang_req, tang_res, tang_next) {
  var tang_origJson = tang_res.json.bind(tang_res);
  tang_res.json = function (tang_body) {
    if (tang_body && typeof tang_body === 'object' && !Array.isArray(tang_body)) {
      if (tang_body.msg !== undefined && tang_body.message === undefined) {
        tang_body.message = tang_body.msg;
      }
    }
    return tang_origJson(tang_body);
  };
  tang_next();
});

// 托管前端静态资源
tang_app.use(tang_express.static(tang_path.join(__dirname, '..', 'frontend')));

// 业务接口
tang_app.use('/api/tang_database', tang_databaseRoute);
tang_app.use('/api/tang_pet', tang_petRoute);
tang_app.use('/api/tang_service', tang_serviceRoute);
tang_app.use('/api/tang_product', tang_productRoute);
tang_app.use('/api/tang_appointment', tang_appointmentRoute);
tang_app.use('/api/tang_city', tang_cityRoute);
tang_app.use('/api/tang_user', tang_userRoute);
tang_app.use('/api/tang_admin', tang_adminRoute);
tang_app.use('/api/tang_ai', tang_aiRoute);

// /api 下未匹配的请求统一返回标准 JSON
tang_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: {} });
});

module.exports = tang_app;
