/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 商品管理：列表、搜索、分页、增删改查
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

  var tang_page = 1;
  var tang_keyword = '';
  var tang_type = '';

  function tang_load() {
    var tang_url = '/api/tang_admin/product/list?page=' + tang_page + '&pageSize=8';
    if (tang_keyword) tang_url += '&keyword=' + encodeURIComponent(tang_keyword);
    if (tang_type) tang_url += '&type=' + tang_type;

    tangPage.authGet(tang_url).then(function (tang_result) {
      if (tang_result.code !== 0) {
        if (tang_result.code === 401 || tang_result.code === 403) { tangPage.clearAuth(); window.location.href = './login.html'; return; }
        tangAdmin.showNotice(tang_result.msg, true);
        return;
      }
      console.log('[宠物医疗平台] 商品管理列表', tang_result);
      tang_renderTable(tang_result.data.products || []);
      tangAdmin.renderPager(document.getElementById('tang_pager'), tang_result.data, function (p) {
        tang_page = p; tang_load();
      });
    });
  }

  function tang_renderTable(tang_rows) {
    var tang_body = document.getElementById('tang_table_body');
    tang_body.innerHTML = '';
    if (!tang_rows.length) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="9" style="text-align:center;padding:40px;color:var(--tang_text_mute)">暂无商品数据</td>';
      tang_body.appendChild(tr);
      return;
    }
    tang_rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + r.tang_id + '</td>' +
        '<td><span class="tang_badge tang_badge_mint">' + r.tang_type_label + '</span></td>' +
        '<td>' + r.tang_name + '</td>' +
        '<td>' + r.tang_brand + '</td>' +
        '<td>¥' + r.tang_price.toFixed(2) + '</td>' +
        '<td>' + r.tang_stock + '</td>' +
        '<td>' + r.tang_spec + '</td>' +
        '<td>' + r.tang_create_time + '</td>' +
        '<td><div class="tang_table_actions">' +
          '<button class="tang_table_btn tang_table_btn_info" data-act="view" data-id="' + r.tang_id + '">详情</button>' +
          '<button class="tang_table_btn tang_table_btn_edit" data-act="edit" data-id="' + r.tang_id + '">编辑</button>' +
          '<button class="tang_table_btn tang_table_btn_del" data-act="del" data-id="' + r.tang_id + '">删除</button>' +
        '</div></td>';
      tang_body.appendChild(tr);
    });

    tang_body.querySelectorAll('button[data-act]').forEach(function (btn) {
      btn.onclick = function () {
        var act = btn.getAttribute('data-act');
        var id = Number(btn.getAttribute('data-id'));
        if (act === 'view') tang_showDetail(id);
        else if (act === 'edit') tang_showForm(id);
        else if (act === 'del') tang_delete(id);
      };
    });
  }

  function tang_formHtml(tang_data) {
    tang_data = tang_data || {};
    return '<form id="tang_product_form">' +
      '<div class="tang_field"><label class="tang_field_label">商品类型</label>' +
        '<select class="tang_input" name="type" required>' +
          '<option value="clothing"' + (tang_data.tang_type === 'clothing' ? ' selected' : '') + '>宠物服装</option>' +
          '<option value="toy"' + (tang_data.tang_type === 'toy' ? ' selected' : '') + '>宠物玩具</option>' +
          '<option value="snack"' + (tang_data.tang_type === 'snack' ? ' selected' : '') + '>宠物零食</option>' +
          '<option value="medicine"' + (tang_data.tang_type === 'medicine' ? ' selected' : '') + '>宠物药品</option>' +
        '</select></div>' +
      '<div class="tang_field"><label class="tang_field_label">商品名称</label><input class="tang_input" name="name" value="' + (tang_data.tang_name || '') + '" required></div>' +
      '<div class="tang_field"><label class="tang_field_label">品牌</label><input class="tang_input" name="brand" value="' + (tang_data.tang_brand || '') + '" required></div>' +
      '<div class="tang_form_row">' +
        '<div class="tang_field"><label class="tang_field_label">价格</label><input class="tang_input" type="number" step="0.01" name="price" value="' + (tang_data.tang_price || '') + '" required></div>' +
        '<div class="tang_field"><label class="tang_field_label">库存</label><input class="tang_input" type="number" name="stock" value="' + (tang_data.tang_stock || 0) + '" required></div>' +
      '</div>' +
      '<div class="tang_field"><label class="tang_field_label">规格</label><input class="tang_input" name="spec" value="' + (tang_data.tang_spec || '') + '" required></div>' +
      '<div class="tang_field"><label class="tang_field_label">商品描述</label><textarea class="tang_input" name="description" rows="3" required>' + (tang_data.tang_description || '') + '</textarea></div>' +
      '<button class="tang_submit" type="submit">' + (tang_data.tang_id ? '保存修改' : '添加商品') + '</button>' +
      '</form>';
  }

  function tang_showForm(tang_id) {
    if (!tang_id) {
      tangAdmin.openModal('新增商品', tang_formHtml(), function (form) {
        var fd = new FormData(form);
        tangPage.authPost('/api/tang_admin/product/create', {
          type: fd.get('type'), name: fd.get('name'), brand: fd.get('brand'),
          price: fd.get('price'), stock: fd.get('stock'), spec: fd.get('spec'), description: fd.get('description')
        }).then(function (r) {
          if (r.code === 0) { tangAdmin.closeModal(); tangAdmin.showNotice('商品添加成功'); tang_load(); }
          else tangAdmin.showNotice(r.msg, true);
        });
      });
      return;
    }

    tangPage.authGet('/api/tang_admin/product/detail?id=' + tang_id).then(function (r) {
      if (r.code !== 0) { tangAdmin.showNotice(r.msg, true); return; }
      tangAdmin.openModal('编辑商品', tang_formHtml(r.data), function (form) {
        var fd = new FormData(form);
        tangPage.authPut('/api/tang_admin/product/update', {
          id: tang_id, type: fd.get('type'), name: fd.get('name'), brand: fd.get('brand'),
          price: fd.get('price'), stock: fd.get('stock'), spec: fd.get('spec'), description: fd.get('description')
        }).then(function (res) {
          if (res.code === 0) { tangAdmin.closeModal(); tangAdmin.showNotice('商品修改成功'); tang_load(); }
          else tangAdmin.showNotice(res.msg, true);
        });
      });
    });
  }

  function tang_showDetail(tang_id) {
    tangPage.authGet('/api/tang_admin/product/detail?id=' + tang_id).then(function (r) {
      if (r.code !== 0) { tangAdmin.showNotice(r.msg, true); return; }
      var d = r.data;
      tangAdmin.openModal('商品详情 #' + d.tang_id,
        '<div class="tang_detail_meta" style="margin-top:0">' +
          '<div class="tang_detail_row"><span>类型</span><b>' + d.tang_type_label + '</b></div>' +
          '<div class="tang_detail_row"><span>名称</span><b>' + d.tang_name + '</b></div>' +
          '<div class="tang_detail_row"><span>品牌</span><b>' + d.tang_brand + '</b></div>' +
          '<div class="tang_detail_row"><span>价格</span><b>¥' + Number(d.tang_price).toFixed(2) + '</b></div>' +
          '<div class="tang_detail_row"><span>库存</span><b>' + d.tang_stock + '</b></div>' +
          '<div class="tang_detail_row"><span>规格</span><b>' + d.tang_spec + '</b></div>' +
        '</div>' +
        '<p class="tang_detail_desc">' + d.tang_description + '</p>',
        null);
    });
  }

  function tang_delete(tang_id) {
    tangAdmin.confirm('确定删除该商品吗？此操作不可恢复。').then(function (tang_ok) {
      if (!tang_ok) return;
      tangPage.authDelete('/api/tang_admin/product/delete?id=' + tang_id).then(function (r) {
        if (r.code === 0) { tangAdmin.showNotice('商品删除成功'); tang_load(); }
        else tangAdmin.showNotice(r.msg, true);
      });
    });
  }

  document.getElementById('tang_btn_add').onclick = function () { tang_showForm(0); };
  document.getElementById('tang_search_form').addEventListener('submit', function (e) {
    e.preventDefault();
    tang_keyword = document.getElementById('tang_search_keyword').value.trim();
    tang_page = 1;
    tang_load();
  });
  document.getElementById('tang_filter_type').onchange = function (e) {
    tang_type = e.target.value;
    tang_page = 1;
    tang_load();
  };

  tang_load();
})();
