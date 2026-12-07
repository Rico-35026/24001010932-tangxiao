/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录鉴权中间件：校验 Authorization: Bearer <token>，并挂载 req.tang_user
 */
const tang_pool = require('../config/tang_db');
const tang_tokenUtil = require('../utils/tang_token');

async function tang_requireAuth(tang_req, tang_res, tang_next) {
  const tang_token = tang_tokenUtil.tang_readToken(tang_req);

  if (!tang_token) {
    return tang_res.json({ code: 401, msg: '请先登录后再操作', data: {} });
  }

  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT s.tang_token, u.tang_id, u.tang_username, u.tang_phone, u.tang_nickname, u.tang_role ' +
      'FROM tang_user_session s INNER JOIN tang_user u ON u.tang_id = s.tang_user_id ' +
      'WHERE s.tang_token = ? AND s.tang_expire_time > NOW() LIMIT 1',
      [tang_token]
    );

    if (!tang_rows.length) {
      return tang_res.json({ code: 401, msg: '登录状态已失效，请重新登录', data: {} });
    }

    tang_req.tang_token = tang_token;
    tang_req.tang_user = {
      tang_id: tang_rows[0].tang_id,
      tang_username: tang_rows[0].tang_username,
      tang_phone: tang_rows[0].tang_phone,
      tang_nickname: tang_rows[0].tang_nickname,
      tang_role: tang_rows[0].tang_role
    };
    return tang_next();
  } catch (tang_error) {
    console.error('[宠物医疗平台] 登录鉴权失败：', tang_error);
    return tang_res.json({ code: 500, msg: '登录状态校验失败，请稍后重试', data: {} });
  }
}

module.exports = { tang_requireAuth };
