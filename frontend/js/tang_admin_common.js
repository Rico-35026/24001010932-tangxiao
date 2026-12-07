/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 * 后台公共工具：管理员鉴权守卫、弹窗、分页、提示
 */
(function () {
  'use strict';

  /**
   * 无权访问遮罩：普通用户进入后台时提示无权限，引导其改用管理员账号登录
   */
  function tang_showForbidden(tang_user) {
    var tang_mask = document.createElement('div');
    tang_mask.id = 'tang_forbidden_mask';
    tang_mask.className = 'tang_modal_mask';
    tang_mask.setAttribute('data-show', 'true');

    var tang_pageName = window.location.pathname.split('/').pop();
    var tang_name = tang_user.tang_nickname || tang_user.tang_username || '未知账号';
    tang_mask.innerHTML =
      '<div class="tang_modal tang_forbidden_box">' +
        '<div class="tang_forbidden_icon"><i class="tang_iconfont tang_icon_medical"></i></div>' +
        '<h3>您无权查看该页面</h3>' +
        '<p class="tang_forbidden_msg">当前账号「' + tang_name + '」为普通用户，后台管理仅对管理员开放，请使用管理员账号重新登录。</p>' +
        '<div class="tang_forbidden_actions">' +
          '<a class="tang_btn tang_btn_primary" href="./login.html?admin=1&redirect=' + encodeURIComponent(tang_pageName) + '">登录管理员账号</a>' +
          '<a class="tang_btn tang_btn_ghost" href="./index.html">返回前台首页</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(tang_mask);
  }

  function tang_guardAdmin() {
    var tang_user = tangPage.getUser();
    if (!tangPage.getToken() || !tang_user) {
      window.location.href = './login.html?redirect=' + encodeURIComponent(window.location.pathname.split('/').pop());
      return false;
    }
    if (tang_user.tang_role !== 'admin') {
      tang_showForbidden(tang_user);
      return false;
    }
    return true;
  }

  function tang_openModal(tang_title, tang_bodyHtml, tang_onSubmit) {
    var tang_mask = document.getElementById('tang_modal_mask');
    if (!tang_mask) {
      tang_mask = document.createElement('div');
      tang_mask.id = 'tang_modal_mask';
      tang_mask.className = 'tang_modal_mask';
      document.body.appendChild(tang_mask);
    }

    tang_mask.innerHTML =
      '<div class="tang_modal">' +
        '<div class="tang_modal_head"><h3>' + tang_title + '</h3>' +
        '<button class="tang_modal_close" id="tang_modal_close" type="button">×</button></div>' +
        '<div id="tang_modal_body">' + tang_bodyHtml + '</div>' +
      '</div>';
    tang_mask.setAttribute('data-show', 'true');

    document.getElementById('tang_modal_close').onclick = tang_closeModal;
    tang_mask.onclick = function (e) {
      if (e.target === tang_mask) tang_closeModal();
    };

    var tang_form = tang_mask.querySelector('form');
    if (tang_form && tang_onSubmit) {
      tang_form.addEventListener('submit', function (e) {
        e.preventDefault();
        tang_onSubmit(tang_form);
      });
    }
  }

  function tang_closeModal() {
    var tang_mask = document.getElementById('tang_modal_mask');
    if (tang_mask) tang_mask.setAttribute('data-show', 'false');
  }

  /**
   * 自定义悬浮确认弹窗（替代浏览器原生 confirm）
   * @param {string} tang_message 提示内容
   * @returns {Promise<boolean>} 用户点击确定返回 true，取消/关闭返回 false
   */
  function tang_confirm(tang_message) {
    return new Promise(function (tang_resolve) {
      var tang_mask = document.getElementById('tang_confirm_mask');
      if (!tang_mask) {
        tang_mask = document.createElement('div');
        tang_mask.id = 'tang_confirm_mask';
        tang_mask.className = 'tang_modal_mask';
        document.body.appendChild(tang_mask);
      }
      tang_mask.innerHTML =
        '<div class="tang_modal tang_confirm_box">' +
          '<div class="tang_confirm_msg">' + tang_message + '</div>' +
          '<div class="tang_confirm_actions">' +
            '<button class="tang_btn tang_btn_ghost tang_confirm_cancel" type="button">取消</button>' +
            '<button class="tang_btn tang_btn_primary tang_confirm_ok" type="button">确定</button>' +
          '</div>' +
        '</div>';
      tang_mask.setAttribute('data-show', 'true');

      function tang_finish(tang_val) {
        tang_mask.setAttribute('data-show', 'false');
        tang_resolve(tang_val);
      }
      tang_mask.querySelector('.tang_confirm_ok').onclick = function () { tang_finish(true); };
      tang_mask.querySelector('.tang_confirm_cancel').onclick = function () { tang_finish(false); };
      tang_mask.onclick = function (e) { if (e.target === tang_mask) tang_finish(false); };
    });
  }

  function tang_renderPager(tang_container, tang_data, tang_onPage) {
    tang_container.innerHTML = '';
    if (tang_data.totalPages <= 1) {
      tang_container.appendChild(tangPage.el('span', 'tang_pager_info', '共 ' + tang_data.total + ' 条'));
      return;
    }

    var tang_prev = tangPage.el('button', 'tang_pager_btn', '上一页');
    tang_prev.type = 'button';
    tang_prev.disabled = tang_data.page <= 1;
    tang_prev.onclick = function () { tang_onPage(tang_data.page - 1); };
    tang_container.appendChild(tang_prev);

    for (var i = 1; i <= tang_data.totalPages; i += 1) {
      (function (n) {
        var btn = tangPage.el('button', 'tang_pager_btn', n);
        btn.type = 'button';
        btn.setAttribute('data-active', n === tang_data.page ? 'true' : 'false');
        btn.onclick = function () { tang_onPage(n); };
        tang_container.appendChild(btn);
      })(i);
    }

    var tang_next = tangPage.el('button', 'tang_pager_btn', '下一页');
    tang_next.type = 'button';
    tang_next.disabled = tang_data.page >= tang_data.totalPages;
    tang_next.onclick = function () { tang_onPage(tang_data.page + 1); };
    tang_container.appendChild(tang_next);

    tang_container.appendChild(tangPage.el('span', 'tang_pager_info',
      '共 ' + tang_data.total + ' 条 · 第 ' + tang_data.page + '/' + tang_data.totalPages + ' 页'));
  }

  function tang_showNotice(tang_msg, tang_isError) {
    var tang_el = document.getElementById('tang_admin_notice');
    if (!tang_el) {
      tang_el = tangPage.el('div', 'tang_notice');
      tang_el.id = 'tang_admin_notice';
      tang_el.style.marginTop = '14px';
      var tang_container = document.querySelector('.tang_admin_container');
      if (tang_container) tang_container.insertBefore(tang_el, tang_container.firstChild.nextSibling);
    }
    tang_el.hidden = false;
    tang_el.setAttribute('data-state', tang_isError ? 'error' : 'success');
    tang_el.textContent = tang_msg;
    clearTimeout(tang_showNotice._t);
    tang_showNotice._t = setTimeout(function () { tang_el.hidden = true; }, 3000);
  }

  window.tangAdmin = {
    guardAdmin: tang_guardAdmin,
    openModal: tang_openModal,
    closeModal: tang_closeModal,
    confirm: tang_confirm,
    renderPager: tang_renderPager,
    showNotice: tang_showNotice
  };
})();
