/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 宠物分类页：拉取分类列表并渲染
 */
(function () {
  'use strict';

  var tang_grid = document.getElementById('tang_category_grid');
  if (!tang_grid) {
    return;
  }

  tangPage.showState(tang_grid, '分类加载中...');

  tangPage.get('/api/tang_pet/categories')
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 分类获取失败', tang_result);
        tangPage.showState(tang_grid, tang_result.msg || '分类获取失败', true);
        return;
      }

      console.log('[宠物医疗平台] 宠物分类', tang_result);
      var tang_list = tang_result.data.categories || [];
      if (!tang_list.length) {
        tangPage.showState(tang_grid, '暂无宠物分类数据');
        return;
      }

      tang_grid.innerHTML = '';
      tang_list.forEach(function (tang_item) {
        var tang_card = tangPage.el('article', 'tang_card');

        tang_card.appendChild(tangPage.media(
          tangPage.petImage(tang_item.tang_english_name),
          tang_item.tang_name + '分类图片',
          'tang_card_media'
        ));

        var tang_top = tangPage.el('div', 'tang_card_top');
        tang_top.appendChild(tangPage.el('h3', 'tang_card_name', tang_item.tang_name));
        tang_top.appendChild(tangPage.el('span', 'tang_card_extra', tang_item.tang_english_name));
        tang_card.appendChild(tang_top);

        tang_card.appendChild(tangPage.el('p', 'tang_card_desc', tang_item.tang_description));

        var tang_meta = tangPage.el('div', 'tang_card_meta');
        tang_meta.appendChild(tangPage.el('span', 'tang_tag', '在册 ' + tang_item.tang_pet_count + ' 只'));
        tang_meta.appendChild(tangPage.el('span', 'tang_tag', tang_item.tang_feature));
        tang_card.appendChild(tang_meta);

        tang_grid.appendChild(tang_card);
      });
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 分类接口请求异常', tang_error);
      tangPage.showState(tang_grid, '无法获取分类数据，请确认后端服务已启动', true);
    });
})();
