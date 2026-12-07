/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户控制器：注册 / 登录 / 退出 / 个人资料 / 我的预约
 */
const tang_pool = require('../config/tang_db');
const tang_password = require('../utils/tang_password');
const tang_tokenUtil = require('../utils/tang_token');

function tang_publicUser(tang_row) {
  return {
    tang_id: tang_row.tang_id,
    tang_username: tang_row.tang_username,
    tang_phone: tang_row.tang_phone,
    tang_nickname: tang_row.tang_nickname,
    tang_role: tang_row.tang_role
  };
}

async function tang_register(tang_req, tang_res) {
  const tang_body = tang_req.body || {};
  const tang_username = String(tang_body.username || '').trim();
  const tang_phone = String(tang_body.phone || '').trim();
  const tang_pwd = String(tang_body.password || '');
  const tang_nickname = String(tang_body.nickname || '').trim() || tang_username;

  if (!/^[A-Za-z0-9_]{3,20}$/.test(tang_username)) {
    return tang_res.json({ code: 400, msg: '用户名需为 3-20 位字母、数字或下划线', data: {} });
  }
  if (!/^1\d{10}$/.test(tang_phone)) {
    return tang_res.json({ code: 400, msg: '请输入 11 位手机号码', data: {} });
  }
  if (tang_pwd.length < 6 || tang_pwd.length > 32) {
    return tang_res.json({ code: 400, msg: '密码长度需为 6-32 位', data: {} });
  }
  if (tang_nickname.length > 30) {
    return tang_res.json({ code: 400, msg: '昵称不能超过 30 个字符', data: {} });
  }

  try {
    const [tang_exists] = await tang_pool.query(
      'SELECT tang_id, tang_username, tang_phone FROM tang_user WHERE tang_username = ? OR tang_phone = ? LIMIT 1',
      [tang_username, tang_phone]
    );
    if (tang_exists.length) {
      const tang_msg = tang_exists[0].tang_username === tang_username ? '该用户名已被注册' : '该手机号已被注册';
      return tang_res.json({ code: 409, msg: tang_msg, data: {} });
    }

    const [tang_result] = await tang_pool.query(
      'INSERT INTO tang_user (tang_username, tang_phone, tang_password, tang_nickname, tang_role) VALUES (?, ?, ?, ?, ?)',
      [tang_username, tang_phone, tang_password.tang_hashPassword(tang_pwd), tang_nickname, 'user']
    );

    tang_res.json({
      code: 0,
      msg: '注册成功，请登录',
      data: {
        tang_id: tang_result.insertId,
        tang_username: tang_username,
        tang_phone: tang_phone,
        tang_nickname: tang_nickname,
        tang_role: 'user'
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 注册失败：', tang_error);
    tang_res.json({ code: 500, msg: '注册失败，请稍后重试', data: {} });
  }
}

async function tang_login(tang_req, tang_res) {
  const tang_body = tang_req.body || {};
  const tang_account = String(tang_body.account || '').trim();
  const tang_pwd = String(tang_body.password || '');

  if (!tang_account || !tang_pwd) {
    return tang_res.json({ code: 400, msg: '请输入账号和密码', data: {} });
  }

  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_username, tang_phone, tang_password, tang_nickname, tang_role ' +
      'FROM tang_user WHERE tang_username = ? OR tang_phone = ? LIMIT 1',
      [tang_account, tang_account]
    );

    if (!tang_rows.length || !tang_password.tang_verifyPassword(tang_pwd, tang_rows[0].tang_password)) {
      return tang_res.json({ code: 401, msg: '账号或密码错误', data: {} });
    }

    await tang_pool.query('DELETE FROM tang_user_session WHERE tang_expire_time <= NOW()');

    const tang_token = tang_tokenUtil.tang_createToken();
    const tang_expire = tang_tokenUtil.tang_expireDate();
    await tang_pool.query(
      'INSERT INTO tang_user_session (tang_token, tang_user_id, tang_expire_time) VALUES (?, ?, ?)',
      [tang_token, tang_rows[0].tang_id, tang_expire]
    );

    tang_res.json({
      code: 0,
      msg: '登录成功',
      data: {
        token: tang_token,
        expireDays: tang_tokenUtil.TANG_TOKEN_DAYS,
        user: tang_publicUser(tang_rows[0])
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 登录失败：', tang_error);
    tang_res.json({ code: 500, msg: '登录失败，请稍后重试', data: {} });
  }
}

async function tang_logout(tang_req, tang_res) {
  try {
    await tang_pool.query('DELETE FROM tang_user_session WHERE tang_token = ?', [tang_req.tang_token]);
    tang_res.json({ code: 0, msg: '已退出登录', data: {} });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 退出登录失败：', tang_error);
    tang_res.json({ code: 500, msg: '退出登录失败，请稍后重试', data: {} });
  }
}

async function tang_getProfile(tang_req, tang_res) {
  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_username, tang_phone, tang_nickname, tang_role, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d") AS tang_create_time FROM tang_user WHERE tang_id = ? LIMIT 1',
      [tang_req.tang_user.tang_id]
    );

    if (!tang_rows.length) {
      return tang_res.json({ code: 404, msg: '用户不存在', data: {} });
    }

    const [tang_count] = await tang_pool.query(
      'SELECT COUNT(*) AS tang_total FROM tang_appointment WHERE tang_phone = ?',
      [tang_req.tang_user.tang_phone]
    );

    tang_res.json({
      code: 0,
      msg: '个人资料获取成功',
      data: {
        user: tang_rows[0],
        appointmentTotal: tang_count[0].tang_total
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取个人资料失败：', tang_error);
    tang_res.json({ code: 500, msg: '个人资料获取失败，请稍后重试', data: {} });
  }
}

async function tang_updateProfile(tang_req, tang_res) {
  const tang_body = tang_req.body || {};
  const tang_nickname = String(tang_body.nickname || '').trim();
  const tang_phone = String(tang_body.phone || '').trim();

  if (!tang_nickname || tang_nickname.length > 30) {
    return tang_res.json({ code: 400, msg: '昵称不能为空且不超过 30 个字符', data: {} });
  }
  if (!/^1\d{10}$/.test(tang_phone)) {
    return tang_res.json({ code: 400, msg: '请输入 11 位手机号码', data: {} });
  }

  try {
    const [tang_exists] = await tang_pool.query(
      'SELECT tang_id FROM tang_user WHERE tang_phone = ? AND tang_id <> ? LIMIT 1',
      [tang_phone, tang_req.tang_user.tang_id]
    );
    if (tang_exists.length) {
      return tang_res.json({ code: 409, msg: '该手机号已被其他账号使用', data: {} });
    }

    await tang_pool.query(
      'UPDATE tang_user SET tang_nickname = ?, tang_phone = ? WHERE tang_id = ?',
      [tang_nickname, tang_phone, tang_req.tang_user.tang_id]
    );

    tang_res.json({
      code: 0,
      msg: '资料保存成功',
      data: {
        user: {
          tang_id: tang_req.tang_user.tang_id,
          tang_username: tang_req.tang_user.tang_username,
          tang_nickname: tang_nickname,
          tang_phone: tang_phone,
          tang_role: tang_req.tang_user.tang_role
        }
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 保存个人资料失败：', tang_error);
    tang_res.json({ code: 500, msg: '资料保存失败，请稍后重试', data: {} });
  }
}

async function tang_myAppointments(tang_req, tang_res) {
  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_owner_name, tang_phone, tang_pet_name, tang_department, ' +
      'DATE_FORMAT(tang_visit_date, "%Y-%m-%d") AS tang_visit_date, tang_symptom, tang_status, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d %H:%i") AS tang_create_time ' +
      'FROM tang_appointment WHERE tang_phone = ? ORDER BY tang_create_time DESC, tang_id DESC LIMIT 10',
      [tang_req.tang_user.tang_phone]
    );

    tang_res.json({
      code: 0,
      msg: '我的预约获取成功',
      data: { total: tang_rows.length, appointments: tang_rows }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取我的预约失败：', tang_error);
    tang_res.json({ code: 500, msg: '我的预约获取失败，请稍后重试', data: {} });
  }
}

module.exports = {
  tang_register,
  tang_login,
  tang_logout,
  tang_getProfile,
  tang_updateProfile,
  tang_myAppointments
};
