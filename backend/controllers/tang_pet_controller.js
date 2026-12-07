/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 宠物分类控制器
 */
const tang_pool = require('../config/tang_db');

async function tang_listCategories(tang_req, tang_res) {
  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_name, tang_english_name, tang_description, tang_feature, tang_pet_count ' +
      'FROM tang_pet_category ORDER BY tang_id ASC'
    );

    tang_res.json({
      code: 0,
      msg: '宠物分类获取成功',
      data: {
        total: tang_rows.length,
        categories: tang_rows.map(function (tang_row) {
          return {
            tang_id: tang_row.tang_id,
            tang_name: tang_row.tang_name,
            tang_english_name: tang_row.tang_english_name,
            tang_description: tang_row.tang_description,
            tang_feature: tang_row.tang_feature,
            tang_pet_count: tang_row.tang_pet_count
          };
        })
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取宠物分类失败：', tang_error);
    tang_res.json({ code: 500, msg: '宠物分类获取失败，请稍后重试', data: {} });
  }
}

module.exports = { tang_listCategories };
