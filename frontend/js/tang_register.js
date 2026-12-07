/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 注册页：表单校验并调用注册接口
 */
(function () {
  'use strict';

  var tang_form = document.getElementById('tang_register_form');
  var tang_notice = document.getElementById('tang_register_notice');
  var tang_submitBtn = document.getElementById('tang_register_submit');

  function tang_showNotice(tang_state, tang_message) {
    tang_notice.hidden = false;
    tang_notice.setAttribute('data-state', tang_state);
    tang_notice.textContent = tang_message;
  }

  tang_form.addEventListener('submit', function (tang_event) {
    tang_event.preventDefault();

    var tang_payload = {
      username: document.getElementById('tang_register_username').value.trim(),
      phone: document.getElementById('tang_register_phone').value.trim(),
      nickname: document.getElementById('tang_register_nickname').value.trim(),
      password: document.getElementById('tang_register_password').value
    };
    var tang_confirm = document.getElementById('tang_register_confirm').value;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(tang_payload.username)) {
      tang_showNotice('error', '用户名需为 3-20 位字母、数字或下划线');
      return;
    }
    if (!/^1\d{10}$/.test(tang_payload.phone)) {
      tang_showNotice('error', '请输入 11 位手机号码');
      return;
    }
    if (tang_payload.password.length < 6 || tang_payload.password.length > 32) {
      tang_showNotice('error', '密码长度需为 6-32 位');
      return;
    }
    if (tang_payload.password !== tang_confirm) {
      tang_showNotice('error', '两次输入的密码不一致');
      return;
    }

    tang_submitBtn.disabled = true;
    tang_submitBtn.textContent = '注册中...';

    tangPage.post('/api/tang_user/register', tang_payload)
      .then(function (tang_result) {
        if (tang_result.code === 0) {
          console.log('[宠物医疗平台] 注册成功', tang_result);
          tang_showNotice('success', tang_result.msg + '，正在跳转登录页...');
          window.setTimeout(function () {
            window.location.href = './login.html';
          }, 1000);
          return;
        }

        console.error('[宠物医疗平台] 注册失败', tang_result);
        tang_showNotice('error', tang_result.msg || '注册失败');
      })
      .catch(function (tang_error) {
        console.error('[宠物医疗平台] 注册请求异常', tang_error);
        tang_showNotice('error', '无法连接后端服务，请确认服务已在 9932 端口启动');
      })
      .then(function () {
        tang_submitBtn.disabled = false;
        tang_submitBtn.textContent = '注 册';
      });
  });
})();
