/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 宠物托运页：
 *   1. 热门城市 + 热门线路渲染
 *   2. Modal 打开 / 关闭（点击按钮、ESC、遮罩）
 *   3. "我要托运" 表单 + 实时报价
 *   4. "我是司机 / 站点入驻" 表单 + 多城市多选
 *   5. 表单校验 + 提交 + toast
 */
(function () {
  // ====== 基础数据 ======
  var CITIES = [
    { name: '北京', desc: '覆盖北京出发到全国的航空托运、宠物专车、门到门取宠和跨省搬家带宠需求。',
      methods: ['航空托运', '宠物专车', '上门取宠'] },
    { name: '上海', desc: '适合上海上门取宠、江浙沪城际运输、上海到北京/广州/成都等跨城托运咨询。',
      methods: ['门到门托运', '航空托运', '城际专车'] },
    { name: '广州', desc: '覆盖华南出发的航空托运、宠物专车和广州到深圳、武汉、长沙等线路。',
      methods: ['航空托运', '宠物专车', '铁路托运'] },
    { name: '深圳', desc: '适合深圳到广州、长沙、武汉、上海等线路的宠物专车、顺风车和跨省托运。',
      methods: ['宠物专车', '宠物顺风车', '门到门托运'] },
    { name: '杭州', desc: '覆盖杭州到上海、南京、北京等城际和跨省运输，适合异地买宠、搬家和假期返乡。',
      methods: ['城际专车', '航空托运', '上门取宠'] },
    { name: '成都', desc: '适合成都到重庆、西安、上海、北京等线路，关注长途途中照护、通风补水和交接反馈。',
      methods: ['宠物专车', '航空托运', '门到门托运'] },
    { name: '武汉', desc: '覆盖中部城市出发的宠物托运、铁路/专车接驳和跨省运输咨询。',
      methods: ['铁路托运', '宠物专车', '航空托运'] },
    { name: '南京', desc: '适合南京到上海、杭州、北京等线路，支持江浙沪周边城际和跨省托运咨询。',
      methods: ['城际专车', '门到门托运', '航空托运'] },
    { name: '天津', desc: '适合天津到北京、济南、石家庄、沈阳等线路，关注京津冀接驳、航空箱和上门取送。',
      methods: ['京津冀专车', '门到门托运', '航空托运'] },
    { name: '重庆', desc: '覆盖重庆到成都、贵阳、西安、武汉等线路，适合成渝短途、跨省搬家和异地接宠。',
      methods: ['城际专车', '宠物顺风车', '上门取宠'] },
    { name: '西安', desc: '适合西安到成都、郑州、兰州、北京等方向，长途运输建议提前确认检疫材料和途中照护。',
      methods: ['航空托运', '宠物专车', '门到门托运'] },
    { name: '郑州', desc: '覆盖郑州到北京、上海、西安、武汉等中部枢纽线路，可比较铁路、航空和门到门方案。',
      methods: ['铁路托运', '航空托运', '宠物专车'] },
    { name: '长沙', desc: '适合长沙到深圳、广州、武汉、南昌等线路，适配返乡、毕业搬家和异地买宠运输。',
      methods: ['宠物专车', '铁路托运', '门到门托运'] },
    { name: '苏州', desc: '覆盖苏州到上海、杭州、南京、无锡等江浙沪周边线路，适合短途专车和上门取送。',
      methods: ['城际专车', '门到门托运', '航空托运'] },
    { name: '宁波', desc: '适合宁波到杭州、上海、南京、福州等线路，关注短途接驳、航空托运和到达交接。',
      methods: ['城际专车', '航空托运', '门到门托运'] },
    { name: '青岛', desc: '覆盖青岛到济南、北京、上海、沈阳等方向，适合航空托运、专车运输和跨省搬家带宠。',
      methods: ['航空托运', '铁路托运', '宠物专车'] },
    { name: '济南', desc: '适合济南到青岛、北京、天津、郑州等线路，铁路与专车接驳需求较多。',
      methods: ['铁路托运', '宠物专车', '门到门托运'] },
    { name: '合肥', desc: '覆盖合肥到南京、上海、杭州、武汉等线路，适合华东周边城际和跨省托运咨询。',
      methods: ['城际专车', '航空托运', '门到门托运'] },
    { name: '福州', desc: '适合福州到厦门、深圳、广州、杭州等线路，关注航空托运、专车时长和途中补水。',
      methods: ['航空托运', '宠物专车', '门到门托运'] },
    { name: '厦门', desc: '覆盖厦门到福州、广州、深圳、上海等线路，适合异地买宠、返乡和短途接送。',
      methods: ['宠物专车', '航空托运', '上门取宠'] },
    { name: '沈阳', desc: '适合沈阳到北京、天津、大连、长春等线路，东北区域运输建议关注保温和交接时间。',
      methods: ['航空托运', '铁路托运', '宠物专车'] },
    { name: '大连', desc: '覆盖大连到沈阳、北京、青岛、上海等方向，适合航空托运和长途专车咨询。',
      methods: ['航空托运', '铁路托运', '宠物专车'] },
    { name: '长春', desc: '适合长春到沈阳、哈尔滨、北京等线路，冬季运输需关注保暖、通风和中途反馈。',
      methods: ['航空托运', '铁路托运', '上门取宠'] },
    { name: '哈尔滨', desc: '覆盖哈尔滨到长春、沈阳、北京等线路，长途托运建议提前确认天气、箱具和取送安排。',
      methods: ['航空托运', '铁路托运', '上门取宠'] },
    { name: '石家庄', desc: '适合石家庄到北京、天津、郑州、太原等线路，京津冀周边可优先比较专车和顺风车。',
      methods: ['宠物专车', '宠物顺风车', '铁路托运'] },
    { name: '太原', desc: '覆盖太原到北京、西安、郑州、石家庄等线路，适合跨省搬家和返乡带宠咨询。',
      methods: ['铁路托运', '宠物专车', '航空托运'] },
    { name: '南昌', desc: '适合南昌到长沙、武汉、杭州、广州等线路，短途和中途专车需求较多。',
      methods: ['宠物专车', '城际专车', '门到门托运'] },
    { name: '南宁', desc: '覆盖南宁到广州、深圳、昆明、贵阳等线路，适合华南与西南方向跨省托运。',
      methods: ['航空托运', '铁路托运', '门到门托运'] },
    { name: '昆明', desc: '适合昆明到成都、贵阳、重庆、广州等线路，长途运输需关注海拔、温差和途中照护。',
      methods: ['航空托运', '宠物专车', '铁路托运'] },
    { name: '贵阳', desc: '覆盖贵阳到重庆、成都、昆明、长沙等线路，适合西南区域专车和航空托运咨询。',
      methods: ['宠物专车', '航空托运', '门到门托运'] },
    { name: '海口', desc: '适合海口到广州、深圳、上海、北京等方向，建议提前确认进出岛运输方式和航空政策。',
      methods: ['航空托运', '门到门托运', '上门取宠'] },
    { name: '兰州', desc: '覆盖兰州到西安、成都、银川、北京等线路，适合西北方向跨省托运和返乡带宠。',
      methods: ['铁路托运', '宠物专车', '航空托运'] },
    { name: '呼和浩特', desc: '适合呼和浩特到北京、太原、银川等线路，长途专车需关注补水、通风和交接反馈。',
      methods: ['宠物专车', '铁路托运', '航空托运'] },
    { name: '银川', desc: '覆盖银川到兰州、西安、呼和浩特、北京等线路，适合西北城市间宠物托运咨询。',
      methods: ['航空托运', '宠物专车', '铁路托运'] },
    { name: '乌鲁木齐', desc: '覆盖乌鲁木齐到兰州、西安、北京、成都等方向，长途托运建议确认天气和保温措施。',
      methods: ['航空托运', '铁路托运', '门到门托运'] }
  ];

  var ROUTES = [
    { from: '北京',  to: '上海',     iconFrom: '🏙️', iconTo: '🏙️', pet: '小型犬 / 短鼻猫', date: '全年可发' },
    { from: '上海',  to: '广州',     iconFrom: '🏙️', iconTo: '🏙️', pet: '猫 / 小型犬',     date: '每日' },
    { from: '广州',  to: '深圳',     iconFrom: '🌧️', iconTo: '🌴', pet: '全品类',         date: '每日多班' },
    { from: '深圳',  to: '长沙',     iconFrom: '🌴', iconTo: '🌶️', pet: '猫 / 小型犬',     date: '每周二四六' },
    { from: '杭州',  to: '南京',     iconFrom: '🪷', iconTo: '🏛️', pet: '全品类',         date: '每日' },
    { from: '成都',  to: '重庆',     iconFrom: '🐼', iconTo: '🌉', pet: '猫 / 中型犬',     date: '每日多班' },
    { from: '武汉',  to: '北京',     iconFrom: '🌸', iconTo: '🏛️', pet: '全品类',         date: '每日' },
    { from: '天津',  to: '北京',     iconFrom: '🌊', iconTo: '🏛️', pet: '全品类',         date: '每日' },
    { from: '西安',  to: '成都',     iconFrom: '🏛️', iconTo: '🐼', pet: '猫 / 小型犬',     date: '每周一三' },
    { from: '郑州',  to: '上海',     iconFrom: '🌾', iconTo: '🏙️', pet: '全品类',         date: '每周二五六' },
    { from: '长沙',  to: '广州',     iconFrom: '🌶️', iconTo: '🌧️', pet: '猫 / 小型犬',     date: '每周二四六' },
    { from: '苏州',  to: '上海',     iconFrom: '🏯', iconTo: '🏙️', pet: '全品类',         date: '每日多班' },
    { from: '宁波',  to: '杭州',     iconFrom: '🌊', iconTo: '🪷', pet: '猫 / 小型犬',     date: '每日' },
    { from: '青岛',  to: '上海',     iconFrom: '🌊', iconTo: '🏙️', pet: '全品类',         date: '每周一三六' },
    { from: '济南',  to: '北京',     iconFrom: '🌳', iconTo: '🏛️', pet: '全品类',         date: '每日' },
    { from: '合肥',  to: '上海',     iconFrom: '🏞️', iconTo: '🏙️', pet: '猫 / 中型犬',     date: '每周二四六' },
    { from: '福州',  to: '厦门',     iconFrom: '🏯', iconTo: '🌴', pet: '全品类',         date: '每日' },
    { from: '沈阳',  to: '北京',     iconFrom: '❄️', iconTo: '🏛️', pet: '全品类',         date: '冬季保温' },
    { from: '哈尔滨', to: '长春',     iconFrom: '❄️', iconTo: '🌲', pet: '全品类',         date: '冬季保温' },
    { from: '石家庄', to: '北京',     iconFrom: '🌾', iconTo: '🏛️', pet: '全品类',         date: '每日' },
    { from: '昆明',  to: '成都',     iconFrom: '🌺', iconTo: '🐼', pet: '猫 / 小型犬',     date: '每周一三' },
    { from: '贵阳',  to: '重庆',     iconFrom: '⛰️', iconTo: '🌉', pet: '全品类',         date: '每周二四六' },
    { from: '兰州',  to: '西安',     iconFrom: '🏜️', iconTo: '🏛️', pet: '猫 / 中型犬',     date: '每周一六' },
    { from: '呼和浩特', to: '北京', iconFrom: '🐎', iconTo: '🏛️', pet: '全品类',         date: '每周一三五' },
    { from: '乌鲁木齐', to: '北京', iconFrom: '🏔️', iconTo: '🏛️', pet: '全品类',         date: '提前 7 天约' }
  ];

  // ====== DOM 渲染：城市卡片 + 线路卡片 ======
  var gridEl = document.getElementById('tang_city_grid');
  if (gridEl) {
    gridEl.innerHTML = CITIES.map(function (c) {
      var tags = c.methods.map(function (m) {
        return '<span class="transport_guide_card_tag">' + m + '</span>';
      }).join('');
      return '<div class="transport_guide_card">' +
        '<h4 class="transport_guide_card_title">' + c.name + '宠物托运</h4>' +
        '<p class="transport_guide_card_desc">' + c.desc + '</p>' +
        '<div class="transport_guide_card_tags">' + tags + '</div>' +
      '</div>';
    }).join('');
  }

  var ordersEl = document.getElementById('tang_transport_orders');
  if (ordersEl) {
    ordersEl.innerHTML = ROUTES.map(function (r, i) {
      return '<div class="order-card" data-idx="' + i + '">' +
        '<div class="order-card_top">' +
          '<div class="order-card_route">' +
            '<span class="order-card_city"><span>' + r.iconFrom + '</span>' + r.from + '</span>' +
            '<span class="order-card_arrow">→</span>' +
            '<span class="order-card_city order-card_city_dest"><span>' + r.iconTo + '</span>' + r.to + '</span>' +
          '</div>' +
          '<button class="order-card_quote" type="button" data-quote-from="' + r.from + '" data-quote-to="' + r.to + '">报价</button>' +
        '</div>' +
        '<div class="order-card_bottom">' +
          '<span class="order-card_pet">🐾 ' + r.pet + '</span>' +
          '<span class="order-card_date">' + r.date + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  // ====== Modal 打开关闭 ======
  var showModal = function (id) {
    var m = document.getElementById(id);
    if (m) { m.setAttribute('data-show', 'true'); document.body.style.overflow = 'hidden'; }
  };
  var hideModal = function (id) {
    var m = document.getElementById(id);
    if (m) { m.setAttribute('data-show', 'false'); document.body.style.overflow = ''; }
  };

  // [data-tang_modal_open] → 打开对应 modal
  document.querySelectorAll('[data-tang_modal_open]').forEach(function (btn) {
    btn.addEventListener('click', function () { showModal(btn.getAttribute('data-tang_modal_open')); });
  });
  // [data-tang_modal_close] → 关闭
  document.querySelectorAll('[data-tang_modal_close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mask = btn.closest('.tang_modal_mask');
      if (mask) hideModal(mask.id);
    });
  });
  // 点击遮罩关闭
  document.querySelectorAll('.tang_modal_mask').forEach(function (mask) {
    mask.addEventListener('click', function (e) {
      if (e.target === mask) hideModal(mask.id);
    });
  });
  // ESC 关闭
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.tang_modal_mask[data-show="true"]');
    if (open) hideModal(open.id);
  });

  // ====== "我要托运"：城市下拉填充 ======
  var fromSel = document.querySelector('#tang_transport_form select[name="tang_from"]');
  var toSel   = document.querySelector('#tang_transport_form select[name="tang_to"]');
  var cityOpts = CITIES.map(function (c) {
    return '<option value="' + c.name + '">' + c.name + '</option>';
  }).join('');
  if (fromSel) fromSel.innerHTML += cityOpts;
  if (toSel)   toSel.innerHTML += cityOpts;

  // ====== "我是司机"：多城市多选 ======
  var driverCities = document.getElementById('tang_driver_cities');
  if (driverCities) {
    driverCities.innerHTML = CITIES.map(function (c) {
      return '<label class="tang_transport_chk">' +
        '<input type="checkbox" name="tang_driver_cities" value="' + c.name + '">' +
        '<span>' + c.name + '</span>' +
      '</label>';
    }).join('');
  }

  // ====== 实时报价 ======
  // 按城市名粗略定义一个"基准距离"(0-1000) 用于演示，同一城市=0，不同城市查表
  var _distMap = {};
  CITIES.forEach(function (c, i) { _distMap[c.name] = i; });
  var _pairs = {}; // 预存一些常见线路距离
  // 用 CITIES 数组下标差做近似（只保证相对大小合理）
  CITIES.forEach(function (a, i) {
    CITIES.forEach(function (b, j) {
      _pairs[a.name + '→' + b.name] = Math.abs(i - j) * 80 + 20;
    });
  });

  // 托运方式基础单价（元/100km/kg）
  var METHOD_RATE = {
    '航空':     { rate: 48,  base: 260,  speed: 1 },
    '火车':     { rate: 18,  base: 120,  speed: 3 },
    '专车':     { rate: 36,  base: 180,  speed: 2 },
    '顺风车':   { rate: 22,  base: 80,   speed: 3 },
    '上门取宠': { rate: 44,  base: 320,  speed: 2 }
  };
  // 宠物类型系数
  var PET_FACTOR = {
    '小型犬': 1.0, '中型犬': 1.25, '大型犬': 1.55, '猫': 0.85, '其他': 1.1
  };

  var quoteEl = document.getElementById('tang_transport_quote');
  var statusEl = document.getElementById('tang_quote_status');
  var amountEl = document.getElementById('tang_quote_amount');
  var metaEl = document.getElementById('tang_quote_meta');

  var calcQuote = function () {
    if (!quoteEl) return;
    var form = document.getElementById('tang_transport_form');
    var from = form.elements.tang_from.value;
    var to   = form.elements.tang_to.value;
    var method = form.elements.tang_method.value;
    var petType = form.elements.tang_pet_type.value;
    var weight = parseFloat(form.elements.tang_weight.value);

    // 基础状态校验
    if (!from || !to) {
      statusEl.textContent = '请填写出发/目的城市';
      statusEl.className = 'tang_transport_quote_badge warn';
      amountEl.textContent = '¥ ——';
      metaEl.textContent = '—';
      return;
    }
    if (from === to) {
      statusEl.textContent = '出发与目的城市相同';
      statusEl.className = 'tang_transport_quote_badge warn';
      amountEl.textContent = '¥ ——';
      metaEl.textContent = '请选择不同的城市';
      return;
    }
    if (!weight || weight <= 0) {
      statusEl.textContent = '请填写宠物体重';
      statusEl.className = 'tang_transport_quote_badge warn';
      amountEl.textContent = '¥ ——';
      metaEl.textContent = '—';
      return;
    }

    var km = _pairs[from + '→' + to] || 300;
    // 引入一个小的随机扰动，避免每条线路报价都是整整齐齐
    var jitter = 0.95 + ((from.charCodeAt(0) + to.charCodeAt(0)) % 10) / 100; // 0.95~1.04
    var m = METHOD_RATE[method] || METHOD_RATE['专车'];
    var pf = PET_FACTOR[petType] || 1.0;
    var price = (m.base + (km / 100) * m.rate * weight * pf) * jitter;
    price = Math.round(price);

    // 时效说明（演示）
    var eta;
    if (method === '航空') eta = '1-3 天';
    else if (method === '火车') eta = '2-5 天';
    else if (method === '专车') eta = '1-4 天';
    else if (method === '顺风车') eta = '2-7 天';
    else eta = '1-5 天';

    statusEl.textContent = '✓ 实时报价已生成';
    statusEl.className = 'tang_transport_quote_badge ok';
    amountEl.textContent = '¥ ' + price;
    metaEl.textContent = '路线 ' + from + ' → ' + to + ' | 方式 ' + method + ' | 预计时效 ' + eta;
  };

  // 绑定报价相关字段变化
  var quoteForm = document.getElementById('tang_transport_form');
  if (quoteForm) {
    ['tang_from', 'tang_to', 'tang_weight'].forEach(function (n) {
      var el = quoteForm.elements[n];
      if (el) el.addEventListener('input', calcQuote);
      if (el) el.addEventListener('change', calcQuote);
    });
    ['tang_method', 'tang_pet_type'].forEach(function (n) {
      var group = quoteForm.elements[n];
      if (!group) return;
      // NodeList or RadioNodeList
      (group.length ? Array.prototype.slice.call(group) : [group]).forEach(function (r) {
        if (r) r.addEventListener('change', calcQuote);
      });
    });
  }

  // 线路卡片 "报价" → 打开 modal 并预选 from/to
  document.querySelectorAll('.order-card_quote').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var from = btn.getAttribute('data-quote-from');
      var to   = btn.getAttribute('data-quote-to');
      showModal('tang_modal_customer');
      // 下一帧设置 select 值
      setTimeout(function () {
        if (fromSel) fromSel.value = from;
        if (toSel)   toSel.value   = to;
        calcQuote();
        // 聚焦到体重输入框
        var w = quoteForm ? quoteForm.elements.tang_weight : null;
        if (w) w.focus();
      }, 40);
    });
  });

  // ====== 表单校验 + 提交 ======
  function showToast(msg) {
    var t = document.getElementById('tang_transport_toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function validatePhone(v) { return /^1[3-9]\d{9}$/.test(v.trim()); }
  function validateRequired(v) { return !!String(v).trim(); }

  // 托运表单提交
  if (quoteForm) {
    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var from = quoteForm.elements.tang_from.value;
      var to   = quoteForm.elements.tang_to.value;
      var phone = quoteForm.elements.tang_phone.value;
      var receiver = quoteForm.elements.tang_receiver.value;
      var weight = parseFloat(quoteForm.elements.tang_weight.value);
      var date = quoteForm.elements.tang_date.value;

      if (!from || !to)        return showToast('请选择出发城市和目的城市');
      if (from === to)         return showToast('出发与目的城市不能相同');
      if (!weight || weight <= 0) return showToast('请填写有效的宠物体重');
      if (!date)               return showToast('请选择期望托运日期');
      if (!validateRequired(receiver)) return showToast('请填写收货人姓名');
      if (!validatePhone(phone)) return showToast('请输入正确的 11 位手机号');

      // 模拟提交（真实项目可 POST 到后端）
      var payload = {
        tang_type: 'transport_order',
        tang_from: from, tang_to: to,
        tang_method: quoteForm.elements.tang_method.value,
        tang_pet_type: quoteForm.elements.tang_pet_type.value,
        tang_weight: weight, tang_date: date,
        tang_addr: quoteForm.elements.tang_addr.value,
        tang_receiver: receiver, tang_phone: phone,
        tang_created_at: new Date().toISOString()
      };
      console.log('[托运申请]', payload);
      // 存 localStorage 作为用户历史
      try {
        var list = JSON.parse(localStorage.getItem('tang_transport_orders') || '[]');
        list.unshift(payload);
        localStorage.setItem('tang_transport_orders', JSON.stringify(list.slice(0, 20)));
      } catch (_) {}

      hideModal('tang_modal_customer');
      showToast('✓ 托运申请已提交，我们将尽快联系您');
      quoteForm.reset();
      // 重置报价
      setTimeout(calcQuote, 50);
    });
  }

  // 司机入驻表单提交
  var driverForm = document.getElementById('tang_driver_form');
  if (driverForm) {
    driverForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = driverForm.elements.tang_driver_name.value;
      var phone = driverForm.elements.tang_driver_phone.value;
      var vehicle = driverForm.elements.tang_driver_vehicle.value;
      var exp = driverForm.elements.tang_driver_exp.value;

      var cityBoxes = driverForm.querySelectorAll('input[name="tang_driver_cities"]:checked');
      var methodBoxes = driverForm.querySelectorAll('input[name="tang_driver_method"]:checked');

      if (!validateRequired(name))  return showToast('请填写姓名或站点名称');
      if (!validatePhone(phone))    return showToast('请输入正确的 11 位手机号');
      if (cityBoxes.length === 0)   return showToast('请至少选择一个运营城市');
      if (methodBoxes.length === 0) return showToast('请至少选择一种支持的托运方式');
      if (!vehicle)                 return showToast('请选择车辆类型');
      if (!exp)                     return showToast('请选择从业年限');

      var payload = {
        tang_type: 'driver_apply',
        tang_name: name, tang_phone: phone,
        tang_cities: Array.prototype.slice.call(cityBoxes).map(function (c) { return c.value; }),
        tang_methods: Array.prototype.slice.call(methodBoxes).map(function (c) { return c.value; }),
        tang_vehicle: vehicle, tang_exp: exp,
        tang_remark: driverForm.elements.tang_driver_remark.value,
        tang_created_at: new Date().toISOString()
      };
      console.log('[司机入驻]', payload);
      try {
        var list = JSON.parse(localStorage.getItem('tang_driver_applies') || '[]');
        list.unshift(payload);
        localStorage.setItem('tang_driver_applies', JSON.stringify(list.slice(0, 20)));
      } catch (_) {}

      hideModal('tang_modal_driver');
      showToast('✓ 入驻申请已提交，平台将在 24 小时内审核');
      driverForm.reset();
    });
  }

  // ====== 滚动淡入 ======
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.method_card, .transport_guide_card, .transport_decision_card, .transport_faq_item, .order-card')
    .forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      el.style.transition = 'opacity .4s ease, transform .4s ease';
      observer.observe(el);
    });
})();
