/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-05 | 大模型：Kimi-K3.1-Pro
 * AI 宠物健康问答：聊天界面、对话历史维护、快捷问题与加载态，调用后端大模型代理接口
 */
(function () {
  'use strict';

  var tang_messages = document.getElementById('tang_chat_messages');
  var tang_form = document.getElementById('tang_chat_form');
  var tang_input = document.getElementById('tang_chat_text');
  var tang_sendBtn = document.getElementById('tang_chat_send');
  var tang_quick = document.getElementById('tang_chat_quick');

  /* 对话历史：随请求发送给后端，让大模型理解上下文（最多保留最近 12 条） */
  var tang_history = [];
  var tang_sending = false;

  var TANG_QUICK_QUESTIONS = [
    '猫咪多久打一次疫苗？',
    '狗狗体内外驱虫多久一次？',
    '猫咪软便拉肚子怎么办？',
    '狗狗能吃哪些水果和蔬菜？',
    '猫咪老是掉毛正常吗？',
    '鹦鹉怎么补充维生素？'
  ];

  function tang_scrollBottom() {
    tang_messages.scrollTop = tang_messages.scrollHeight;
  }

  /* 渲染一条消息气泡，role 为 user 或 ai */
  function tang_addBubble(tang_role, tang_text) {
    var tang_row = tangPage.el('div', 'tang_chat_msg tang_chat_msg_' + tang_role);
    var tang_bubble = tangPage.el('div', 'tang_chat_bubble');

    if (tang_role === 'ai') {
      var tang_avatar = tangPage.el('span', 'tang_chat_avatar', 'AI');
      tang_row.appendChild(tang_avatar);
    }

    /* 按换行拆分为多段，保留大模型回答的分行结构 */
    String(tang_text).split('\n').forEach(function (tang_line) {
      if (tang_line.trim()) {
        tang_bubble.appendChild(tangPage.el('p', 'tang_chat_line', tang_line));
      }
    });

    tang_row.appendChild(tang_bubble);
    tang_messages.appendChild(tang_row);
    tang_scrollBottom();
    return tang_row;
  }

  /* 加载态气泡：三点呼吸动画 */
  function tang_addLoading() {
    var tang_row = tangPage.el('div', 'tang_chat_msg tang_chat_msg_ai');
    tang_row.id = 'tang_chat_loading';
    tang_row.appendChild(tangPage.el('span', 'tang_chat_avatar', 'AI'));
    var tang_bubble = tangPage.el('div', 'tang_chat_bubble tang_chat_loading');
    for (var tang_i = 0; tang_i < 3; tang_i += 1) {
      tang_bubble.appendChild(tangPage.el('span', 'tang_chat_dot'));
    }
    tang_row.appendChild(tang_bubble);
    tang_messages.appendChild(tang_row);
    tang_scrollBottom();
  }

  function tang_removeLoading() {
    var tang_node = document.getElementById('tang_chat_loading');
    if (tang_node) {
      tang_node.remove();
    }
  }

  function tang_setSending(tang_flag) {
    tang_sending = tang_flag;
    tang_sendBtn.disabled = tang_flag;
    tang_sendBtn.textContent = tang_flag ? '思考中…' : '发送';
  }

  function tang_send(tang_question) {
    var tang_text = String(tang_question || '').trim();
    if (!tang_text || tang_sending) {
      return;
    }

    tang_addBubble('user', tang_text);
    tang_history.push({ role: 'user', content: tang_text });
    tang_setSending(true);
    tang_addLoading();

    tangPage.post('/api/tang_ai/chat', {
      question: tang_text,
      history: tang_history.slice(-12, -1)
    }).then(function (tang_result) {
      tang_removeLoading();
      tang_setSending(false);

      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] AI 问答失败', tang_result);
        tang_addBubble('ai', tang_result.msg || 'AI 暂时无法回答，请稍后再试。');
        return;
      }

      console.log('[宠物医疗平台] AI 回答', tang_result);
      var tang_answer = tang_result.data.answer;
      tang_addBubble('ai', tang_answer);
      tang_history.push({ role: 'assistant', content: tang_answer });
    }).catch(function (tang_error) {
      tang_removeLoading();
      tang_setSending(false);
      console.error('[宠物医疗平台] AI 问答请求异常', tang_error);
      tang_addBubble('ai', '网络异常，无法连接 AI 服务，请确认后端已启动后重试。');
    });
  }

  /* 快捷问题标签 */
  TANG_QUICK_QUESTIONS.forEach(function (tang_q) {
    var tang_tag = tangPage.el('button', 'tang_chat_tag', tang_q);
    tang_tag.type = 'button';
    tang_tag.addEventListener('click', function () {
      tang_send(tang_q);
    });
    tang_quick.appendChild(tang_tag);
  });

  tang_form.addEventListener('submit', function (tang_event) {
    tang_event.preventDefault();
    var tang_text = tang_input.value;
    tang_input.value = '';
    tang_send(tang_text);
    tang_input.focus();
  });

  /* 初始欢迎语 */
  tang_addBubble('ai', '你好，我是平台的 AI 宠物健康顾问。可以问我猫、狗及兔、仓鼠、鹦鹉等常见宠物的健康、饲养、疫苗、驱虫、营养问题。\n我可以给出日常护理建议，但不能替代兽医——严重或急症情况请尽快带宠物就医。\n你可以直接输入问题，或点击下方快捷问题开始。');
})();
