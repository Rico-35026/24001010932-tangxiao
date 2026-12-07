/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录令牌工具：生成 64 位随机令牌，有效期 7 天
 */
const tang_crypto = require('crypto');

const TANG_TOKEN_DAYS = 7;

function tang_createToken() {
  return tang_crypto.randomBytes(32).toString('hex');
}

function tang_expireDate() {
  return new Date(Date.now() + TANG_TOKEN_DAYS * 24 * 60 * 60 * 1000);
}

function tang_readToken(tang_req) {
  const tang_header = String(tang_req.headers.authorization || '');
  return tang_header.replace(/^Bearer\s+/i, '').trim();
}

module.exports = { TANG_TOKEN_DAYS, tang_createToken, tang_expireDate, tang_readToken };
