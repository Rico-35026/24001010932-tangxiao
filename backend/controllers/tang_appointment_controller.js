/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 看病预约控制器
 */
const tang_pool = require('../config/tang_db');

const TANG_DEPARTMENTS = ['内科', '外科', '皮肤科', '口腔科', '影像科', '眼科'];

async function tang_listAppointments(tang_req, tang_res) {
  try {
    const [tang_rows] = await tang_pool.query(
      'SELECT tang_id, tang_owner_name, tang_phone, tang_pet_name, tang_department, ' +
      'DATE_FORMAT(tang_visit_date, "%Y-%m-%d") AS tang_visit_date, tang_symptom, tang_status, ' +
      'DATE_FORMAT(tang_create_time, "%Y-%m-%d %H:%i") AS tang_create_time ' +
      'FROM tang_appointment ORDER BY tang_create_time DESC, tang_id DESC LIMIT 10'
    );

    tang_res.json({
      code: 0,
      msg: '预约记录获取成功',
      data: { total: tang_rows.length, appointments: tang_rows, departments: TANG_DEPARTMENTS }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 获取预约记录失败：', tang_error);
    tang_res.json({ code: 500, msg: '预约记录获取失败，请稍后重试', data: {} });
  }
}

async function tang_createAppointment(tang_req, tang_res) {
  const tang_body = tang_req.body || {};
  const tang_ownerName = String(tang_body.ownerName || '').trim();
  const tang_phone = String(tang_body.phone || '').trim();
  const tang_petName = String(tang_body.petName || '').trim();
  const tang_department = String(tang_body.department || '').trim();
  const tang_visitDate = String(tang_body.visitDate || '').trim();
  const tang_symptom = String(tang_body.symptom || '').trim();

  if (!tang_ownerName) {
    return tang_res.json({ code: 400, msg: '请填写主人姓名', data: {} });
  }
  if (!/^1\d{10}$/.test(tang_phone)) {
    return tang_res.json({ code: 400, msg: '请填写 11 位手机号码', data: {} });
  }
  if (!tang_petName) {
    return tang_res.json({ code: 400, msg: '请填写宠物名称', data: {} });
  }
  if (TANG_DEPARTMENTS.indexOf(tang_department) === -1) {
    return tang_res.json({ code: 400, msg: '请选择就诊科室', data: {} });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tang_visitDate)) {
    return tang_res.json({ code: 400, msg: '请选择预约日期', data: {} });
  }
  if (!tang_symptom) {
    return tang_res.json({ code: 400, msg: '请描述宠物症状', data: {} });
  }

  try {
    const [tang_result] = await tang_pool.query(
      'INSERT INTO tang_appointment (tang_owner_name, tang_phone, tang_pet_name, tang_department, ' +
      'tang_visit_date, tang_symptom, tang_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [tang_ownerName, tang_phone, tang_petName, tang_department, tang_visitDate, tang_symptom, '待就诊']
    );

    tang_res.json({
      code: 0,
      msg: '预约提交成功，请按时到院就诊',
      data: {
        tang_id: tang_result.insertId,
        tang_owner_name: tang_ownerName,
        tang_pet_name: tang_petName,
        tang_department: tang_department,
        tang_visit_date: tang_visitDate,
        tang_status: '待就诊'
      }
    });
  } catch (tang_error) {
    console.error('[宠物医疗平台] 提交预约失败：', tang_error);
    tang_res.json({ code: 500, msg: '预约提交失败，请稍后重试', data: {} });
  }
}

module.exports = { tang_listAppointments, tang_createAppointment };
