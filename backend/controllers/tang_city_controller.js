/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 宠物托运热门城市控制器
 */
const tang_pool = require('../config/tang_db');

async function tang_listCities(tang_req, tang_res) {
  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_city_name, tang_title, tang_description, tang_tags, tang_sort ' +
      'FROM tang_transport_city ORDER BY tang_sort ASC, tang_id ASC'
    );

    tang_res.json({
      code: 0,
      msg: '热门城市获取成功',
      data: {
        total: tang_rows.length,
        cities: tang_rows.map(function (tang_row) {
          return {
            tang_id: tang_row.tang_id,
            tang_city_name: tang_row.tang_city_name,
            tang_title: tang_row.tang_title,
            tang_description: tang_row.tang_description,
            tang_tags: tang_row.tang_tags ? String(tang_row.tang_tags).split(',') : [],
            tang_sort: tang_row.tang_sort
          };
        })
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取热门城市失败：', tang_error);
    tang_res.json({ code: 500, msg: '热门城市获取失败，请稍后重试', data: {} });
  }
}

module.exports = { tang_listCities };
