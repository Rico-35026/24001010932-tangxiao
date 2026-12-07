/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 看病预约页：提交预约并展示最近预约记录
 */
(function () {
  'use strict';

  var tang_form = document.getElementById('tang_appointment_form');
  var tang_listBox = document.getElementById('tang_appointment_list');
  var tang_notice = document.getElementById('tang_appointment_notice');
  var tang_submitBtn = document.getElementById('tang_appointment_submit');
  var tang_department = document.getElementById('tang_department');

  var TANG_FALLBACK_DEPARTMENTS = ['内科', '外科', '皮肤科', '口腔科', '影像科', '眼科'];

  function tang_showNotice(tang_state, tang_message) {
    tang_notice.hidden = false;
    tang_notice.setAttribute('data-state', tang_state);
    tang_notice.textContent = tang_message;
  }

  function tang_fillDepartments(tang_departments) {
    var tang_options = tang_departments && tang_departments.length ? tang_departments : TANG_FALLBACK_DEPARTMENTS;
    tang_department.innerHTML = '';
    tang_department.appendChild(tangPage.el('option', '', '请选择就诊科室'));
    tang_options.forEach(function (tang_name) {
      var tang_option = tangPage.el('option', '', tang_name);
      tang_option.value = tang_name;
      tang_department.appendChild(tang_option);
    });
  }

  function tang_renderAppointments(tang_list) {
    tang_listBox.innerHTML = '';

    if (!tang_list.length) {
      tang_listBox.appendChild(tangPage.el('div', 'tang_state', '暂无预约记录'));
      return;
    }

    tang_list.forEach(function (tang_item) {
      var tang_row = tangPage.el('article', 'tang_appt');

      var tang_name = tangPage.el('div', 'tang_appt_name', tang_item.tang_pet_name + ' · ' + tang_item.tang_department);
      tang_name.appendChild(tangPage.el('small', '', tang_item.tang_owner_name + ' ' + tang_item.tang_phone));
      tang_row.appendChild(tang_name);

      tang_row.appendChild(tangPage.el('div', 'tang_appt_dept', tang_item.tang_visit_date));

      tang_row.appendChild(tangPage.el('div', 'tang_appt_symptom', tang_item.tang_symptom));

      var tang_status = tangPage.el('span', 'tang_badge_status', tang_item.tang_status);
      tang_status.setAttribute('data-status', tang_item.tang_status);
      tang_row.appendChild(tang_status);

      tang_listBox.appendChild(tang_row);
    });
  }

  function tang_loadAppointments() {
    tangPage.get('/api/tang_appointment/list')
      .then(function (tang_result) {
        if (tang_result.code !== 0) {
          console.error('[宠物医疗平台] 预约记录获取失败', tang_result);
          tangPage.showState(tang_listBox, tang_result.msg || '预约记录获取失败', true);
          return;
        }

        console.log('[宠物医疗平台] 预约记录', tang_result);
        tang_fillDepartments(tang_result.data.departments);
        tang_renderAppointments(tang_result.data.appointments || []);
      })
      .catch(function (tang_error) {
        console.error('[宠物医疗平台] 预约接口请求异常', tang_error);
        tangPage.showState(tang_listBox, '无法获取预约记录，请确认后端服务已启动', true);
      });
  }

  function tang_handleSubmit(tang_event) {
    tang_event.preventDefault();

    var tang_payload = {
      ownerName: document.getElementById('tang_owner_name').value.trim(),
      phone: document.getElementById('tang_phone').value.trim(),
      petName: document.getElementById('tang_pet_name').value.trim(),
      department: tang_department.value,
      visitDate: document.getElementById('tang_visit_date').value,
      symptom: document.getElementById('tang_symptom').value.trim()
    };

    if (!tang_payload.ownerName || !tang_payload.phone || !tang_payload.petName ||
        !tang_payload.department || !tang_payload.visitDate || !tang_payload.symptom) {
      tang_showNotice('error', '请完整填写预约信息');
      return;
    }

    tang_submitBtn.disabled = true;
    tang_submitBtn.textContent = '提交中...';

    tangPage.post('/api/tang_appointment/create', tang_payload)
      .then(function (tang_result) {
        if (tang_result.code === 0) {
          console.log('[宠物医疗平台] 预约提交成功', tang_result);
          tang_showNotice('success', tang_result.msg);
          tang_form.reset();
          tang_loadAppointments();
          return;
        }

        console.error('[宠物医疗平台] 预约提交失败', tang_result);
        tang_showNotice('error', tang_result.msg || '预约提交失败');
      })
      .catch(function (tang_error) {
        console.error('[宠物医疗平台] 预约提交请求异常', tang_error);
        tang_showNotice('error', '无法连接后端服务，请确认服务已在 9932 端口启动');
      })
      .then(function () {
        tang_submitBtn.disabled = false;
        tang_submitBtn.textContent = '提交预约';
      });
  }

  tang_form.addEventListener('submit', tang_handleSubmit);
  tang_loadAppointments();
})();
