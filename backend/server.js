/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 服务入口：固定端口 9932
 */
const tang_app = require('./app');

const TANG_PORT = 9932;

tang_app.listen(TANG_PORT, () => {
  console.log(`[宠物医疗平台] 服务已启动：http://localhost:${TANG_PORT}`);
});
