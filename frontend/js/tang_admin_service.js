/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 服务管理：列表、搜索、分页、增删改查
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

  var tang_page = 1, tang_keyword = '', tang_type = '';

  function tang_load() {
    var url = '/api/tang_admin/service/list?page=' + tang_page + '&pageSize=8';
    if (tang_keyword) url += '&keyword=' + encodeURIComponent(tang_keyword);
    if (tang_type) url += '&type=' + tang_type;
    tangPage.authGet(url).then(function (r) {
      if (r.code !== 0) {
        if (r.code === 401 || r.code === 403) { tangPage.clearAuth(); window.location.href = './login.html'; return; }
        tangAdmin.showNotice(r.msg, true); return;
      }
      tang_render(r.data.services || []);
      tangAdmin.renderPager(document.getElementById('tang_pager'), r.data, function (p) { tang_page = p; tang_load(); });
    });
  }

  function tang_render(rows) {
    var body = document.getElementById('tang_table_body');
    body.innerHTML = '';
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--tang_text_mute)">暂无服务数据</td></tr>';
      return;
    }
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + r.tang_id + '</td>' +
        '<td><span class="tang_badge tang_badge_blue">' + r.tang_type_label + '</span></td>' +
        '<td>' + r.tang_name + '</td>' +
        '<td style="max-width:260px;white-space:normal">' + r.tang_description + '</td>' +
        '<td>¥' + r.tang_price.toFixed(2) + '/' + r.tang_price_unit + '</td>' +
        '<td>' + r.tang_duration + '</td>' +
        '<td>' + r.tang_tags + '</td>' +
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
    return '<form id="tang_service_form">' +
      '<div class="tang_field"><label class="tang_field_label">服务类型</label><select class="tang_input" name="type" required>' +
        '<option value="foster"' + (d.tang_type === 'foster' ? ' selected' : '') + '>宠物寄养</option>' +
        '<option value="transport"' + (d.tang_type === 'transport' ? ' selected' : '') + '>宠物托运</option>' +
        '<option value="home"' + (d.tang_type === 'home' ? ' selected' : '') + '>上门服务</option></select></div>' +
      '<div class="tang_field"><label class="tang_field_label">服务名称</label><input class="tang_input" name="name" value="' + (d.tang_name || '') + '" required></div>' +
      '<div class="tang_field"><label class="tang_field_label">服务说明</label><textarea class="tang_input" name="description" rows="3" required>' + (d.tang_description || '') + '</textarea></div>' +
      '<div class="tang_form_row">' +
        '<div class="tang_field"><label class="tang_field_label">价格</label><input class="tang_input" type="number" step="0.01" name="price" value="' + (d.tang_price || '') + '" required></div>' +
        '<div class="tang_field"><label class="tang_field_label">计价单位</label><input class="tang_input" name="priceUnit" value="' + (d.tang_price_unit || '') + '" placeholder="如：次/天" required></div>' +
      '</div>' +
      '<div class="tang_form_row">' +
        '<div class="tang_field"><label class="tang_field_label">服务时长</label><input class="tang_input" name="duration" value="' + (d.tang_duration || '') + '" placeholder="如：1小时" required></div>' +
        '<div class="tang_field"><label class="tang_field_label">标签（逗号分隔）</label><input class="tang_input" name="tags" value="' + (d.tang_tags || '') + '"></div>' +
      '</div>' +
      '<button class="tang_submit" type="submit">' + (d.tang_id ? '保存修改' : '添加服务') + '</button></form>';
  }

  function tang_form(id) {
    if (!id) {
      tangAdmin.openModal('新增服务', tang_formHtml(), function (form) {
        var fd = new FormData(form);
        tangPage.authPost('/api/tang_admin/service/create', {
          type: fd.get('type'), name: fd.get('name'), description: fd.get('description'),
          price: fd.get('price'), priceUnit: fd.get('priceUnit'), duration: fd.get('duration'), tags: fd.get('tags')
        }).then(function (r) {
          if (r.code === 0) { tangAdmin.closeModal(); tangAdmin.showNotice('服务添加成功'); tang_load(); }
          else tangAdmin.showNotice(r.msg, true);
        });
      });
      return;
    }
    tangPage.authGet('/api/tang_admin/service/detail?id=' + id).then(function (r) {
      if (r.code !== 0) { tangAdmin.showNotice(r.msg, true); return; }
      tangAdmin.openModal('编辑服务', tang_formHtml(r.data), function (form) {
        var fd = new FormData(form);
        tangPage.authPut('/api/tang_admin/service/update', {
          id: id, type: fd.get('type'), name: fd.get('name'), description: fd.get('description'),
          price: fd.get('price'), priceUnit: fd.get('priceUnit'), duration: fd.get('duration'), tags: fd.get('tags')
        }).then(function (res) {
          if (res.code === 0) { tangAdmin.closeModal(); tangAdmin.showNotice('服务修改成功'); tang_load(); }
          else tangAdmin.showNotice(res.msg, true);
        });
      });
    });
  }

  function tang_detail(id) {
    tangPage.authGet('/api/tang_admin/service/detail?id=' + id).then(function (r) {
      if (r.code !== 0) { tangAdmin.showNotice(r.msg, true); return; }
      var d = r.data;
      tangAdmin.openModal('服务详情 #' + d.tang_id,
        '<div class="tang_detail_meta" style="margin-top:0">' +
          '<div class="tang_detail_row"><span>类型</span><b>' + d.tang_type_label + '</b></div>' +
          '<div class="tang_detail_row"><span>名称</span><b>' + d.tang_name + '</b></div>' +
          '<div class="tang_detail_row"><span>价格</span><b>¥' + Number(d.tang_price).toFixed(2) + '/' + d.tang_price_unit + '</b></div>' +
          '<div class="tang_detail_row"><span>时长</span><b>' + d.tang_duration + '</b></div>' +
          '<div class="tang_detail_row"><span>标签</span><b>' + d.tang_tags + '</b></div>' +
        '</div><p class="tang_detail_desc">' + d.tang_description + '</p>', null);
    });
  }

  function tang_del(id) {
    tangAdmin.confirm('确定删除该服务吗？').then(function (tang_ok) {
      if (!tang_ok) return;
      tangPage.authDelete('/api/tang_admin/service/delete?id=' + id).then(function (r) {
        if (r.code === 0) { tangAdmin.showNotice('服务删除成功'); tang_load(); }
        else tangAdmin.showNotice(r.msg, true);
      });
    });
  }

  document.getElementById('tang_btn_add').onclick = function () { tang_form(0); };
  document.getElementById('tang_search_form').addEventListener('submit', function (e) {
    e.preventDefault(); tang_keyword = document.getElementById('tang_search_keyword').value.trim(); tang_page = 1; tang_load();
  });
  document.getElementById('tang_filter_type').onchange = function (e) { tang_type = e.target.value; tang_page = 1; tang_load(); };
  tang_load();
})();
