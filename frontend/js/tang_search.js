/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 搜索页：关键词检索 + 分页
 */
(function () {
  'use strict';

  var TANG_PAGE_SIZE = 9;
  var tang_grid = document.getElementById('tang_search_grid');
  var tang_pager = document.getElementById('tang_search_pager');
  var tang_summary = document.getElementById('tang_search_summary');
  var tang_input = document.getElementById('tang_search_input');

  var tang_keyword = tangPage.query('keyword').trim();
  var tang_page = Number(tangPage.query('page') || 1);
  if (!tang_page || tang_page < 1) {
    tang_page = 1;
  }

  tang_input.value = tang_keyword;

  function tang_pageUrl(tang_targetPage) {
    return './search.html?keyword=' + encodeURIComponent(tang_keyword) + '&page=' + tang_targetPage;
  }

  function tang_renderProducts(tang_products) {
    tang_grid.innerHTML = '';

    if (!tang_products.length) {
      tangPage.showState(tang_grid, '没有找到匹配的商品，换个关键词试试');
      return;
    }

    tang_products.forEach(function (tang_item) {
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
      tang_meta.appendChild(tangPage.el('span', 'tang_tag', tang_item.tang_type_label));
      tang_meta.appendChild(tangPage.el('span', 'tang_tag', '库存 ' + tang_item.tang_stock));
      tang_card.appendChild(tang_meta);

      var tang_more = tangPage.el('a', 'tang_card_more', '查看详情 →');
      tang_more.href = './detail.html?id=' + tang_item.tang_id;
      tang_card.appendChild(tang_more);

      tang_grid.appendChild(tang_card);
    });
  }

  function tang_renderPager(tang_data) {
    tang_pager.innerHTML = '';

    if (tang_data.totalPages <= 1) {
      return;
    }

    var tang_prev = tangPage.el('button', 'tang_pager_btn', '上一页');
    tang_prev.type = 'button';
    tang_prev.disabled = tang_data.page <= 1;
    tang_prev.addEventListener('click', function () {
      window.location.href = tang_pageUrl(tang_data.page - 1);
    });
    tang_pager.appendChild(tang_prev);

    for (var tang_i = 1; tang_i <= tang_data.totalPages; tang_i += 1) {
      (function (tang_number) {
        var tang_btn = tangPage.el('button', 'tang_pager_btn', tang_number);
        tang_btn.type = 'button';
        tang_btn.setAttribute('data-active', tang_number === tang_data.page ? 'true' : 'false');
        tang_btn.addEventListener('click', function () {
          window.location.href = tang_pageUrl(tang_number);
        });
        tang_pager.appendChild(tang_btn);
      })(tang_i);
    }

    var tang_next = tangPage.el('button', 'tang_pager_btn', '下一页');
    tang_next.type = 'button';
    tang_next.disabled = tang_data.page >= tang_data.totalPages;
    tang_next.addEventListener('click', function () {
      window.location.href = tang_pageUrl(tang_data.page + 1);
    });
    tang_pager.appendChild(tang_next);
  }

  if (!tang_keyword) {
    tang_summary.textContent = '输入关键词后即可搜索平台全部商品';
    tangPage.showState(tang_grid, '请输入关键词开始搜索');
    return;
  }

  tang_summary.textContent = '关键词：' + tang_keyword + ' · 正在检索...';
  tangPage.showState(tang_grid, '搜索中...');

  tangPage.get('/api/tang_product/search?keyword=' + encodeURIComponent(tang_keyword) +
    '&page=' + tang_page + '&pageSize=' + TANG_PAGE_SIZE)
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 搜索失败', tang_result);
        tang_summary.textContent = '';
        tangPage.showState(tang_grid, tang_result.msg || '搜索失败', true);
        return;
      }

      console.log('[宠物医疗平台] 搜索结果', tang_result);
      tang_summary.textContent = '关键词：' + tang_keyword + ' · 共找到 ' + tang_result.data.total + ' 件商品';
      tang_renderProducts(tang_result.data.products || []);
      tang_renderPager(tang_result.data);
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 搜索请求异常', tang_error);
      tang_summary.textContent = '';
      tangPage.showState(tang_grid, '无法完成搜索，请确认后端服务已启动', true);
    });
})();
