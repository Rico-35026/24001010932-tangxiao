/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接检测：使用页面提交的账号密码连接 MySQL，返回版本与目标库状态
 */
const tang_path = require('path');
const tang_dotenv = require('dotenv');
const tang_mysql = require('mysql2/promise');

tang_dotenv.config({ path: tang_path.join(__dirname, '..', '.env') });

const TANG_DB_HOST = process.env.DB_HOST || '127.0.0.1';
const TANG_DB_NAME = process.env.DB_NAME || 'tang_pet_medical';
const TANG_DB_PORT = Number(process.env.DB_PORT || 3306);
const TANG_CONNECT_TIMEOUT = 8000;

function tang_fail(tang_res, tang_code, tang_msg) {
  tang_res.json({ code: tang_code, msg: tang_msg, data: {} });
}

function tang_errorMessage(tang_error) {
  switch (tang_error.code) {
    case 'ER_ACCESS_DENIED_ERROR':
      return '用户名或密码错误，请检查后重试';
    case 'ECONNREFUSED':
      return '无法连接到 MySQL 服务（' + TANG_DB_HOST + ':' + TANG_DB_PORT + '），请确认服务已启动';
    case 'ETIMEDOUT':
      return '连接 MySQL 超时，请检查网络或防火墙设置';
    case 'ENOTFOUND':
      return '无法解析数据库主机地址';
    default:
      return '数据库连接失败：' + (tang_error.sqlMessage || tang_error.message || '未知错误');
  }
}

async function tang_connect(tang_req, tang_res) {
  const tang_body = tang_req.body || {};
  const tang_user = String(tang_body.user || '').trim();
  const tang_password = tang_body.password === undefined || tang_body.password === null
    ? ''
    : String(tang_body.password);

  if (!tang_user) {
    return tang_fail(tang_res, 400, '请输入用户名');
  }

  if (!tang_password) {
    return tang_fail(tang_res, 400, '请输入密码');
  }

  let tang_connection = null;

  try {
    tang_connection = await tang_mysql.createConnection({
      host: TANG_DB_HOST,
      port: TANG_DB_PORT,
      user: tang_user,
      password: tang_password,
      connectTimeout: TANG_CONNECT_TIMEOUT,
      charset: 'utf8mb4',
      // MySQL 8 默认 caching_sha2_password，本地无 TLS 时需允许获取公钥，否则错误密码会报认证模式异常
      allowPublicKeyRetrieval: true
    });

    const [tang_versionRows] = await tang_connection.query('SELECT VERSION() AS tang_version');
    const tang_version = tang_versionRows[0].tang_version;

    const [tang_dbRows] = await tang_connection.query('SHOW DATABASES LIKE ?', [TANG_DB_NAME]);
    const tang_databaseExists = tang_dbRows.length > 0;
    let tang_tables = [];

    if (tang_databaseExists) {
      await tang_connection.changeUser({ database: TANG_DB_NAME });
      const [tang_tableRows] = await tang_connection.query('SHOW TABLES');
      tang_tables = tang_tableRows.map(function (tang_row) {
        return Object.values(tang_row)[0];
      });
    }

    tang_res.json({
      code: 0,
      msg: tang_databaseExists
        ? '数据库连接成功'
        : '数据库连接成功，目标库 ' + TANG_DB_NAME + ' 尚未创建',
      data: {
        user: tang_user,
        host: TANG_DB_HOST,
        port: TANG_DB_PORT,
        version: tang_version,
        database: TANG_DB_NAME,
        databaseExists: tang_databaseExists,
        tables: tang_tables,
        tableCount: tang_tables.length
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 数据库连接失败：', tang_error);
    tang_fail(tang_res, 500, tang_errorMessage(tang_error));
  } finally {
    if (tang_connection) {
      try {
        await tang_connection.end();
      } catch (tang_closeError) {
        console.error('[宠物医疗平台] 关闭数据库连接异常：', tang_closeError.message);
      }
    }
  }
}

module.exports = { tang_connect };
