/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：商品 / 服务 / 预约 三实体 CRUD + 仪表盘统计
 */
const tang_pool = require('../config/tang_db');

const TANG_PRODUCT_TYPES = ['clothing', 'toy', 'snack', 'medicine'];
const TANG_PRODUCT_TYPE_LABELS = { clothing: '宠物服装', toy: '宠物玩具', snack: '宠物零食', medicine: '宠物药品' };
const TANG_SERVICE_TYPES = ['foster', 'transport', 'home'];
const TANG_SERVICE_TYPE_LABELS = { foster: '宠物寄养', transport: '宠物托运', home: '上门服务' };
const TANG_DEPARTMENTS = ['内科', '外科', '皮肤科', '口腔科', '影像科', '眼科'];
const TANG_APPOINTMENT_STATUSES = ['待就诊', '已完成', '已取消'];

function tang_paginate(tang_total, tang_pageSize) {
  return Math.max(Math.ceil(tang_total / tang_pageSize), 1);
}

/* ===================== 仪表盘统计 ===================== */
async function tang_getStats(tang_req, tang_res) {
  try {
    const counts = await Promise.all([
      tang_pool.query('SELECT COUNT(*) AS c FROM tang_product'),
      tang_pool.query('SELECT COUNT(*) AS c FROM tang_service'),
      tang_pool.query('SELECT COUNT(*) AS c FROM tang_appointment'),
      tang_pool.query('SELECT COUNT(*) AS c FROM tang_user'),
      tang_pool.query('SELECT tang_type, COUNT(*) AS c FROM tang_product GROUP BY tang_type'),
      tang_pool.query('SELECT tang_status, COUNT(*) AS c FROM tang_appointment GROUP BY tang_status'),
      tang_pool.query('SELECT tang_department, COUNT(*) AS c FROM tang_appointment GROUP BY tang_department ORDER BY c DESC')
    ]);

    const productByType = counts[4][0].map(function (r) {
      return { name: TANG_PRODUCT_TYPE_LABELS[r.tang_type] || r.tang_type, value: r.c };
    });
    const appointmentByStatus = counts[5][0].map(function (r) {
      return { name: r.tang_status, value: r.c };
    });
    const appointmentByDept = counts[6][0].map(function (r) {
      return { name: r.tang_department, value: r.c };
    });

    tang_res.json({
      code: 0,
      msg: '统计数据获取成功',
      data: {
        totalProduct: counts[0][0][0].c,
        totalService: counts[1][0][0].c,
        totalAppointment: counts[2][0][0].c,
        totalUser: counts[3][0][0].c,
        productByType: productByType,
        appointmentByStatus: appointmentByStatus,
        appointmentByDept: appointmentByDept
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取统计数据失败：', tang_error);
    tang_res.json({ code: 500, msg: '统计数据获取失败，请稍后重试', data: {} });
  }
}

/* ===================== 商品管理 ===================== */
async function tang_listProducts(tang_req, tang_res) {
  const tang_keyword = String(tang_req.query.keyword || '').trim();
  const tang_type = String(tang_req.query.type || '').trim();
  const tang_page = Math.max(Number(tang_req.query.page || 1), 1);
  const tang_pageSize = Math.min(Math.max(Number(tang_req.query.pageSize || 8), 1), 50);

  try {
    let tang_where = ' WHERE 1=1';
    const tang_params = [];
    if (tang_keyword) {
      tang_where += ' AND (tang_name LIKE ? OR tang_brand LIKE ? OR tang_description LIKE ?)';
      const like = '%' + tang_keyword + '%';
      tang_params.push(like, like, like);
    }
    if (tang_type) {
      tang_where += ' AND tang_type = ?';
      tang_params.push(tang_type);
    }

    const [countRows] = await tang_pool.query('SELECT COUNT(*) AS c FROM tang_product' + tang_where, tang_params);
    const tang_total = countRows[0].c;
    const tang_totalPages = tang_paginate(tang_total, tang_pageSize);
    const tang_current = Math.min(tang_page, tang_totalPages);
    const tang_offset = (tang_current - 1) * tang_pageSize;

    const [rows] = await tang_pool.query(
      'SELECT tang_id, tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d %H:%i") AS tang_create_time FROM tang_product' + tang_where +
      ' ORDER BY tang_id DESC LIMIT ? OFFSET ?',
      tang_params.concat([tang_pageSize, tang_offset])
    );

    tang_res.json({
      code: 0, msg: '商品列表获取成功',
      data: {
        page: tang_current, pageSize: tang_pageSize, total: tang_total, totalPages: tang_totalPages,
        keyword: tang_keyword, type: tang_type,
        products: rows.map(function (r) {
          return {
            tang_id: r.tang_id, tang_type: r.tang_type,
            tang_type_label: TANG_PRODUCT_TYPE_LABELS[r.tang_type] || r.tang_type,
            tang_name: r.tang_name, tang_brand: r.tang_brand,
            tang_price: Number(r.tang_price), tang_stock: r.tang_stock,
            tang_spec: r.tang_spec, tang_description: r.tang_description,
            tang_create_time: r.tang_create_time
          };
        })
      }
    });
  } catch (e) {
    console.error('[宠物医疗平台] 商品列表失败：', e);
    tang_res.json({ code: 500, msg: '商品列表获取失败', data: {} });
  }
}

async function tang_getProductDetail(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供商品编号', data: {} });
  try {
    const [rows] = await tang_pool.query('SELECT * FROM tang_product WHERE tang_id = ? LIMIT 1', [tang_id]);
    if (!rows.length) return tang_res.json({ code: 404, msg: '商品不存在', data: {} });
    const r = rows[0];
    tang_res.json({
      code: 0, msg: '商品详情获取成功',
      data: {
        tang_id: r.tang_id, tang_type: r.tang_type,
        tang_type_label: TANG_PRODUCT_TYPE_LABELS[r.tang_type] || r.tang_type,
        tang_name: r.tang_name, tang_brand: r.tang_brand,
        tang_price: Number(r.tang_price), tang_stock: r.tang_stock,
        tang_spec: r.tang_spec, tang_description: r.tang_description,
        tang_create_time: r.tang_create_time
      }
    });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '商品详情获取失败', data: {} });
  }
}

async function tang_createProduct(tang_req, tang_res) {
  const b = tang_req.body || {};
  const tang_type = String(b.type || '').trim();
  const tang_name = String(b.name || '').trim();
  const tang_brand = String(b.brand || '').trim();
  const tang_price = Number(b.price);
  const tang_stock = Number(b.stock || 0);
  const tang_spec = String(b.spec || '').trim();
  const tang_description = String(b.description || '').trim();

  if (TANG_PRODUCT_TYPES.indexOf(tang_type) === -1) return tang_res.json({ code: 400, msg: '商品类型不正确', data: {} });
  if (!tang_name) return tang_res.json({ code: 400, msg: '请填写商品名称', data: {} });
  if (!tang_brand) return tang_res.json({ code: 400, msg: '请填写品牌', data: {} });
  if (isNaN(tang_price) || tang_price < 0) return tang_res.json({ code: 400, msg: '价格不正确', data: {} });
  if (!tang_spec) return tang_res.json({ code: 400, msg: '请填写规格', data: {} });
  if (!tang_description) return tang_res.json({ code: 400, msg: '请填写商品描述', data: {} });

  try {
    const [result] = await tang_pool.query(
      'INSERT INTO tang_product (tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description) VALUES (?,?,?,?,?,?,?)',
      [tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description]
    );
    tang_res.json({ code: 0, msg: '商品添加成功', data: { tang_id: result.insertId } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '商品添加失败', data: {} });
  }
}

async function tang_updateProduct(tang_req, tang_res) {
  const b = tang_req.body || {};
  const tang_id = Number(b.id);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供商品编号', data: {} });
  const tang_type = String(b.type || '').trim();
  const tang_name = String(b.name || '').trim();
  const tang_brand = String(b.brand || '').trim();
  const tang_price = Number(b.price);
  const tang_stock = Number(b.stock || 0);
  const tang_spec = String(b.spec || '').trim();
  const tang_description = String(b.description || '').trim();

  if (TANG_PRODUCT_TYPES.indexOf(tang_type) === -1) return tang_res.json({ code: 400, msg: '商品类型不正确', data: {} });
  if (!tang_name || !tang_brand || isNaN(tang_price) || tang_price < 0 || !tang_spec || !tang_description) {
    return tang_res.json({ code: 400, msg: '请完整填写商品信息', data: {} });
  }
  try {
    const [result] = await tang_pool.query(
      'UPDATE tang_product SET tang_type=?, tang_name=?, tang_brand=?, tang_price=?, tang_stock=?, tang_spec=?, tang_description=? WHERE tang_id=?',
      [tang_type, tang_name, tang_brand, tang_price, tang_stock, tang_spec, tang_description, tang_id]
    );
    if (result.affectedRows === 0) return tang_res.json({ code: 404, msg: '商品不存在', data: {} });
    tang_res.json({ code: 0, msg: '商品修改成功', data: { tang_id: tang_id } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '商品修改失败', data: {} });
  }
}

async function tang_deleteProduct(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供商品编号', data: {} });
  try {
    const [result] = await tang_pool.query('DELETE FROM tang_product WHERE tang_id=?', [tang_id]);
    if (result.affectedRows === 0) return tang_res.json({ code: 404, msg: '商品不存在', data: {} });
    tang_res.json({ code: 0, msg: '商品删除成功', data: { tang_id: tang_id } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '商品删除失败', data: {} });
  }
}

/* ===================== 服务管理 ===================== */
async function tang_listServices(tang_req, tang_res) {
  const tang_keyword = String(tang_req.query.keyword || '').trim();
  const tang_type = String(tang_req.query.type || '').trim();
  const tang_page = Math.max(Number(tang_req.query.page || 1), 1);
  const tang_pageSize = Math.min(Math.max(Number(tang_req.query.pageSize || 8), 1), 50);

  try {
    let tang_where = ' WHERE 1=1';
    const tang_params = [];
    if (tang_keyword) {
      tang_where += ' AND (tang_name LIKE ? OR tang_description LIKE ? OR tang_tags LIKE ?)';
      const like = '%' + tang_keyword + '%';
      tang_params.push(like, like, like);
    }
    if (tang_type) { tang_where += ' AND tang_type = ?'; tang_params.push(tang_type); }

    const [countRows] = await tang_pool.query('SELECT COUNT(*) AS c FROM tang_service' + tang_where, tang_params);
    const tang_total = countRows[0].c;
    const tang_totalPages = tang_paginate(tang_total, tang_pageSize);
    const tang_current = Math.min(tang_page, tang_totalPages);
    const tang_offset = (tang_current - 1) * tang_pageSize;

    const [rows] = await tang_pool.query(
      'SELECT tang_id, tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d %H:%i") AS tang_create_time FROM tang_service' + tang_where +
      ' ORDER BY tang_id DESC LIMIT ? OFFSET ?',
      tang_params.concat([tang_pageSize, tang_offset])
    );

    tang_res.json({
      code: 0, msg: '服务列表获取成功',
      data: {
        page: tang_current, pageSize: tang_pageSize, total: tang_total, totalPages: tang_totalPages,
        keyword: tang_keyword, type: tang_type,
        services: rows.map(function (r) {
          return {
            tang_id: r.tang_id, tang_type: r.tang_type,
            tang_type_label: TANG_SERVICE_TYPE_LABELS[r.tang_type] || r.tang_type,
            tang_name: r.tang_name, tang_description: r.tang_description,
            tang_price: Number(r.tang_price), tang_price_unit: r.tang_price_unit,
            tang_duration: r.tang_duration, tang_tags: r.tang_tags, tang_create_time: r.tang_create_time
          };
        })
      }
    });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '服务列表获取失败', data: {} });
  }
}

async function tang_getServiceDetail(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供服务编号', data: {} });
  try {
    const [rows] = await tang_pool.query('SELECT * FROM tang_service WHERE tang_id=? LIMIT 1', [tang_id]);
    if (!rows.length) return tang_res.json({ code: 404, msg: '服务不存在', data: {} });
    const r = rows[0];
    tang_res.json({
      code: 0, msg: '服务详情获取成功',
      data: {
        tang_id: r.tang_id, tang_type: r.tang_type,
        tang_type_label: TANG_SERVICE_TYPE_LABELS[r.tang_type] || r.tang_type,
        tang_name: r.tang_name, tang_description: r.tang_description,
        tang_price: Number(r.tang_price), tang_price_unit: r.tang_price_unit,
        tang_duration: r.tang_duration, tang_tags: r.tang_tags, tang_create_time: r.tang_create_time
      }
    });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '服务详情获取失败', data: {} });
  }
}

async function tang_createService(tang_req, tang_res) {
  const b = tang_req.body || {};
  const tang_type = String(b.type || '').trim();
  const tang_name = String(b.name || '').trim();
  const tang_description = String(b.description || '').trim();
  const tang_price = Number(b.price);
  const tang_price_unit = String(b.priceUnit || '').trim();
  const tang_duration = String(b.duration || '').trim();
  const tang_tags = String(b.tags || '').trim();

  if (TANG_SERVICE_TYPES.indexOf(tang_type) === -1) return tang_res.json({ code: 400, msg: '服务类型不正确', data: {} });
  if (!tang_name || !tang_description || isNaN(tang_price) || tang_price < 0 || !tang_price_unit || !tang_duration) {
    return tang_res.json({ code: 400, msg: '请完整填写服务信息', data: {} });
  }
  try {
    const [result] = await tang_pool.query(
      'INSERT INTO tang_service (tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags) VALUES (?,?,?,?,?,?,?)',
      [tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags]
    );
    tang_res.json({ code: 0, msg: '服务添加成功', data: { tang_id: result.insertId } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '服务添加失败', data: {} });
  }
}

async function tang_updateService(tang_req, tang_res) {
  const b = tang_req.body || {};
  const tang_id = Number(b.id);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供服务编号', data: {} });
  const tang_type = String(b.type || '').trim();
  const tang_name = String(b.name || '').trim();
  const tang_description = String(b.description || '').trim();
  const tang_price = Number(b.price);
  const tang_price_unit = String(b.priceUnit || '').trim();
  const tang_duration = String(b.duration || '').trim();
  const tang_tags = String(b.tags || '').trim();

  if (TANG_SERVICE_TYPES.indexOf(tang_type) === -1) return tang_res.json({ code: 400, msg: '服务类型不正确', data: {} });
  if (!tang_name || !tang_description || isNaN(tang_price) || tang_price < 0 || !tang_price_unit || !tang_duration) {
    return tang_res.json({ code: 400, msg: '请完整填写服务信息', data: {} });
  }
  try {
    const [result] = await tang_pool.query(
      'UPDATE tang_service SET tang_type=?, tang_name=?, tang_description=?, tang_price=?, tang_price_unit=?, tang_duration=?, tang_tags=? WHERE tang_id=?',
      [tang_type, tang_name, tang_description, tang_price, tang_price_unit, tang_duration, tang_tags, tang_id]
    );
    if (result.affectedRows === 0) return tang_res.json({ code: 404, msg: '服务不存在', data: {} });
    tang_res.json({ code: 0, msg: '服务修改成功', data: { tang_id: tang_id } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '服务修改失败', data: {} });
  }
}

async function tang_deleteService(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供服务编号', data: {} });
  try {
    const [result] = await tang_pool.query('DELETE FROM tang_service WHERE tang_id=?', [tang_id]);
    if (result.affectedRows === 0) return tang_res.json({ code: 404, msg: '服务不存在', data: {} });
    tang_res.json({ code: 0, msg: '服务删除成功', data: { tang_id: tang_id } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '服务删除失败', data: {} });
  }
}

/* ===================== 预约管理 ===================== */
async function tang_listAppointments(tang_req, tang_res) {
  const tang_keyword = String(tang_req.query.keyword || '').trim();
  const tang_status = String(tang_req.query.status || '').trim();
  const tang_page = Math.max(Number(tang_req.query.page || 1), 1);
  const tang_pageSize = Math.min(Math.max(Number(tang_req.query.pageSize || 8), 1), 50);

  try {
    let tang_where = ' WHERE 1=1';
    const tang_params = [];
    if (tang_keyword) {
      tang_where += ' AND (tang_owner_name LIKE ? OR tang_phone LIKE ? OR tang_pet_name LIKE ? OR tang_symptom LIKE ?)';
      const like = '%' + tang_keyword + '%';
      tang_params.push(like, like, like, like);
    }
    if (tang_status) { tang_where += ' AND tang_status = ?'; tang_params.push(tang_status); }

    const [countRows] = await tang_pool.query('SELECT COUNT(*) AS c FROM tang_appointment' + tang_where, tang_params);
    const tang_total = countRows[0].c;
    const tang_totalPages = tang_paginate(tang_total, tang_pageSize);
    const tang_current = Math.min(tang_page, tang_totalPages);
    const tang_offset = (tang_current - 1) * tang_pageSize;

    const [rows] = await tang_pool.query(
      'SELECT tang_id, tang_owner_name, tang_phone, tang_pet_name, tang_department, ' +
      'DATE_FORMAT(tang_visit_date, "%Y-%m-%d") AS tang_visit_date, tang_symptom, tang_status, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d %H:%i") AS tang_create_time FROM tang_appointment' + tang_where +
      ' ORDER BY tang_create_time DESC, tang_id DESC LIMIT ? OFFSET ?',
      tang_params.concat([tang_pageSize, tang_offset])
    );

    tang_res.json({
      code: 0, msg: '预约列表获取成功',
      data: {
        page: tang_current, pageSize: tang_pageSize, total: tang_total, totalPages: tang_totalPages,
        keyword: tang_keyword, status: tang_status,
        appointments: rows,
        departments: TANG_DEPARTMENTS,
        statuses: TANG_APPOINTMENT_STATUSES
      }
    });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '预约列表获取失败', data: {} });
  }
}

async function tang_getAppointmentDetail(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供预约编号', data: {} });
  try {
    const [rows] = await tang_pool.query(
      'SELECT tang_id, tang_owner_name, tang_phone, tang_pet_name, tang_department, ' +
      'DATE_FORMAT(tang_visit_date, "%Y-%m-%d") AS tang_visit_date, tang_symptom, tang_status, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d %H:%i") AS tang_create_time FROM tang_appointment WHERE tang_id=? LIMIT 1',
      [tang_id]
    );
    if (!rows.length) return tang_res.json({ code: 404, msg: '预约不存在', data: {} });
    tang_res.json({ code: 0, msg: '预约详情获取成功', data: rows[0] });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '预约详情获取失败', data: {} });
  }
}

async function tang_createAppointment(tang_req, tang_res) {
  const b = tang_req.body || {};
  const tang_ownerName = String(b.ownerName || '').trim();
  const tang_phone = String(b.phone || '').trim();
  const tang_petName = String(b.petName || '').trim();
  const tang_department = String(b.department || '').trim();
  const tang_visitDate = String(b.visitDate || '').trim();
  const tang_symptom = String(b.symptom || '').trim();
  const tang_status = String(b.status || '待就诊').trim();

  if (!tang_ownerName) return tang_res.json({ code: 400, msg: '请填写主人姓名', data: {} });
  if (!/^1\d{10}$/.test(tang_phone)) return tang_res.json({ code: 400, msg: '请填写 11 位手机号', data: {} });
  if (!tang_petName) return tang_res.json({ code: 400, msg: '请填写宠物名称', data: {} });
  if (TANG_DEPARTMENTS.indexOf(tang_department) === -1) return tang_res.json({ code: 400, msg: '请选择就诊科室', data: {} });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tang_visitDate)) return tang_res.json({ code: 400, msg: '请选择预约日期', data: {} });
  if (!tang_symptom) return tang_res.json({ code: 400, msg: '请描述症状', data: {} });
  if (TANG_APPOINTMENT_STATUSES.indexOf(tang_status) === -1) return tang_res.json({ code: 400, msg: '状态不正确', data: {} });

  try {
    const [result] = await tang_pool.query(
      'INSERT INTO tang_appointment (tang_owner_name, tang_phone, tang_pet_name, tang_department, tang_visit_date, tang_symptom, tang_status) VALUES (?,?,?,?,?,?,?)',
      [tang_ownerName, tang_phone, tang_petName, tang_department, tang_visitDate, tang_symptom, tang_status]
    );
    tang_res.json({ code: 0, msg: '预约添加成功', data: { tang_id: result.insertId } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '预约添加失败', data: {} });
  }
}

async function tang_updateAppointment(tang_req, tang_res) {
  const b = tang_req.body || {};
  const tang_id = Number(b.id);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供预约编号', data: {} });
  const tang_ownerName = String(b.ownerName || '').trim();
  const tang_phone = String(b.phone || '').trim();
  const tang_petName = String(b.petName || '').trim();
  const tang_department = String(b.department || '').trim();
  const tang_visitDate = String(b.visitDate || '').trim();
  const tang_symptom = String(b.symptom || '').trim();
  const tang_status = String(b.status || '').trim();

  if (!tang_ownerName || !/^1\d{10}$/.test(tang_phone) || !tang_petName ||
      TANG_DEPARTMENTS.indexOf(tang_department) === -1 || !/^\d{4}-\d{2}-\d{2}$/.test(tang_visitDate) ||
      !tang_symptom || TANG_APPOINTMENT_STATUSES.indexOf(tang_status) === -1) {
    return tang_res.json({ code: 400, msg: '请完整且正确填写预约信息', data: {} });
  }
  try {
    const [result] = await tang_pool.query(
      'UPDATE tang_appointment SET tang_owner_name=?, tang_phone=?, tang_pet_name=?, tang_department=?, tang_visit_date=?, tang_symptom=?, tang_status=? WHERE tang_id=?',
      [tang_ownerName, tang_phone, tang_petName, tang_department, tang_visitDate, tang_symptom, tang_status, tang_id]
    );
    if (result.affectedRows === 0) return tang_res.json({ code: 404, msg: '预约不存在', data: {} });
    tang_res.json({ code: 0, msg: '预约修改成功', data: { tang_id: tang_id } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '预约修改失败', data: {} });
  }
}

async function tang_deleteAppointment(tang_req, tang_res) {
  const tang_id = Number(tang_req.query.id || 0);
  if (!tang_id) return tang_res.json({ code: 400, msg: '请提供预约编号', data: {} });
  try {
    const [result] = await tang_pool.query('DELETE FROM tang_appointment WHERE tang_id=?', [tang_id]);
    if (result.affectedRows === 0) return tang_res.json({ code: 404, msg: '预约不存在', data: {} });
    tang_res.json({ code: 0, msg: '预约删除成功', data: { tang_id: tang_id } });
  } catch (e) {
    console.error(e); tang_res.json({ code: 500, msg: '预约删除失败', data: {} });
  }
}

module.exports = {
  tang_getStats,
  tang_listProducts, tang_getProductDetail, tang_createProduct, tang_updateProduct, tang_deleteProduct,
  tang_listServices, tang_getServiceDetail, tang_createService, tang_updateService, tang_deleteService,
  tang_listAppointments, tang_getAppointmentDetail, tang_createAppointment, tang_updateAppointment, tang_deleteAppointment
};
