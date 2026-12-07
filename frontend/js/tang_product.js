/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 商品列表页：服装 / 玩具 / 零食 / 药品共用，按容器 data-type、data-limit 拉取
 */
(function () {
  'use strict';

  var tang_grid = document.getElementById('tang_product_grid');
  if (!tang_grid) {
    return;
  }

  var tang_type = tang_grid.getAttribute('data-type') || '';
  var tang_limit = tang_grid.getAttribute('data-limit') || '';
  var tang_url = '/api/tang_product/list?type=' + encodeURIComponent(tang_type);
  if (tang_limit) {
    tang_url += '&limit=' + encodeURIComponent(tang_limit);
  }

  tangPage.showState(tang_grid, '商品加载中...');

  tangPage.get(tang_url)
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 商品列表获取失败', tang_result);
        tangPage.showState(tang_grid, tang_result.msg || '商品加载失败', true);
        return;
      }

      console.log('[宠物医疗平台] 商品列表', tang_result);
      var tang_list = tang_result.data.products || [];
      if (!tang_list.length) {
        tangPage.showState(tang_grid, '暂无商品');
        return;
      }

      tang_grid.innerHTML = '';
      tang_list.forEach(function (tang_item) {
        var tang_card = tangPage.el('article', 'tang_card');

        tang_card.appendChild(tangPage.media(
          tangPage.productImage(tang_item.tang_type, tang_item.tang_name),
          tang_item.tang_name,
          'tang_card_media'
        ));

        var tang_top = tangPage.el('div', 'tang_card_top');
        var tang_name = tangPage.el('h3', 'tang_card_name');
        var tang_link = tangPage.el('a', 'tang_card_link', tang_item.tang_name);
        tang_link.href = './detail.html?id=' + tang_item.tang_id;
        tang_name.appendChild(tang_link);
        tang_top.appendChild(tang_name);
        tang_top.appendChild(tangPage.el('span', 'tang_card_extra', tang_item.tang_brand));
        tang_card.appendChild(tang_top);

        tang_card.appendChild(tangPage.el('p', 'tang_card_desc', tang_item.tang_description));

        var tang_price = tangPage.el('p', 'tang_price', '¥' + tang_item.tang_price.toFixed(2));
        tang_price.appendChild(tangPage.el('small', '', ' / ' + tang_item.tang_spec));
        tang_card.appendChild(tang_price);

        var tang_meta = tangPage.el('div', 'tang_card_meta');
        tang_meta.appendChild(tangPage.el('span', 'tang_tag', '库存 ' + tang_item.tang_stock));
        tang_meta.appendChild(tangPage.el('span', 'tang_tag', tang_item.tang_spec));
        tang_card.appendChild(tang_meta);

        var tang_more = tangPage.el('a', 'tang_card_more', '查看详情 →');
        tang_more.href = './detail.html?id=' + tang_item.tang_id;
        tang_card.appendChild(tang_more);

        /* 整张卡片可点击进入详情 */
        tang_card.style.cursor = 'pointer';
        tang_card.addEventListener('click', function (tang_event) {
          if (tang_event.target.closest('a, button')) {
            return;
          }
          window.location.href = './detail.html?id=' + tang_item.tang_id;
        });

        tang_grid.appendChild(tang_card);
      });
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 商品接口请求异常', tang_error);
      tangPage.showState(tang_grid, '无法获取商品数据，请确认后端服务已启动', true);
    });
})();
