/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：导航滚动状态、数据概览、热门推荐、常见问题折叠、返回顶部
 */
(function () {
  'use strict';

  var tang_header = document.getElementById('tang_site_header');
  var tang_backTop = document.getElementById('tang_back_top');
  var tang_faqList = document.getElementById('tang_faq_list');
  var tang_productGrid = document.getElementById('tang_product_grid');

  /* 滚动监听：吸顶背景 + 返回顶部按钮 */
  function tang_handleScroll() {
    var tang_top = window.scrollY || document.documentElement.scrollTop;
    tang_header.setAttribute('data-scrolled', tang_top > 24 ? 'true' : 'false');
    tang_backTop.setAttribute('data-show', tang_top > 480 ? 'true' : 'false');
  }

  window.addEventListener('scroll', tang_handleScroll, { passive: true });
  tang_handleScroll();

  tang_backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 常见问题：手风琴折叠，同一时间仅展开一项 */
  tang_faqList.addEventListener('click', function (tang_event) {
    var tang_button = tang_event.target.closest('.tang_faq_question');
    if (!tang_button) {
      return;
    }

    var tang_current = tang_button.parentElement;
    var tang_willOpen = tang_current.getAttribute('data-open') !== 'true';

    tang_faqList.querySelectorAll('.tang_faq_item').forEach(function (tang_item) {
      tang_item.setAttribute('data-open', 'false');
    });

    if (tang_willOpen) {
      tang_current.setAttribute('data-open', 'true');
    }
  });

  /* 数据概览 */
  function tang_getJson(tang_url) {
    return fetch(tang_url).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_setStat(tang_id, tang_value) {
    var tang_node = document.getElementById(tang_id);
    if (tang_node && typeof tang_value === 'number') {
      tang_node.textContent = String(tang_value);
    }
  }

  Promise.all([
    tang_getJson('/api/tang_pet/categories'),
    tang_getJson('/api/tang_product/list'),
    tang_getJson('/api/tang_service/list'),
    tang_getJson('/api/tang_city/list')
  ])
    .then(function (tang_results) {
      console.log('[宠物医疗平台] 首页数据概览', tang_results);
      if (tang_results[0].code === 0) {
        tang_setStat('tang_stat_category', tang_results[0].data.total);
      }
      if (tang_results[1].code === 0) {
        tang_setStat('tang_stat_product', tang_results[1].data.total);
      }
      if (tang_results[2].code === 0) {
        tang_setStat('tang_stat_service', tang_results[2].data.total);
      }
      if (tang_results[3].code === 0) {
        tang_setStat('tang_stat_city', tang_results[3].data.total);
      }
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 首页数据概览请求异常', tang_error);
    });

  /* 热门推荐 */
  tang_productGrid.innerHTML = '<div class="tang_state">商品加载中...</div>';

  tang_getJson('/api/tang_product/list?limit=8')
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 热门推荐获取失败', tang_result);
        tang_productGrid.innerHTML = '<div class="tang_state">热门推荐加载失败</div>';
        return;
      }

      console.log('[宠物医疗平台] 热门推荐', tang_result);
      var tang_list = tang_result.data.products || [];
      if (!tang_list.length) {
        tang_productGrid.innerHTML = '<div class="tang_state">暂无推荐商品</div>';
        return;
      }

      tang_productGrid.innerHTML = '';
      tang_list.forEach(function (tang_item) {
        var tang_card = document.createElement('article');
        tang_card.className = 'tang_product_card';

        tang_card.appendChild(tangPage.media(
          tangPage.productImage(tang_item.tang_type, tang_item.tang_name),
          tang_item.tang_name,
          'tang_product_media'
        ));

        var tang_brand = document.createElement('span');
        tang_brand.className = 'tang_product_brand';
        tang_brand.textContent = tang_item.tang_brand + ' · ' + tang_item.tang_spec;
        tang_card.appendChild(tang_brand);

        var tang_name = document.createElement('h3');
        tang_name.className = 'tang_product_name';
        var tang_nameLink = document.createElement('a');
        tang_nameLink.className = 'tang_card_link';
        tang_nameLink.href = './detail.html?id=' + tang_item.tang_id;
        tang_nameLink.textContent = tang_item.tang_name;
        tang_name.appendChild(tang_nameLink);
        tang_card.appendChild(tang_name);

        var tang_price = document.createElement('p');
        tang_price.className = 'tang_product_price';
        tang_price.textContent = '¥' + tang_item.tang_price.toFixed(2);
        var tang_stock = document.createElement('small');
        tang_stock.textContent = '库存 ' + tang_item.tang_stock;
        tang_price.appendChild(tang_stock);
        tang_card.appendChild(tang_price);

        var tang_more = document.createElement('a');
        tang_more.className = 'tang_card_more';
        tang_more.href = './detail.html?id=' + tang_item.tang_id;
        tang_more.textContent = '查看详情 →';
        tang_card.appendChild(tang_more);

        /* 整张卡片可点击进入详情 */
        tang_card.style.cursor = 'pointer';
        tang_card.addEventListener('click', function (tang_event) {
          if (tang_event.target.closest('a, button')) {
            return;
          }
          window.location.href = './detail.html?id=' + tang_item.tang_id;
        });

        tang_productGrid.appendChild(tang_card);
      });
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 热门推荐接口请求异常', tang_error);
      tang_productGrid.innerHTML = '<div class="tang_state">无法获取推荐商品，请确认后端服务已启动</div>';
    });
})();
