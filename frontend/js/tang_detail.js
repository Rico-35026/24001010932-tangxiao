/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 商品详情页：通过 URL 的 id 参数获取详情、规格选择、用户评价与购物车操作
 */
(function () {
  'use strict';

  var tang_box = document.getElementById('tang_detail_box');
  var tang_relatedSection = document.getElementById('tang_detail_related_section');
  var tang_related = document.getElementById('tang_detail_related');
  var tang_id = Number(tangPage.query('id') || 0);
  var tang_cartMask = null;

  function tang_renderRelated(tang_list) {
    tang_related.innerHTML = '';

    if (!tang_list.length) {
      tang_relatedSection.hidden = true;
      return;
    }

    tang_relatedSection.hidden = false;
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

      var tang_more = tangPage.el('a', 'tang_card_more', '查看详情 →');
      tang_more.href = './detail.html?id=' + tang_item.tang_id;
      tang_card.appendChild(tang_more);

      tang_related.appendChild(tang_card);
    });
  }

  /* 商品图片画廊：单图直接展示；多图支持左右箭头、指示点与触摸滑动切换 */
  function tang_renderGallery(tang_product) {
    var tang_images = tangPage.productGallery(tang_product.tang_type, tang_product.tang_name);
    var tang_alt = tang_product.tang_name + '商品图片';

    if (tang_images.length <= 1) {
      return tangPage.media(tang_images[0], tang_alt, 'tang_detail_media');
    }

    var tang_gallery = tangPage.el('div', 'tang_detail_media tang_gallery');
    var tang_track = tangPage.el('div', 'tang_gallery_track');

    tang_images.forEach(function (tang_src, tang_index) {
      var tang_slide = tangPage.el('div', 'tang_gallery_slide');
      var tang_img = document.createElement('img');
      tang_img.src = tang_src;
      tang_img.alt = tang_alt + '（第 ' + (tang_index + 1) + ' 张）';
      tang_img.draggable = false;
      tang_slide.appendChild(tang_img);
      tang_track.appendChild(tang_slide);
    });
    tang_gallery.appendChild(tang_track);

    var tang_current = 0;

    var tang_dots = tangPage.el('div', 'tang_gallery_dots');
    tang_images.forEach(function (tang_src, tang_index) {
      var tang_dot = tangPage.el('button', 'tang_gallery_dot');
      tang_dot.type = 'button';
      tang_dot.setAttribute('aria-label', '查看第 ' + (tang_index + 1) + ' 张图片');
      tang_dot.setAttribute('data-active', tang_index === 0 ? 'true' : 'false');
      tang_dot.addEventListener('click', function () {
        tang_goTo(tang_index);
      });
      tang_dots.appendChild(tang_dot);
    });

    var tang_counter = tangPage.el('span', 'tang_gallery_counter', '1 / ' + tang_images.length);

    function tang_goTo(tang_index) {
      tang_current = (tang_index + tang_images.length) % tang_images.length;
      tang_track.style.transform = 'translateX(-' + (tang_current * 100) + '%)';
      var tang_dotList = tang_dots.querySelectorAll('.tang_gallery_dot');
      for (var tang_i = 0; tang_i < tang_dotList.length; tang_i += 1) {
        tang_dotList[tang_i].setAttribute('data-active', tang_i === tang_current ? 'true' : 'false');
      }
      tang_counter.textContent = (tang_current + 1) + ' / ' + tang_images.length;
    }

    var tang_prev = tangPage.el('button', 'tang_gallery_arrow tang_gallery_prev', '‹');
    tang_prev.type = 'button';
    tang_prev.setAttribute('aria-label', '上一张图片');
    tang_prev.addEventListener('click', function () {
      tang_goTo(tang_current - 1);
    });

    var tang_next = tangPage.el('button', 'tang_gallery_arrow tang_gallery_next', '›');
    tang_next.type = 'button';
    tang_next.setAttribute('aria-label', '下一张图片');
    tang_next.addEventListener('click', function () {
      tang_goTo(tang_current + 1);
    });

    tang_gallery.appendChild(tang_prev);
    tang_gallery.appendChild(tang_next);
    tang_gallery.appendChild(tang_dots);
    tang_gallery.appendChild(tang_counter);

    /* 触摸滑动：横向滑动超过 40px 切换图片 */
    var tang_touchStartX = 0;
    tang_gallery.addEventListener('touchstart', function (tang_event) {
      tang_touchStartX = tang_event.touches[0].clientX;
    }, { passive: true });
    tang_gallery.addEventListener('touchend', function (tang_event) {
      var tang_deltaX = tang_event.changedTouches[0].clientX - tang_touchStartX;
      if (Math.abs(tang_deltaX) > 40) {
        tang_goTo(tang_deltaX < 0 ? tang_current + 1 : tang_current - 1);
      }
    }, { passive: true });

    /* 键盘左右方向键切换 */
    tang_gallery.tabIndex = 0;
    tang_gallery.addEventListener('keydown', function (tang_event) {
      if (tang_event.key === 'ArrowLeft') {
        tang_goTo(tang_current - 1);
      } else if (tang_event.key === 'ArrowRight') {
        tang_goTo(tang_current + 1);
      }
    });

    return tang_gallery;
  }

  function tang_stars(tang_rating) {
    var tang_text = '';
    for (var tang_i = 1; tang_i <= 5; tang_i += 1) {
      tang_text += tang_i <= tang_rating ? '★' : '☆';
    }
    return tang_text;
  }

  /* 用户评价：读取统计接口，展示平均分与评价列表 */
  function tang_renderReviews(tang_productId, tang_reviewBox) {
    tang_reviewBox.innerHTML = '';
    tang_reviewBox.appendChild(tangPage.el('p', 'tang_hint', '评价加载中...'));

    tangPage.get('/api/tang_product/reviews?id=' + tang_productId)
      .then(function (tang_result) {
        if (tang_result.code !== 0) {
          console.error('[宠物医疗平台] 评价获取失败', tang_result);
          tangPage.showState(tang_reviewBox, tang_result.msg || '评价加载失败', true);
          return;
        }

        console.log('[宠物医疗平台] 商品评价', tang_result);
        var tang_data = tang_result.data || {};
        var tang_reviews = tang_data.reviews || [];

        tang_reviewBox.innerHTML = '';

        var tang_head = tangPage.el('div', 'tang_review_head');
        tang_head.appendChild(tangPage.el('span', 'tang_review_score', Number(tang_data.average || 0).toFixed(1)));
        tang_head.appendChild(tangPage.el('span', 'tang_review_stars', tang_stars(Math.round(tang_data.average || 0))));
        tang_head.appendChild(tangPage.el('span', 'tang_review_count', '共 ' + (tang_data.count || 0) + ' 条评价'));
        tang_reviewBox.appendChild(tang_head);

        if (!tang_reviews.length) {
          tang_reviewBox.appendChild(tangPage.el('p', 'tang_hint', '暂无评价，期待你的第一条使用反馈。'));
          return;
        }

        /* 评价条目放入固定高度的滚动容器，默认约 3 条，更多评价可上下滑动查看 */
        var tang_list = tangPage.el('div', 'tang_review_list');

        tang_reviews.forEach(function (tang_review) {
          var tang_item = tangPage.el('div', 'tang_review_item');
          var tang_meta = tangPage.el('div', 'tang_review_meta');
          tang_meta.appendChild(tangPage.el('span', '', tang_review.tang_user_name));
          tang_meta.appendChild(tangPage.el('span', '', String(tang_review.tang_create_time || '').slice(0, 10)));
          tang_item.appendChild(tang_meta);
          tang_item.appendChild(tangPage.el('div', 'tang_review_stars', tang_stars(tang_review.tang_rating)));
          tang_item.appendChild(tangPage.el('p', 'tang_review_text', tang_review.tang_content));
          tang_list.appendChild(tang_item);
        });

        tang_reviewBox.appendChild(tang_list);

        if (tang_reviews.length > 3) {
          tang_reviewBox.appendChild(tangPage.el('p', 'tang_review_more_hint', '↕ 上下滑动可查看更多评价'));
        }
      })
      .catch(function (tang_error) {
        console.error('[宠物医疗平台] 评价请求异常', tang_error);
        tangPage.showState(tang_reviewBox, '无法获取评价，请确认后端服务已启动', true);
      });
  }

  /* 购物车弹窗（按需创建，列表实时刷新） */
  function tang_openCart() {
    if (!tang_cartMask) {
      tang_cartMask = tangPage.el('div', 'tang_modal_mask');
      tang_cartMask.id = 'tang_cart_mask';

      var tang_modal = tangPage.el('div', 'tang_modal tang_cart_modal');

      var tang_head = tangPage.el('div', 'tang_modal_head');
      tang_head.appendChild(tangPage.el('h3', '', '我的购物车'));
      var tang_close = tangPage.el('button', 'tang_modal_close', '×');
      tang_close.type = 'button';
      tang_close.addEventListener('click', function () {
        tang_cartMask.setAttribute('data-show', 'false');
      });
      tang_head.appendChild(tang_close);
      tang_modal.appendChild(tang_head);

      var tang_body = tangPage.el('div', 'tang_cart_body');
      tang_body.id = 'tang_cart_body';
      tang_modal.appendChild(tang_body);

      var tang_foot = tangPage.el('div', 'tang_cart_foot');
      var tang_total = tangPage.el('span', 'tang_cart_total');
      tang_total.id = 'tang_cart_total';
      tang_foot.appendChild(tang_total);
      var tang_pay = tangPage.el('button', 'tang_btn tang_btn_primary', '去结算');
      tang_pay.type = 'button';
      tang_pay.addEventListener('click', tang_checkout);
      tang_foot.appendChild(tang_pay);
      tang_modal.appendChild(tang_foot);

      tang_cartMask.appendChild(tang_modal);
      document.body.appendChild(tang_cartMask);
    }

    var tang_body = document.getElementById('tang_cart_body');
    var tang_cart = tangPage.getCart();
    var tang_totalPrice = 0;

    tang_body.innerHTML = '';

    if (!tang_cart.length) {
      tang_body.appendChild(tangPage.el('p', 'tang_hint', '购物车还是空的，快去挑选商品吧。'));
    }

    tang_cart.forEach(function (tang_item) {
      tang_totalPrice += tang_item.price * tang_item.count;

      var tang_row = tangPage.el('div', 'tang_cart_item');
      var tang_info = tangPage.el('div', 'tang_cart_info');
      tang_info.appendChild(tangPage.el('b', '', tang_item.name));
      tang_info.appendChild(tangPage.el('span', 'tang_cart_spec', '规格：' + tang_item.spec + ' × ' + tang_item.count));
      tang_row.appendChild(tang_info);

      var tang_ops = tangPage.el('div', 'tang_cart_ops');
      tang_ops.appendChild(tangPage.el('span', 'tang_cart_price', '¥' + (tang_item.price * tang_item.count).toFixed(2)));
      var tang_del = tangPage.el('button', 'tang_table_btn tang_table_btn_del', '移除');
      tang_del.type = 'button';
      tang_del.addEventListener('click', function () {
        var tang_rest = tangPage.getCart().filter(function (tang_one) {
          return !(tang_one.id === tang_item.id && tang_one.spec === tang_item.spec);
        });
        tangPage.saveCart(tang_rest);
        tang_updateCartEntry(tang_rest);
        tang_openCart();
      });
      tang_ops.appendChild(tang_del);
      tang_row.appendChild(tang_ops);
      tang_body.appendChild(tang_row);
    });

    document.getElementById('tang_cart_total').textContent = '合计：¥' + tang_totalPrice.toFixed(2);
    tang_cartMask.setAttribute('data-show', 'true');
  }

  /* 结算：未登录跳转登录页，已登录生成本地订单号并清空购物车 */
  function tang_checkout() {
    var tang_cart = tangPage.getCart();

    if (!tang_cart.length) {
      tangPage.toast('购物车为空，请先加入商品');
      return;
    }

    if (!tangPage.getToken()) {
      tangPage.toast('请先登录后再结算');
      setTimeout(function () {
        window.location.href = './login.html?redirect=' + encodeURIComponent('./detail.html?id=' + tang_id);
      }, 900);
      return;
    }

    var tang_orderNo = 'TX' + Date.now();
    var tang_orders = [];

    try {
      tang_orders = JSON.parse(localStorage.getItem('tang_orders') || '[]');
    } catch (tang_error) {
      tang_orders = [];
    }

    tang_orders.push({
      no: tang_orderNo,
      time: new Date().toISOString(),
      items: tang_cart
    });
    localStorage.setItem('tang_orders', JSON.stringify(tang_orders));

    tangPage.saveCart([]);
    tang_updateCartEntry([]);
    tang_cartMask.setAttribute('data-show', 'false');
    tangPage.toast('下单成功，订单号 ' + tang_orderNo);
  }

  function tang_updateCartEntry(tang_cart) {
    var tang_entry = document.getElementById('tang_cart_entry');
    if (tang_entry) {
      var tang_count = (tang_cart || tangPage.getCart()).reduce(function (tang_sum, tang_row) {
        return tang_sum + tang_row.count;
      }, 0);
      tang_entry.textContent = '购物车（' + tang_count + ' 件）';
    }
  }

  function tang_renderDetail(tang_product, tang_relatedList) {
    tang_box.innerHTML = '';

    var tang_detail = tangPage.el('div', 'tang_detail');

    var tang_main = tangPage.el('div', 'tang_detail_panel');
    tang_main.appendChild(tang_renderGallery(tang_product));
    tang_main.appendChild(tangPage.el('span', 'tang_detail_brand', tang_product.tang_brand));
    tang_main.appendChild(tangPage.el('h2', 'tang_detail_name', tang_product.tang_name));

    var tang_price = tangPage.el('p', 'tang_detail_price', '¥' + tang_product.tang_price.toFixed(2));
    tang_price.appendChild(tangPage.el('small', '', '参考售价'));
    tang_main.appendChild(tang_price);

    var tang_meta = tangPage.el('div', 'tang_detail_meta');
    [['商品编号', '#' + tang_product.tang_id],
      ['商品分类', tang_product.tang_type_label],
      ['库存', tang_product.tang_stock + ' 件']].forEach(function (tang_pair) {
      var tang_row = tangPage.el('div', 'tang_detail_row');
      tang_row.appendChild(tangPage.el('span', '', tang_pair[0]));
      var tang_value = tangPage.el('b', '', tang_pair[1]);
      tang_row.appendChild(tang_value);
      tang_meta.appendChild(tang_row);
    });
    tang_main.appendChild(tang_meta);

    /* 规格选择：按商品规格字符串拆分，默认为第一个 */
    var tang_specs = String(tang_product.tang_spec || '').split(/[\/、,，]/).map(function (tang_spec) {
      return tang_spec.trim();
    }).filter(function (tang_spec) {
      return tang_spec;
    });
    if (!tang_specs.length) {
      tang_specs = ['默认规格'];
    }

    var tang_selectedSpec = tang_specs[0];
    var tang_specBox = tangPage.el('div', 'tang_spec_box');
    tang_specBox.appendChild(tangPage.el('span', 'tang_spec_label', '选择规格'));
    var tang_specList = tangPage.el('div', 'tang_spec_list');

    tang_specs.forEach(function (tang_spec, tang_index) {
      var tang_chip = tangPage.el('button', 'tang_spec_chip', tang_spec);
      tang_chip.type = 'button';
      tang_chip.setAttribute('data-active', tang_index === 0 ? 'true' : 'false');
      tang_chip.addEventListener('click', function () {
        tang_selectedSpec = tang_spec;
        var tang_chips = tang_specList.querySelectorAll('.tang_spec_chip');
        for (var tang_i = 0; tang_i < tang_chips.length; tang_i += 1) {
          tang_chips[tang_i].setAttribute('data-active', 'false');
        }
        tang_chip.setAttribute('data-active', 'true');
      });
      tang_specList.appendChild(tang_chip);
    });

    tang_specBox.appendChild(tang_specList);
    tang_main.appendChild(tang_specBox);

    var tang_actions = tangPage.el('div', 'tang_detail_actions');

    var tang_back = tangPage.el('a', 'tang_btn tang_btn_ghost', '← 返回商品列表');
    tang_back.href = './list.html?type=' + encodeURIComponent(tang_product.tang_type);
    tang_actions.appendChild(tang_back);

    var tang_cartBtn = tangPage.el('button', 'tang_btn tang_btn_ghost', '加入购物车');
    tang_cartBtn.type = 'button';
    tang_cartBtn.addEventListener('click', function () {
      var tang_cart = tangPage.addToCart({
        id: tang_product.tang_id,
        name: tang_product.tang_name,
        spec: tang_selectedSpec,
        price: tang_product.tang_price,
        type: tang_product.tang_type
      });
      tang_updateCartEntry(tang_cart);
      tangPage.toast('已加入购物车：' + tang_product.tang_name + '（' + tang_selectedSpec + '）');
    });
    tang_actions.appendChild(tang_cartBtn);

    var tang_buyBtn = tangPage.el('button', 'tang_btn tang_btn_primary', '立即购买');
    tang_buyBtn.type = 'button';
    tang_buyBtn.addEventListener('click', function () {
      var tang_cart = tangPage.addToCart({
        id: tang_product.tang_id,
        name: tang_product.tang_name,
        spec: tang_selectedSpec,
        price: tang_product.tang_price,
        type: tang_product.tang_type
      });
      tang_updateCartEntry(tang_cart);
      tang_openCart();
    });
    tang_actions.appendChild(tang_buyBtn);

    tang_main.appendChild(tang_actions);

    var tang_entry = tangPage.el('button', 'tang_cart_entry', '');
    tang_entry.id = 'tang_cart_entry';
    tang_entry.type = 'button';
    tang_entry.addEventListener('click', tang_openCart);
    tang_main.appendChild(tang_entry);
    tang_updateCartEntry();

    tang_detail.appendChild(tang_main);

    var tang_side = tangPage.el('div', 'tang_detail_panel');
    tang_side.appendChild(tangPage.el('h3', 'tang_section_title', '商品说明'));
    tang_side.appendChild(tangPage.el('p', 'tang_detail_desc', tang_product.tang_description));
    tang_side.appendChild(tangPage.el('div', 'tang_hint',
      '商品价格为平台参考售价，实际库存与规格以到店为准；药品类商品请遵医嘱使用。'));

    tang_side.appendChild(tangPage.el('h3', 'tang_section_title', '用户评价'));
    var tang_reviewBox = tangPage.el('div', 'tang_review_box');
    tang_side.appendChild(tang_reviewBox);

    tang_detail.appendChild(tang_side);
    tang_box.appendChild(tang_detail);

    tang_renderReviews(tang_product.tang_id, tang_reviewBox);
    tang_renderRelated(tang_relatedList);
  }

  if (!tang_id) {
    tangPage.showState(tang_box, '缺少商品编号，请从商品列表进入详情页', true);
    return;
  }

  tangPage.showState(tang_box, '商品详情加载中...');

  tangPage.get('/api/tang_product/detail?id=' + tang_id)
    .then(function (tang_result) {
      if (tang_result.code !== 0) {
        console.error('[宠物医疗平台] 商品详情获取失败', tang_result);
        tangPage.showState(tang_box, tang_result.msg || '商品详情加载失败', true);
        return;
      }

      console.log('[宠物医疗平台] 商品详情', tang_result);
      var tang_product = tang_result.data.product;
      document.title = tang_product.tang_name + ' | 宠物医疗平台';
      document.getElementById('tang_detail_crumb').textContent = tang_product.tang_name;
      tang_renderDetail(tang_product, tang_result.data.related || []);
    })
    .catch(function (tang_error) {
      console.error('[宠物医疗平台] 商品详情请求异常', tang_error);
      tangPage.showState(tang_box, '无法获取商品详情，请确认后端服务已启动', true);
    });
})();
