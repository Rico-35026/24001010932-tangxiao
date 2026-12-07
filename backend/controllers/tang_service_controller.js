/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 寄养 / 托运 / 上门服务控制器
 */
const tang_pool = require('../config/tang_db');

const TANG_ALLOWED_TYPES = ['foster', 'transport', 'home'];

async function tang_listServices(tang_req, tang_res) {
  const tang_type = String(tang_req.query.type || '').trim();

  if (tang_type && TANG_ALLOWED_TYPES.indexOf(tang_type) === -1) {
    return tang_res.json({ code: 400, msg: '不支持的服务类型', data: {} });
  }

  try {
    const tang_sql = tang_type
      ? 'SELECT tang_id, tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags ' +
        'FROM tang_service WHERE tang_type = ? ORDER BY tang_id ASC'
      : 'SELECT tang_id, tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags ' +
        'FROM tang_service ORDER BY tang_id ASC';

    const [tang_rows] = await tang_pool.query(tang_sql, tang_type ? [tang_type] : []);

    tang_res.json({
      code: 0,
      msg: '服务列表获取成功',
      data: {
        type: tang_type || 'all',
        total: tang_rows.length,
        services: tang_rows.map(function (tang_row) {
          return {
            tang_id: tang_row.tang_id,
            tang_type: tang_row.tang_type,
            tang_name: tang_row.tang_name,
            tang_description: tang_row.tang_description,
            tang_price: Number(tang_row.tang_price),
            tang_price_unit: tang_row.tang_price_unit,
            tang_duration: tang_row.tang_duration,
            tang_tags: tang_row.tang_tags ? String(tang_row.tang_tags).split(',') : []
          };
        })
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取服务列表失败：', tang_error);
    tang_res.json({ code: 500, msg: '服务列表获取失败，请稍后重试', data: {} });
  }
}

module.exports = { tang_listServices };
