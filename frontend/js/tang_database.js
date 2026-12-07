/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接页逻辑：提交账号密码，调用 /api/tang_database/connect 并展示成功或错误提示
 */
(function () {
  'use strict';

  var tang_form = document.getElementById('tang_db_form');
  var tang_userInput = document.getElementById('tang_db_user');
  var tang_passwordInput = document.getElementById('tang_db_password');
  var tang_submitBtn = document.getElementById('tang_db_submit');
  var tang_resultBox = document.getElementById('tang_db_result');
  var tang_resultIcon = document.getElementById('tang_db_result_icon');
  var tang_resultTitle = document.getElementById('tang_db_result_title');
  var tang_resultMsg = document.getElementById('tang_db_result_msg');
  var tang_detail = document.getElementById('tang_db_detail');

  function tang_renderResult(tang_state, tang_title, tang_message, tang_items) {
    tang_resultBox.hidden = false;
    tang_resultBox.setAttribute('data-state', tang_state);
    tang_resultIcon.textContent = tang_state === 'success' ? '✓' : '!';
    tang_resultTitle.textContent = tang_title;
    tang_resultMsg.textContent = tang_message;

    tang_detail.innerHTML = '';
    (tang_items || []).forEach(function (tang_item) {
      var tang_itemWrap = document.createElement('div');
      tang_itemWrap.className = 'tang_db_detail_item';

      var tang_dt = document.createElement('dt');
      tang_dt.textContent = tang_item.label;

      var tang_dd = document.createElement('dd');
      tang_dd.textContent = tang_item.value === undefined || tang_item.value === null
        ? '-'
        : String(tang_item.value);

      tang_itemWrap.appendChild(tang_dt);
      tang_itemWrap.appendChild(tang_dd);
      tang_detail.appendChild(tang_itemWrap);
    });
  }

  function tang_setLoading(tang_loading) {
    tang_submitBtn.disabled = tang_loading;
    tang_submitBtn.textContent = tang_loading ? '正在连接...' : '连接数据库';
  }

  function tang_buildSuccessItems(tang_data) {
    return [
      { label: '用户名', value: tang_data.user },
      { label: '主机', value: tang_data.host + ':' + tang_data.port },
      { label: 'MySQL 版本', value: tang_data.version },
      { label: '目标数据库', value: tang_data.database },
      { label: '库状态', value: tang_data.databaseExists ? '已创建' : '未创建' },
      { label: '数据表数量', value: tang_data.tableCount }
    ];
  }

  function tang_handleSubmit(tang_event) {
    tang_event.preventDefault();

    var tang_user = tang_userInput.value.trim();
    var tang_password = tang_passwordInput.value;

    if (!tang_user) {
      tang_renderResult('error', '连接失败', '请输入用户名', []);
      console.error('[宠物医疗平台] 数据库连接失败：用户名为空');
      tang_userInput.focus();
      return;
    }

    if (!tang_password) {
      tang_renderResult('error', '连接失败', '请输入密码', []);
      console.error('[宠物医疗平台] 数据库连接失败：密码为空');
      tang_passwordInput.focus();
      return;
    }

    tang_setLoading(true);

    fetch('/api/tang_database/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: tang_user, password: tang_password })
    })
      .then(function (tang_response) {
        return tang_response.json();
      })
      .then(function (tang_result) {
        if (tang_result.code === 0) {
          console.log('[宠物医疗平台] 数据库连接成功', tang_result);
          tang_renderResult('success', '连接成功', tang_result.msg, tang_buildSuccessItems(tang_result.data || {}));
          return;
        }

        console.error('[宠物医疗平台] 数据库连接失败', tang_result);
        tang_renderResult('error', '连接失败', tang_result.msg || '未知错误', []);
      })
      .catch(function (tang_error) {
        console.error('[宠物医疗平台] 请求数据库接口异常', tang_error);
        tang_renderResult('error', '请求失败', '无法连接后端服务，请确认服务已在 9932 端口启动', []);
      })
      .then(function () {
        tang_setLoading(false);
      });
  }

  tang_form.addEventListener('submit', tang_handleSubmit);
  console.log('[宠物医疗平台] 数据库连接页加载完成');
})();
