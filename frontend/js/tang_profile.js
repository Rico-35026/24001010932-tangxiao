/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 个人中心：读取个人资料、修改资料、查看我的预约、退出登录
 */
(function () {
  'use strict';

  var tang_box = document.getElementById('tang_profile_box');
  var tang_notice = null;

  function tang_showNotice(tang_state, tang_message) {
    if (!tang_notice) {
      return;
    }
    tang_notice.hidden = false;
    tang_notice.setAttribute('data-state', tang_state);
    tang_notice.textContent = tang_message;
  }

  function tang_renderAppointments(tang_list) {
    var tang_wrap = tangPage.el('div', 'tang_appt_list');

    if (!tang_list.length) {
      tang_wrap.appendChild(tangPage.el('div', 'tang_state', '暂无关联预约记录，可前往看病预约页提交'));
      return tang_wrap;
    }

    tang_list.forEach(function (tang_item) {
      var tang_row = tangPage.el('article', 'tang_appt');

      var tang_name = tangPage.el('div', 'tang_appt_name', tang_item.tang_pet_name + ' · ' + tang_item.tang_department);
      tang_name.appendChild(tangPage.el('small', '', tang_item.tang_visit_date + ' · ' + tang_item.tang_phone));
      tang_row.appendChild(tang_name);

      tang_row.appendChild(tangPage.el('div', 'tang_appt_dept', tang_item.tang_create_time));
      tang_row.appendChild(tangPage.el('div', 'tang_appt_symptom', tang_item.tang_symptom));

      var tang_status = tangPage.el('span', 'tang_badge_status', tang_item.tang_status);
      tang_status.setAttribute('data-status', tang_item.tang_status);
      tang_row.appendChild(tang_status);

      tang_wrap.appendChild(tang_row);
    });

    return tang_wrap;
  }

  function tang_render(tang_user, tang_total, tang_appointments) {
    tang_box.innerHTML = '';

    var tang_profile = tangPage.el('div', 'tang_profile');

    var tang_left = tangPage.el('div', 'tang_profile_card');
    tang_left.appendChild(tangPage.el('div', 'tang_avatar', tang_user.tang_nickname.charAt(0)));
    tang_left.appendChild(tangPage.el('h2', 'tang_profile_name', tang_user.tang_nickname));
    tang_left.appendChild(tangPage.el('p', 'tang_profile_sub',
      '@' + tang_user.tang_username + ' · ' + (tang_user.tang_role === 'admin' ? '管理员' : '普通用户')));
    tang_left.appendChild(tangPage.el('p', 'tang_profile_sub', '手机号：' + tang_user.tang_phone));
    tang_left.appendChild(tangPage.el('p', 'tang_profile_sub', '注册时间：' + tang_user.tang_create_time));

    var tang_stats = tangPage.el('div', 'tang_profile_stats');
    var tang_stat1 = tangPage.el('div', 'tang_profile_stat');
    tang_stat1.appendChild(tangPage.el('b', '', tang_total));
    tang_stat1.appendChild(tangPage.el('span', '', '关联预约'));
    tang_stats.appendChild(tang_stat1);
    var tang_stat2 = tangPage.el('div', 'tang_profile_stat');
    tang_stat2.appendChild(tangPage.el('b', '', tang_user.tang_id));
    tang_stat2.appendChild(tangPage.el('span', '', '用户编号'));
    tang_stats.appendChild(tang_stat2);
    tang_left.appendChild(tang_stats);

    var tang_logout = tangPage.el('button', 'tang_logout', '退出登录');
    tang_logout.type = 'button';
    tang_logout.addEventListener('click', function () {
      fetch('/api/tang_user/logout', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + tangPage.getToken() }
      })
        .then(function (tang_response) {
          return tang_response.json();
        })
        .then(function (tang_result) {
          console.log('[宠物医疗平台] 退出登录', tang_result);
        })
        .catch(function (tang_error) {
          console.error('[宠物医疗平台] 退出登录请求异常', tang_error);
        })
        .then(function () {
          tangPage.clearAuth();
          window.location.href = './login.html';
        });
    });
    tang_left.appendChild(tang_logout);

    tang_profile.appendChild(tang_left);

    var tang_right = tangPage.el('div', 'tang_profile_card');
    tang_right.appendChild(tangPage.el('h3', 'tang_section_title', '编辑资料'));

    var tang_form = tangPage.el('form', 'tang_form');
    var tang_row = tangPage.el('div', 'tang_form_row');

    var tang_fieldNick = tangPage.el('div', 'tang_field');
    tang_fieldNick.appendChild(tangPage.el('label', 'tang_field_label', '昵称'));
    var tang_inputNick = tangPage.el('input', 'tang_input');
    tang_inputNick.id = 'tang_profile_nickname';
    tang_inputNick.type = 'text';
    tang_inputNick.maxLength = 30;
    tang_inputNick.value = tang_user.tang_nickname;
    tang_fieldNick.appendChild(tang_inputNick);
    tang_row.appendChild(tang_fieldNick);

    var tang_fieldPhone = tangPage.el('div', 'tang_field');
    tang_fieldPhone.appendChild(tangPage.el('label', 'tang_field_label', '手机号'));
    var tang_inputPhone = tangPage.el('input', 'tang_input');
    tang_inputPhone.id = 'tang_profile_phone';
    tang_inputPhone.type = 'tel';
    tang_inputPhone.maxLength = 11;
    tang_inputPhone.value = tang_user.tang_phone;
    tang_fieldPhone.appendChild(tang_inputPhone);
    tang_row.appendChild(tang_fieldPhone);

    tang_form.appendChild(tang_row);

    var tang_save = tangPage.el('button', 'tang_submit', '保存资料');
    tang_save.type = 'submit';
    tang_form.appendChild(tang_save);

    tang_notice = tangPage.el('div', 'tang_notice');
    tang_notice.id = 'tang_profile_notice';
    tang_notice.hidden = true;
    tang_form.appendChild(tang_notice);

    tang_form.addEventListener('submit', function (tang_event) {
      tang_event.preventDefault();

      var tang_nickname = tang_inputNick.value.trim();
      var tang_phone = tang_inputPhone.value.trim();

      if (!tang_nickname) {
        tang_showNotice('error', '昵称不能为空');
        return;
      }
      if (!/^1\d{10}$/.test(tang_phone)) {
        tang_showNotice('error', '请输入 11 位手机号码');
        return;
      }

      tang_save.disabled = true;
      tang_save.textContent = '保存中...';

      tangPage.put('/api/tang_user/profile', { nickname: tang_nickname, phone: tang_phone })
        .then(function (tang_result) {
          if (tang_result.code === 0) {
            console.log('[宠物医疗平台] 资料保存成功', tang_result);
            tangPage.saveAuth(tangPage.getToken(), tang_result.data.user);
            tang_showNotice('success', tang_result.msg + '，页面即将刷新');
            window.setTimeout(function () {
              window.location.reload();
            }, 800);
            return;
          }
          console.error('[宠物医疗平台] 资料保存失败', tang_result);
          tang_showNotice('error', tang_result.msg || '资料保存失败');
        })
        .catch(function (tang_error) {
          console.error('[宠物医疗平台] 保存资料请求异常', tang_error);
          tang_showNotice('error', '无法连接后端服务，请确认服务已在 9932 端口启动');
        })
        .then(function () {
          tang_save.disabled = false;
          tang_save.textContent = '保存资料';
        });
    });

    tang_right.appendChild(tang_form);

    var tang_apptTitle = tangPage.el('h3', 'tang_section_title', '我的预约');
    tang_apptTitle.style.marginTop = '26px';
    tang_right.appendChild(tang_apptTitle);
    tang_right.appendChild(tangPage.el('p', 'tang_section_tip', '按当前手机号匹配最近 10 条预约记录'));
    tang_right.appendChild(tang_renderAppointments(tang_appointments));

    tang_profile.appendChild(tang_right);
    tang_box.appendChild(tang_profile);
  }

  if (!tangPage.getToken()) {
    tang_box.appendChild(tangPage.el('div', 'tang_state', '尚未登录，正在前往登录页...'));
    window.setTimeout(function () {
      window.location.href = './login.html?redirect=' + encodeURIComponent('./profile.html');
    }, 700);
    return;
  }

  tangPage.showState(tang_box, '个人资料加载中...');

  Promise.all([
    tangPage.authGet('/api/tang_user/profile'),
    tangPage.authGet('/api/tang_user/appointments')
  ])
    .then(function (tang_results) {
      var tang_profileResult = tang_results[0];
      var tang_apptResult = tang_results[1];

      if (tang_profileResult.code !== 0) {
        console.error('[宠物医疗平台] 个人资料获取失败', tang_profileResult);
        if (tang_profileResult.code === 401) {
          tangPage.clearAuth();
          window.location.href = './login.html?redirect=' + encodeURIComponent('./profile.html');
          return;
        }
        tangPage.showState(tang_box, tang_profileResult.msg || '个人资料加载失败', true);
        return;
      }

      console.log('[宠物医疗平台] 个人资料', tang_profileResult);
      console.log('[宠物医疗平台] 我的预约', tang_apptResult);

      var tang_appointments = tang_apptResult.code === 0 ? (tang_apptResult.data.appointments || []) : [];
      tang_render(tang_profileResult.data.user, tang_profileResult.data.appointmentTotal, tang_appointments);
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 个人中心请求异常', tang_error);
      tangPage.showState(tang_box, '无法获取个人资料，请确认后端服务已启动', true);
    });
})();
