/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 预约管理：列表、搜索、分页、增删改查
 */
(function () {
  'use strict';

  if (!tangAdmin.guardAdmin()) return;

  var tang_user = tangPage.getUser();
  document.getElementById('tang_admin_name').textContent = tang_user ? tang_user.tang_nickname : '--';
  document.getElementById('tang_admin_logout').onclick = function () {
    fetch('/api/tang_user/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + tangPage.getToken() } })
      .then(function () { tangPage.clearAuth(); window.location.href = './login.html'; })
      .catch(function () { tangPage.clearAuth(); window.location.href = './login.html'; });
  };

  var TANG_DEPTS = ['内科', '外科', '皮肤科', '口腔科', '影像科', '眼科'];
  var TANG_STATUSES = ['待就诊', '已完成', '已取消'];
  var tang_page = 1, tang_keyword = '', tang_status = '';

  function tang_load() {
    var url = '/api/tang_admin/appointment/list?page=' + tang_page + '&pageSize=8';
    if (tang_keyword) url += '&keyword=' + encodeURIComponent(tang_keyword);
    if (tang_status) url += '&status=' + tang_status;
    tangPage.authGet(url).then(function (r) {
      if (r.code !== 0) {
        if (r.code === 401 || r.code === 403) { tangPage.clearAuth(); window.location.href = './login.html'; return; }
        tangAdmin.showNotice(r.msg, true); return;
      }
      tang_render(r.data.appointments || []);
      tangAdmin.renderPager(document.getElementById('tang_pager'), r.data, function (p) { tang_page = p; tang_load(); });
    });
  }

  function tang_statusBadge(s) {
    var cls = 'tang_badge ';
    if (s === '待就诊') cls += 'tang_badge_blue';
    else if (s === '已完成') cls += 'tang_badge_green';
    else cls += 'tang_badge_red';
    return '<span class="' + cls + '">' + s + '</span>';
  }

  function tang_render(rows) {
    var body = document.getElementById('tang_table_body');
    body.innerHTML = '';
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:40px;color:var(--tang_text_mute)">暂无预约数据</td></tr>';
      return;
    }
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + r.tang_id + '</td>' +
        '<td>' + r.tang_owner_name + '</td>' +
        '<td>' + r.tang_phone + '</td>' +
        '<td>' + r.tang_pet_name + '</td>' +
        '<td>' + r.tang_department + '</td>' +
        '<td>' + r.tang_visit_date + '</td>' +
        '<td style="max-width:200px;white-space:normal">' + r.tang_symptom + '</td>' +
        '<td>' + tang_statusBadge(r.tang_status) + '</td>' +
        '<td>' + r.tang_create_time + '</td>' +
        '<td><div class="tang_table_actions">' +
          '<button class="tang_table_btn tang_table_btn_info" data-id="' + r.tang_id + '" data-act="view">详情</button>' +
          '<button class="tang_table_btn tang_table_btn_edit" data-id="' + r.tang_id + '" data-act="edit">编辑</button>' +
          '<button class="tang_table_btn tang_table_btn_del" data-id="' + r.tang_id + '" data-act="del">删除</button>' +
        '</div></td>';
      body.appendChild(tr);
    });
    body.querySelectorAll('button[data-act]').forEach(function (btn) {
      btn.onclick = function () {
        var act = btn.getAttribute('data-act'), id = Number(btn.getAttribute('data-id'));
        if (act === 'view') tang_detail(id);
        else if (act === 'edit') tang_form(id);
        else tang_del(id);
      };
    });
  }

  function tang_formHtml(d) {
    d = d || {};
    var deptOpts = TANG_DEPTS.map(function (x) {
      return '<option value="' + x + '"' + (d.tang_department === x ? ' selected' : '') + '>' + x + '</option>';
    }).join('');
    var statusOpts = TANG_STATUSES.map(function (x) {
      return '<option value="' + x + '"' + (d.tang_status === x ? ' selected' : '') + '>' + x + '</option>';
    }).join('');
    return '<form id="tang_appt_form">' +
      '<div class="tang_form_row">' +
        '<div class="tang_field"><label class="tang_field_label">主人姓名</label><input class="tang_input" name="ownerName" value="' + (d.tang_owner_name || '') + '" required></div>' +
        '<div class="tang_field"><label class="tang_field_label">手机号</label><input class="tang_input" name="phone" value="' + (d.tang_phone || '') + '" required></div>' +
      '</div>' +
      '<div class="tang_form_row">' +
        '<div class="tang_field"><label class="tang_field_label">宠物名称</label><input class="tang_input" name="petName" value="' + (d.tang_pet_name || '') + '" required></div>' +
        '<div class="tang_field"><label class="tang_field_label">就诊日期</label><input class="tang_input" type="date" name="visitDate" value="' + (d.tang_visit_date || '') + '" required></div>' +
      '</div>' +
      '<div class="tang_form_row">' +
        '<div class="tang_field"><label class="tang_field_label">就诊科室</label><select class="tang_input" name="department" required>' + deptOpts + '</select></div>' +
        '<div class="tang_field"><label class="tang_field_label">状态</label><select class="tang_input" name="status" required>' + statusOpts + '</select></div>' +
      '</div>' +
      '<div class="tang_field"><label class="tang_field_label">症状描述</label><textarea class="tang_input" name="symptom" rows="3" required>' + (d.tang_symptom || '') + '</textarea></div>' +
      '<button class="tang_submit" type="submit">' + (d.tang_id ? '保存修改' : '添加预约') + '</button></form>';
  }

  function tang_form(id) {
    if (!id) {
      tangAdmin.openModal('新增预约', tang_formHtml(), function (form) {
        var fd = new FormData(form);
        tangPage.authPost('/api/tang_admin/appointment/create', {
          ownerName: fd.get('ownerName'), phone: fd.get('phone'), petName: fd.get('petName'),
          department: fd.get('department'), visitDate: fd.get('visitDate'),
          symptom: fd.get('symptom'), status: fd.get('status')
        }).then(function (r) {
          if (r.code === 0) { tangAdmin.closeModal(); tangAdmin.showNotice('预约添加成功'); tang_load(); }
          else tangAdmin.showNotice(r.msg, true);
        });
      });
      return;
    }
    tangPage.authGet('/api/tang_admin/appointment/detail?id=' + id).then(function (r) {
      if (r.code !== 0) { tangAdmin.showNotice(r.msg, true); return; }
      tangAdmin.openModal('编辑预约', tang_formHtml(r.data), function (form) {
        var fd = new FormData(form);
        tangPage.authPut('/api/tang_admin/appointment/update', {
          id: id, ownerName: fd.get('ownerName'), phone: fd.get('phone'), petName: fd.get('petName'),
          department: fd.get('department'), visitDate: fd.get('visitDate'),
          symptom: fd.get('symptom'), status: fd.get('status')
        }).then(function (res) {
          if (res.code === 0) { tangAdmin.closeModal(); tangAdmin.showNotice('预约修改成功'); tang_load(); }
          else tangAdmin.showNotice(res.msg, true);
        });
      });
    });
  }

  function tang_detail(id) {
    tangPage.authGet('/api/tang_admin/appointment/detail?id=' + id).then(function (r) {
      if (r.code !== 0) { tangAdmin.showNotice(r.msg, true); return; }
      var d = r.data;
      tangAdmin.openModal('预约详情 #' + d.tang_id,
        '<div class="tang_detail_meta" style="margin-top:0">' +
          '<div class="tang_detail_row"><span>主人</span><b>' + d.tang_owner_name + '（' + d.tang_phone + '）</b></div>' +
          '<div class="tang_detail_row"><span>宠物</span><b>' + d.tang_pet_name + '</b></div>' +
          '<div class="tang_detail_row"><span>科室</span><b>' + d.tang_department + '</b></div>' +
          '<div class="tang_detail_row"><span>就诊日期</span><b>' + d.tang_visit_date + '</b></div>' +
          '<div class="tang_detail_row"><span>状态</span><b>' + d.tang_status + '</b></div>' +
          '<div class="tang_detail_row"><span>创建时间</span><b>' + d.tang_create_time + '</b></div>' +
        '</div><p class="tang_detail_desc">症状：' + d.tang_symptom + '</p>', null);
    });
  }

  function tang_del(id) {
    tangAdmin.confirm('确定删除该预约吗？').then(function (tang_ok) {
      if (!tang_ok) return;
      tangPage.authDelete('/api/tang_admin/appointment/delete?id=' + id).then(function (r) {
        if (r.code === 0) { tangAdmin.showNotice('预约删除成功'); tang_load(); }
        else tangAdmin.showNotice(r.msg, true);
      });
    });
  }

  document.getElementById('tang_btn_add').onclick = function () { tang_form(0); };
  document.getElementById('tang_search_form').addEventListener('submit', function (e) {
    e.preventDefault(); tang_keyword = document.getElementById('tang_search_keyword').value.trim(); tang_page = 1; tang_load();
  });
  document.getElementById('tang_filter_status').onchange = function (e) { tang_status = e.target.value; tang_page = 1; tang_load(); };
  tang_load();
})();
