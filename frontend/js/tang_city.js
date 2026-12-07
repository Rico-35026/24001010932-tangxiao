/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 宠物托运热门城市：拉取城市列表并渲染
 */
(function () {
  'use strict';

  var tang_grid = document.getElementById('tang_city_grid');
  if (!tang_grid) {
    return;
  }

  tangPage.showState(tang_grid, '热门城市加载中...');

  tangPage.get('/api/tang_city/list')
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 热门城市获取失败', tang_result);
        tangPage.showState(tang_grid, tang_result.msg || '热门城市加载失败', true);
        return;
      }

      console.log('[宠物医疗平台] 热门城市', tang_result);
      var tang_list = tang_result.data.cities || [];
      if (!tang_list.length) {
        tangPage.showState(tang_grid, '暂无热门城市数据');
        return;
      }

      tang_grid.innerHTML = '';
      tang_list.forEach(function (tang_item) {
        var tang_card = tangPage.el('article', 'tang_card');
        tang_card.appendChild(tangPage.el('h3', 'tang_card_name', tang_item.tang_title));
        tang_card.appendChild(tangPage.el('p', 'tang_card_desc', tang_item.tang_description));

        var tang_meta = tangPage.el('div', 'tang_card_meta');
        (tang_item.tang_tags || []).forEach(function (tang_tagText) {
          tang_meta.appendChild(tangPage.el('span', 'tang_tag', tang_tagText));
        });
        tang_card.appendChild(tang_meta);

        tang_grid.appendChild(tang_card);
      });
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 热门城市接口请求异常', tang_error);
      tangPage.showState(tang_grid, '无法获取热门城市，请确认后端服务已启动', true);
    });
})();
