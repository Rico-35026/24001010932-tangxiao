/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 服务列表页：寄养 / 托运 / 上门服务共用，按容器 data-type 拉取
 */
(function () {
  'use strict';

  var tang_grid = document.getElementById('tang_service_grid');
  if (!tang_grid) {
    return;
  }

  var tang_type = tang_grid.getAttribute('data-type') || '';

  tangPage.showState(tang_grid, '服务加载中...');

  tangPage.get('/api/tang_service/list?type=' + encodeURIComponent(tang_type))
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 服务列表获取失败', tang_result);
        tangPage.showState(tang_grid, tang_result.msg || '服务加载失败', true);
        return;
      }

      console.log('[宠物医疗平台] 服务列表', tang_result);
      var tang_list = tang_result.data.services || [];
      if (!tang_list.length) {
        tangPage.showState(tang_grid, '暂无服务项目');
        return;
      }

      tang_grid.innerHTML = '';
      tang_list.forEach(function (tang_item) {
        var tang_card = tangPage.el('article', 'tang_card');

        var tang_top = tangPage.el('div', 'tang_card_top');
        tang_top.appendChild(tangPage.el('h3', 'tang_card_name', tang_item.tang_name));
        tang_top.appendChild(tangPage.el('span', 'tang_card_extra', tang_item.tang_duration));
        tang_card.appendChild(tang_top);

        tang_card.appendChild(tangPage.el('p', 'tang_card_desc', tang_item.tang_description));

        var tang_price = tangPage.el('p', 'tang_price', '¥' + tang_item.tang_price.toFixed(2));
        tang_price.appendChild(tangPage.el('small', '', ' ' + tang_item.tang_price_unit));
        tang_card.appendChild(tang_price);

        var tang_meta = tangPage.el('div', 'tang_card_meta');
        (tang_item.tang_tags || []).forEach(function (tang_tagText) {
          tang_meta.appendChild(tangPage.el('span', 'tang_tag', tang_tagText));
        });
        tang_card.appendChild(tang_meta);

        tang_grid.appendChild(tang_card);
      });
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 服务接口请求异常', tang_error);
      tangPage.showState(tang_grid, '无法获取服务数据，请确认后端服务已启动', true);
    });
})();
