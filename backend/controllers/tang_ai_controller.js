/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-05 | 大模型：Kimi-K3.1-Pro
 * AI 宠物健康问答控制器：后端代理调用硅基流动大模型，密钥仅保存在服务端 .env，不暴露到前端
 */
require('dotenv').config();

const TANG_AI_API_URL = 'https://api.siliconflow.cn/v1/chat/completions';
const TANG_AI_MODEL = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

/* 系统提示词：限定为宠物健康顾问，直接作答并提示严重情况及时就医 */
const TANG_AI_SYSTEM_PROMPT =
  '你是宠物医疗平台的 AI 宠物健康顾问。直接回答用户的宠物健康问题，给出具体建议，' +
  '禁止输出欢迎语、自我介绍或反问，回答不超过 200 字。' +
  '覆盖猫、狗及兔、仓鼠、龙猫、鹦鹉、龟、鱼等常见宠物的健康、饲养、护理、疫苗、驱虫、营养话题。' +
  '遇严重或急症情况，提醒用户尽快带宠物到线下医院就诊。';

async function tang_chat(tang_req, tang_res) {
  const tang_question = String((tang_req.body && tang_req.body.question) || '').trim();
  const tang_history = Array.isArray(tang_req.body && tang_req.body.history) ? tang_req.body.history : [];

  if (!tang_question) {
    return tang_res.json({ code: 400, msg: '请输入你想咨询的宠物健康问题', data: {} });
  }
  if (tang_question.length > 500) {
    return tang_res.json({ code: 400, msg: '问题过长，请控制在 500 字以内', data: {} });
  }

  const tang_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!tang_apiKey) {
    return tang_res.json({ code: 500, msg: '服务端未配置大模型密钥，请联系管理员', data: {} });
  }

  /* 组装消息：系统提示 + 最近对话历史（最多 6 条）+ 本次提问 */
  const tang_messages = [{ role: 'system', content: TANG_AI_SYSTEM_PROMPT }];
  tang_history.slice(-6).forEach(function (tang_item) {
    if (tang_item && (tang_item.role === 'user' || tang_item.role === 'assistant') && tang_item.content) {
      tang_messages.push({ role: tang_item.role, content: String(tang_item.content).slice(0, 800) });
    }
  });
  tang_messages.push({ role: 'user', content: tang_question });

  /* 30 秒超时保护，避免大模型长时间无响应拖垮请求 */
  const tang_controller = new AbortController();
  const tang_timer = setTimeout(function () { tang_controller.abort(); }, 30000);

  try {
    const tang_response = await fetch(TANG_AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + tang_apiKey
      },
      body: JSON.stringify({
        model: TANG_AI_MODEL,
        messages: tang_messages,
        temperature: 0.3,
        max_tokens: 600,
        stream: false
      }),
      signal: tang_controller.signal
    });

    clearTimeout(tang_timer);

    if (!tang_response.ok) {
      const tang_errText = await tang_response.text();
      console.error('[宠物医疗平台] 大模型接口返回错误：', tang_response.status, tang_errText);
      return tang_res.json({ code: 502, msg: 'AI 服务暂时不可用（' + tang_response.status + '），请稍后重试', data: {} });
    }

    const tang_result = await tang_response.json();
    const tang_answer =
      tang_result && tang_result.choices && tang_result.choices[0] &&
      tang_result.choices[0].message && tang_result.choices[0].message.content
        ? String(tang_result.choices[0].message.content).trim()
        : '';

    if (!tang_answer) {
      return tang_res.json({ code: 502, msg: 'AI 未返回有效回答，请换个问法再试一次', data: {} });
    }

    tang_res.json({
      code: 0,
      msg: 'AI 回答成功',
      data: { answer: tang_answer, model: TANG_AI_MODEL }
    });
  } catch (tang_error) {
    clearTimeout(tang_timer);
    if (tang_error.name === 'AbortError') {
      console.error('[宠物医疗平台] 大模型请求超时');
      return tang_res.json({ code: 504, msg: 'AI 响应超时，请稍后重试', data: {} });
    }
    console.error('[宠物医疗平台] 大模型调用异常：', tang_error);
    tang_res.json({ code: 500, msg: 'AI 问答服务异常，请稍后重试', data: {} });
  }
}

module.exports = { tang_chat };
