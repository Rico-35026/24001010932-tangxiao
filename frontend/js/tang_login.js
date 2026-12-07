/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash
 * 登录页：调用登录接口并保存令牌；支持 admin=1 管理员模式与 redirect 登录后回跳
 */
(function () {
  'use strict';

  var tang_form = document.getElementById('tang_login_form');
  var tang_notice = document.getElementById('tang_login_notice');
  var tang_submitBtn = document.getElementById('tang_login_submit');
  var tang_adminBtn = document.getElementById('tang_login_admin');
  var tang_isAdmin = false;

  /* URL 带 admin=1 时进入管理员登录模式（由后台"无权访问"页引导而来） */
  var tang_adminEntry = tangPage.query('admin') === '1';
  var tang_redirectTarget = tangPage.query('redirect');

  function tang_showNotice(tang_state, tang_message) {
    tang_notice.hidden = false;
    tang_notice.setAttribute('data-state', tang_state);
    tang_notice.textContent = tang_message;
  }

  function tang_doLogin() {
    var tang_account = document.getElementById('tang_login_account').value.trim();
    var tang_passwordValue = document.getElementById('tang_login_password').value;

    if (!tang_account || !tang_passwordValue) {
      tang_showNotice('error', '请输入账号和密码');
      return;
    }

    tang_submitBtn.disabled = true;
    if (tang_adminBtn) tang_adminBtn.disabled = true;
    tang_submitBtn.textContent = '登录中...';

    tangPage.post('/api/tang_user/login', { account: tang_account, password: tang_passwordValue })
      .then(function (tang_result) {
        if (tang_result.code === 0) {
          if (tang_isAdmin && tang_result.data.user.tang_role !== 'admin') {
            tang_showNotice('error', '该账号不是管理员，无法进入后台');
            return;
          }
          console.log('[宠物医疗平台] 登录成功', tang_result);
          tangPage.saveAuth(tang_result.data.token, tang_result.data.user);
          tang_showNotice('success', tang_result.msg + '，正在跳转...');
          var tang_redirect;
          if (tang_isAdmin) {
            tang_redirect = tang_redirectTarget ? './' + tang_redirectTarget : './admin.html';
          } else {
            tang_redirect = tang_redirectTarget || './profile.html';
          }
          window.setTimeout(function () {
            window.location.href = tang_redirect;
          }, 800);
          return;
        }

        console.error('[宠物医疗平台] 登录失败', tang_result);
        tang_showNotice('error', tang_result.msg || '登录失败');
      })
      .catch(function (tang_error) {
        console.error('[宠物医疗平台] 登录请求异常', tang_error);
        tang_showNotice('error', '无法连接后端服务，请确认服务已在 9932 端口启动');
      })
      .then(function () {
        tang_submitBtn.disabled = false;
        tang_submitBtn.textContent = '登 录';
        if (tang_adminBtn) tang_adminBtn.disabled = false;
      });
  }

  var tang_current = tangPage.getUser();
  if (tangPage.getToken() && tang_current) {
    if (tang_adminEntry && tang_current.tang_role !== 'admin') {
      tang_showNotice('info', '当前已登录「' + tang_current.tang_nickname + '」（普通用户），无权访问后台，请改用管理员账号登录');
    } else {
      tang_showNotice('success', '当前已登录：' + tang_current.tang_nickname + '，可直接进入个人中心');
    }
  }

  tang_form.addEventListener('submit', function (tang_event) {
    tang_event.preventDefault();
    tang_isAdmin = tang_adminEntry;
    tang_doLogin();
  });

  if (tang_adminBtn) {
    tang_adminBtn.addEventListener('click', function () {
      tang_isAdmin = true;
      tang_doLogin();
    });
  }

  if (tang_adminEntry && tang_notice.hidden) {
    tang_showNotice('info', '后台管理需要管理员权限，请输入管理员账号与密码登录');
  }
})();
