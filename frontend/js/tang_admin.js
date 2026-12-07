/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台首页：ECharts 数据仪表盘
 */
(function () {
  'use strict';

  if (!tangAdmin.guardAdmin()) return;

  var tang_user = tangPage.getUser();
  document.getElementById('tang_admin_name').textContent = tang_user ? tang_user.tang_nickname : '--';

  document.getElementById('tang_admin_logout').onclick = function () {
    fetch('/api/tang_user/logout', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + tangPage.getToken() }
    }).then(function () {
      tangPage.clearAuth();
      window.location.href = './login.html';
    }).catch(function () {
      tangPage.clearAuth();
      window.location.href = './login.html';
    });
  };

  function tang_renderStats(tang_data) {
    var tang_box = document.getElementById('tang_admin_stats');
    tang_box.innerHTML = '';

    var tang_items = [
      { label: '商品总数', value: tang_data.totalProduct },
      { label: '服务项目', value: tang_data.totalService },
      { label: '预约记录', value: tang_data.totalAppointment },
      { label: '注册用户', value: tang_data.totalUser }
    ];

    tang_items.forEach(function (item) {
      var card = tangPage.el('div', 'tang_admin_stat');
      card.appendChild(tangPage.el('div', 'tang_admin_stat_label', item.label));
      card.appendChild(tangPage.el('div', 'tang_admin_stat_num', item.value));
      tang_box.appendChild(card);
    });
  }

  function tang_initCharts(tang_data) {
    var tang_colors = ['#5eead4', '#7dd3fc', '#c084fc', '#fbbf24', '#fb7185', '#4ade80'];

    var tang_chartType = echarts.init(document.getElementById('tang_chart_type'));
    tang_chartType.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { color: 'rgba(230,246,244,0.7)' } },
      color: tang_colors,
      series: [{
        type: 'pie',
        radius: ['40%', '68%'],
        avoidLabelOverlap: false,
        label: { color: 'rgba(230,246,244,0.85)', formatter: '{b}\n{c} 件' },
        data: tang_data.productByType
      }]
    });

    var tang_chartStatus = echarts.init(document.getElementById('tang_chart_status'));
    tang_chartStatus.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { color: 'rgba(230,246,244,0.7)' } },
      color: ['#fbbf24', '#4ade80', '#fb7185'],
      series: [{
        type: 'pie',
        radius: '62%',
        label: { color: 'rgba(230,246,244,0.85)', formatter: '{b}: {c}' },
        data: tang_data.appointmentByStatus
      }]
    });

    var tang_chartDept = echarts.init(document.getElementById('tang_chart_dept'));
    var tang_depts = tang_data.appointmentByDept.map(function (d) { return d.name; });
    var tang_values = tang_data.appointmentByDept.map(function (d) { return d.value; });
    tang_chartDept.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: tang_depts,
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
        axisLabel: { color: 'rgba(230,246,244,0.7)' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
        axisLabel: { color: 'rgba(230,246,244,0.7)' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
      },
      series: [{
        type: 'bar',
        data: tang_values,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#5eead4' },
            { offset: 1, color: '#38bdf8' }
          ]),
          borderRadius: [6, 6, 0, 0]
        },
        barWidth: '46%'
      }]
    });

    window.addEventListener('resize', function () {
      tang_chartType.resize();
      tang_chartStatus.resize();
      tang_chartDept.resize();
    });
  }

  tangPage.authGet('/api/tang_admin/stats')
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        if (tang_result.code === 401 || tang_result.code === 403) {
          tangPage.clearAuth();
          window.location.href = './login.html';
        }
        console.error('[宠物医疗平台] 统计获取失败', tang_result);
        return;
      }
      console.log('[宠物医疗平台] 后台统计', tang_result);
      tang_renderStats(tang_result.data);
      tang_initCharts(tang_result.data);
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 后台统计请求异常', tang_error);
    });
})();
