/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 密码工具：scrypt 加盐哈希，数据库中按「盐:哈希」存储
 */
const tang_crypto = require('crypto');

function tang_hashPassword(tang_plain) {
  const tang_salt = tang_crypto.randomBytes(16).toString('hex');
  const tang_hash = tang_crypto.scryptSync(String(tang_plain), tang_salt, 64).toString('hex');
  return tang_salt + ':' + tang_hash;
}

function tang_verifyPassword(tang_plain, tang_stored) {
  try {
    const tang_parts = String(tang_stored || '').split(':');
    if (tang_parts.length !== 2) {
      return false;
    }
    const tang_calc = tang_crypto.scryptSync(String(tang_plain), tang_parts[0], 64).toString('hex');
    const tang_a = Buffer.from(tang_calc, 'hex');
    const tang_b = Buffer.from(tang_parts[1], 'hex');
    return tang_a.length === tang_b.length && tang_crypto.timingSafeEqual(tang_a, tang_b);
  } catch (tang_error) {
    console.error('[宠物医疗平台] 密码校验异常：', tang_error);
    return false;
  }
}

module.exports = { tang_hashPassword, tang_verifyPassword };
