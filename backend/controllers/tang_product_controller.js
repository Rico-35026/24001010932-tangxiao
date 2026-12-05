/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 商品控制器：列表（分页/筛选/关键词）/ 详情 / 评价 / 搜索
 */
const tang_pool = require('../config/tang_db');

const TANG_ALLOWED_TYPES = ['clothing', 'toy', 'snack', 'medicine'];
const TANG_TYPE_LABELS = {
  clothing: '宠物服装',
  toy: '宠物玩具',
  snack: '宠物零食',
  medicine: '宠物药品'
};

function tang_formatProduct(tang_row) {
  return {
    tang_id: tang_row.tang_id,
    tang_type: tang_row.tang_type,
    tang_type_label: TANG_TYPE_LABELS[tang_row.tang_type] || tang_row.tang_type,
    tang_name: tang_row.tang_name,
    tang_brand: tang_row.tang_brand,
    tang_price: Number(tang_row.tang_price),
    tang_stock: tang_row.tang_stock,
    tang_spec: tang_row.tang_spec,
    tang_description: tang_row.tang_description
  };
}

function tang_buildWhere(tang_type, tang_keyword) {
  const tang_conditions = [];
  const tang_params = [];

  if (tang_type) {
    tang_conditions.push('tang_type = ?');
    tang_params.push(tang_type);
  }

  if (tang_keyword) {
    tang_conditions.push('(tang_name LIKE ? OR tang_brand LIKE ? OR tang_description LIKE ?)');
    const tang_like = '%' + tang_keyword + '%';
    tang_params.push(tang_like, tang_like, tang_like);
  }

  return {
    sql: tang_conditions.length ? ' WHERE ' + tang_conditions.join(' AND ') : '',
    params: tang_params
  };
}

async function tang_listProducts(tang_req, tang_res) {
  const tang_type = String(tang_req.query.type || '').trim();
  const tang_keyword = String(tang_req.query.keyword || '').trim();
  const tang_limit = Number(tang_req.query.limit || 0);
  const tang_page = Number(tang_req.query.page || 0);
  const tang_pageSize = Math.min(Math.max(Number(tang_req.query.pageSize || 9), 1), 50);

  if (tang_type && TANG_ALLOWED_TYPES.indexOf(tang_type) === -1) {
    return tang_res.json({ code: 400, msg: '不支持的商品类型', data: {} });
  }

  try {
    const tang_where = tang_buildWhere(tang_type, tang_keyword);
    const tang_select = 'SELECT tang_id, tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description FROM tang_product';

    if (tang_page > 0) {
      const [tang_countRows] = await tang_pool.query(
        'SELECT COUNT(*) AS tang_total FROM tang_product' + tang_where.sql,
        tang_where.params
      );
      const tang_total = tang_countRows[0].tang_total;
      const tang_totalPages = Math.max(Math.ceil(tang_total / tang_pageSize), 1);
      const tang_current = Math.min(tang_page, tang_totalPages);
      const tang_offset = (tang_current - 1) * tang_pageSize;

      const [tang_rows] = await tang_pool.query(
        tang_select + tang_where.sql + ' ORDER BY tang_id ASC LIMIT ? OFFSET ?',
        tang_where.params.concat([tang_pageSize, tang_offset])
      );

      return tang_res.json({
        code: 0,
        msg: '商品列表获取成功',
        data: {
          type: tang_type || 'all',
          keyword: tang_keyword,
          page: tang_current,
          pageSize: tang_pageSize,
          total: tang_total,
          totalPages: tang_totalPages,
          products: tang_rows.map(tang_formatProduct)
        }
      });
    }

    let tang_sql = tang_select + tang_where.sql + ' ORDER BY tang_id ASC';
    const tang_params = tang_where.params.slice();
    if (tang_limit > 0) {
      tang_sql += ' LIMIT ?';
      tang_params.push(tang_limit);
    }

    const [tang_rows] = await tang_pool.query(tang_sql, tang_params);

    tang_res.json({
      code: 0,
      msg: '商品列表获取成功',
      data: {
        type: tang_type || 'all',
        keyword: tang_keyword,
        total: tang_rows.length,
        products: tang_rows.map(tang_formatProduct)
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取商品列表失败：', tang_error);
    tang_res.json({ code: 500, msg: '商品列表获取失败，请稍后重试', data: {} });
  }
}

async function tang_getProductDetail(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);

  if (!Number.isInteger(tang_id) || tang_id <= 0) {
    return tang_res.json({ code: 400, msg: '请提供正确的商品编号', data: {} });
  }

  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description FROM tang_product WHERE tang_id = ? LIMIT 1',
      [tang_id]
    );

    if (!tang_rows.length) {
      return tang_res.json({ code: 404, msg: '商品不存在或已下架', data: {} });
    }

    const tang_product = tang_formatProduct(tang_rows[0]);

    const [tang_relatedRows] = await tang_pool.query(
      'SELECT tang_id, tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description ' +
      'FROM tang_product WHERE tang_type = ? AND tang_id <> ? ORDER BY tang_id ASC LIMIT 4',
      [tang_product.tang_type, tang_id]
    );

    tang_res.json({
      code: 0,
      msg: '商品详情获取成功',
      data: {
        product: tang_product,
        related: tang_relatedRows.map(tang_formatProduct)
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取商品详情失败：', tang_error);
    tang_res.json({ code: 500, msg: '商品详情获取失败，请稍后重试', data: {} });
  }
}

async function tang_listProductReviews(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);

  if (!Number.isInteger(tang_id) || tang_id <= 0) {
    return tang_res.json({ code: 400, msg: '请提供正确的商品编号', data: {} });
  }

  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_user_name, tang_rating, tang_content, tang_create_time ' +
      'FROM tang_review WHERE tang_product_id = ? ORDER BY tang_id DESC',
      [tang_id]
    );

    const tang_count = tang_rows.length;
    const tang_sum = tang_rows.reduce((tang_acc, tang_row) => tang_acc + Number(tang_row.tang_rating), 0);

    tang_res.json({
      code: 0,
      msg: '商品评价获取成功',
      data: {
        count: tang_count,
        average: tang_count ? Number((tang_sum / tang_count).toFixed(1)) : 0,
        reviews: tang_rows.map((tang_row) => ({
          tang_id: tang_row.tang_id,
          tang_user_name: tang_row.tang_user_name,
          tang_rating: Number(tang_row.tang_rating),
          tang_content: tang_row.tang_content,
          tang_create_time: tang_row.tang_create_time
        }))
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取商品评价失败：', tang_error);
    tang_res.json({ code: 500, msg: '商品评价获取失败，请稍后重试', data: {} });
  }
}

async function tang_searchProducts(tang_req, tang_res) {
  const tang_keyword = String(tang_req.query.keyword || '').trim();
  const tang_page = Number(tang_req.query.page || 1);
  const tang_pageSize = Math.min(Math.max(Number(tang_req.query.pageSize || 9), 1), 50);

  if (!tang_keyword) {
    return tang_res.json({ code: 400, msg: '请输入搜索关键词', data: {} });
  }

  try {
    const tang_where = tang_buildWhere('', tang_keyword);
    const [tang_countRows] = await tang_pool.query(
      'SELECT COUNT(*) AS tang_total FROM tang_product' + tang_where.sql,
      tang_where.params
    );
    const tang_total = tang_countRows[0].tang_total;
    const tang_totalPages = Math.max(Math.ceil(tang_total / tang_pageSize), 1);
    const tang_current = Math.min(Math.max(tang_page, 1), tang_totalPages);
    const tang_offset = (tang_current - 1) * tang_pageSize;

    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description ' +
      'FROM tang_product' + tang_where.sql + ' ORDER BY tang_id ASC LIMIT ? OFFSET ?',
      tang_where.params.concat([tang_pageSize, tang_offset])
    );

    tang_res.json({
      code: 0,
      msg: '搜索完成',
      data: {
        keyword: tang_keyword,
        page: tang_current,
        pageSize: tang_pageSize,
        total: tang_total,
        totalPages: tang_totalPages,
        products: tang_rows.map(tang_formatProduct)
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 搜索商品失败：', tang_error);
    tang_res.json({ code: 500, msg: '搜索失败，请稍后重试', data: {} });
  }
}

module.exports = { tang_listProducts, tang_getProductDetail, tang_listProductReviews, tang_searchProducts };
