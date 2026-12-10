/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 内页公共工具：请求封装、登录态读写、本地图片映射与 DOM 工具
 */
(function () {
  'use strict';

  var TANG_TOKEN_KEY = 'tang_token';
  var TANG_USER_KEY = 'tang_user';

  function tang_get(tang_url) {
    return fetch(tang_url).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_post(tang_url, tang_body) {
    return fetch(tang_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tang_body)
    }).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_put(tang_url, tang_body) {
    return fetch(tang_url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + tang_getToken()
      },
      body: JSON.stringify(tang_body)
    }).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_authGet(tang_url) {
    return fetch(tang_url, {
      headers: { Authorization: 'Bearer ' + tang_getToken() }
    }).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_authPost(tang_url, tang_body) {
    return fetch(tang_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + tang_getToken()
      },
      body: JSON.stringify(tang_body)
    }).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_authPut(tang_url, tang_body) {
    return fetch(tang_url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + tang_getToken()
      },
      body: JSON.stringify(tang_body)
    }).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_authDelete(tang_url) {
    return fetch(tang_url, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + tang_getToken() }
    }).then(function (tang_response) {
      return tang_response.json();
    });
  }

  function tang_getToken() {
    return localStorage.getItem(TANG_TOKEN_KEY) || '';
  }

  function tang_getUser() {
    try {
      return JSON.parse(localStorage.getItem(TANG_USER_KEY) || 'null');
    } catch (tang_error) {
      console.error('[宠物医疗平台] 本地用户信息解析失败', tang_error);
      return null;
    }
  }

  function tang_saveAuth(tang_token, tang_user) {
    localStorage.setItem(TANG_TOKEN_KEY, tang_token);
    localStorage.setItem(TANG_USER_KEY, JSON.stringify(tang_user));
  }

  function tang_clearAuth() {
    localStorage.removeItem(TANG_TOKEN_KEY);
    localStorage.removeItem(TANG_USER_KEY);
  }

  function tang_el(tang_tag, tang_className, tang_text) {
    var tang_node = document.createElement(tang_tag);
    if (tang_className) {
      tang_node.className = tang_className;
    }
    if (tang_text !== undefined && tang_text !== null) {
      tang_node.textContent = String(tang_text);
    }
    return tang_node;
  }

  function tang_showState(tang_container, tang_message, tang_isError) {
    tang_container.innerHTML = '';
    tang_container.appendChild(tang_el('div', 'tang_state' + (tang_isError ? ' tang_state_error' : ''), tang_message));
  }

  function tang_query(tang_name) {
    return new URLSearchParams(window.location.search).get(tang_name) || '';
  }

  /* 本地商品图片：按商品类型映射（图片均存放于 frontend/images/） */
  var TANG_PRODUCT_IMG = {
    clothing: './images/product-clothing.jpg',
    toy: './images/product-toy.jpg',
    snack: './images/product-snack.jpg',
    medicine: './images/product-medicine.jpg'
  };

  /* 本地宠物分类图片：按英文分类名映射 */
  var TANG_PET_IMG = {
    cat: './images/pet-cat.jpg',
    dog: './images/pet-dog.jpg',
    hamster: './images/pet-hamster.jpg',
    rabbit: './images/pet-rabbit.jpg',
    chinchilla: './images/pet-chinchilla.jpg',
    parrot: './images/pet-parrot.jpg',
    turtle: './images/pet-turtle.jpg',
    fish: './images/pet-fish.jpg'
  };

  /* 指定商品的独立图片：按商品名称精确匹配，优先级高于类型图 */
  var TANG_PRODUCT_IMG_BY_NAME = {
    '纯棉宠物卫衣': './images/pet_cotton_sweatshirt.jpg',
    '防泼水冲锋衣': './images/pet_waterproof jacket.jpg',
    '针织毛衣': './images/knit pet sweater.jpg',
    '反光雨衣': './images/reflective pet raincoat.jpg',
    '夏季凉感背心': './images/cooling pet t-shirt.jpg',
    '节日斗篷': './images/pet holiday cape.jpg',
    '牵引胸背套装': './images/pet harness and leash set.jpg',
    '保暖加绒马甲': './images/thermal pet vest.jpg',
    '防水冲锋裤': './images/waterproof pet pants.jpg',
    '耐咬磨牙绳结': './images/chew-resistant rope toy.jpg',
    '发声毛绒玩具': './images/squeaky toy.jpg',
    '自动逗猫棒': './images/automatic cat teaser wand.jpg',
    '激光逗猫笔': './images/laser cat toy.jpg',
    '漏食慢食球': './images/slow feeder ball.jpg',
    '弹力飞盘': './images/pet frisbee.jpg',
    '猫咪隧道': './images/collapsible cat tunnel.jpg',
    '智能互动球': './images/pet interactive ball.jpg',
    '鸡胸肉干': './images/pet chicken jerky treats.jpg',
    '冻干三文鱼粒': './images/freeze-dried salmon cubes for pets.jpg',
    '磨牙洁齿棒': './images/dog dental chew stick.jpg',
    '猫条混合装': './images/lickable cat treat.jpg',
    '羊奶酪粒': './images/goat milk cheese treats.jpg',
    '冻干蛋黄': './images/freeze-dried egg yolk treats.jpg',
    '低敏火鸡肉粒': './images/freeze-dried turkey cubes for pets.jpg',
    '蔬果磨牙饼干': './images/veggie and fruit biscuits for pets.jpg',
    '冻干鸡肉粒': './images/freeze-dried chicken cubes for pets.jpg',
    '体外驱虫滴剂': './images/pet_topical flea.jpg',
    '体内驱虫片': './images/pet_internal deworming tablets.jpg',
    '宠物益生菌': './images/pet probiotics.jpg',
    '关节营养软骨素': './images/pet_ joint chondroitin supplement.jpg',
    '皮肤舒缓喷剂': './images/pet skin soothing spray.jpg',
    '耳道清洁液': './images/pet ear cleaning solution.jpg',
    '眼部护理滴液': './images/pet eye care solution.jpg',
    '宠物感冒颗粒': './images/pet cold granules.jpg'
  };

  /* 多图商品的画廊：详情页可左右滑动查看（数组第一张与独立图片一致） */
  var TANG_PRODUCT_GALLERY_BY_NAME = {
    '节日斗篷': [
      './images/pet holiday cape.jpg',
      './images/pet holiday cape (2).jpg',
      './images/pet holiday cape (3).jpg'
    ]
  };

  function tang_productImage(tang_type, tang_name) {
    if (tang_name && TANG_PRODUCT_IMG_BY_NAME[tang_name]) {
      return TANG_PRODUCT_IMG_BY_NAME[tang_name];
    }
    return TANG_PRODUCT_IMG[tang_type] || TANG_PRODUCT_IMG.clothing;
  }

  function tang_productGallery(tang_type, tang_name) {
    if (tang_name && TANG_PRODUCT_GALLERY_BY_NAME[tang_name]) {
      return TANG_PRODUCT_GALLERY_BY_NAME[tang_name];
    }
    return [tang_productImage(tang_type, tang_name)];
  }

  function tang_petImage(tang_englishName) {
    var tang_key = String(tang_englishName || '').toLowerCase().trim();
    if (tang_key.indexOf('fish') > -1) {
      return TANG_PET_IMG.fish;
    }
    return TANG_PET_IMG[tang_key] || TANG_PET_IMG.cat;
  }

  function tang_media(tang_src, tang_alt, tang_className) {
    var tang_box = document.createElement('div');
    tang_box.className = tang_className;
    var tang_img = document.createElement('img');
    tang_img.src = tang_src;
    tang_img.alt = tang_alt || '';
    tang_img.loading = 'lazy';
    tang_box.appendChild(tang_img);
    return tang_box;
  }

  /* 购物车：保存在 localStorage，同一商品同一规格合并数量 */
  var TANG_CART_KEY = 'tang_cart';

  function tang_getCart() {
    try {
      var tang_list = JSON.parse(localStorage.getItem(TANG_CART_KEY) || '[]');
      return Array.isArray(tang_list) ? tang_list : [];
    } catch (tang_error) {
      console.error('[宠物医疗平台] 购物车数据解析失败', tang_error);
      return [];
    }
  }

  function tang_saveCart(tang_list) {
    localStorage.setItem(TANG_CART_KEY, JSON.stringify(tang_list));
    return tang_list;
  }

  function tang_addToCart(tang_item) {
    var tang_list = tang_getCart();
    var tang_found = null;

    tang_list.forEach(function (tang_row) {
      if (tang_row.id === tang_item.id && tang_row.spec === tang_item.spec) {
        tang_found = tang_row;
      }
    });

    if (tang_found) {
      tang_found.count += 1;
    } else {
      tang_list.push({
        id: tang_item.id,
        name: tang_item.name,
        spec: tang_item.spec,
        price: tang_item.price,
        type: tang_item.type,
        count: 1
      });
    }

    return tang_saveCart(tang_list);
  }

  function tang_cartCount() {
    return tang_getCart().reduce(function (tang_sum, tang_row) {
      return tang_sum + tang_row.count;
    }, 0);
  }

  function tang_toast(tang_message) {
    var tang_node = document.getElementById('tang_toast');
    if (!tang_node) {
      tang_node = document.createElement('div');
      tang_node.id = 'tang_toast';
      tang_node.className = 'tang_toast';
      document.body.appendChild(tang_node);
    }
    tang_node.textContent = tang_message;
    tang_node.classList.add('tang_show');
    clearTimeout(tang_node.tang_timer);
    tang_node.tang_timer = setTimeout(function () {
      tang_node.classList.remove('tang_show');
    }, 2200);
  }

  window.tangPage = {
    get: tang_get,
    post: tang_post,
    put: tang_put,
    authGet: tang_authGet,
    authPost: tang_authPost,
    authPut: tang_authPut,
    authDelete: tang_authDelete,
    getToken: tang_getToken,
    getUser: tang_getUser,
    saveAuth: tang_saveAuth,
    clearAuth: tang_clearAuth,
    el: tang_el,
    showState: tang_showState,
    query: tang_query,
    productImage: tang_productImage,
    productGallery: tang_productGallery,
    petImage: tang_petImage,
    media: tang_media,
    getCart: tang_getCart,
    saveCart: tang_saveCart,
    addToCart: tang_addToCart,
    cartCount: tang_cartCount,
    toast: tang_toast
  };

  /* 返回上一页按钮：固定左下角浮动，内联样式不依赖外部 CSS；首页不显示，无历史时回首页 */
  function tang_initBackButton() {
    var tang_path = window.location.pathname;
    var tang_file = tang_path.substring(tang_path.lastIndexOf('/') + 1);

    if (!tang_file || tang_file === 'index.html') {
      return;
    }

    var tang_btn = document.createElement('button');
    tang_btn.type = 'button';
    tang_btn.textContent = '← 返回';
    tang_btn.setAttribute('aria-label', '返回上一页');

    var tang_style = tang_btn.style;
    tang_style.position = 'fixed';
    tang_style.left = '22px';
    tang_style.bottom = '22px';
    tang_style.zIndex = '80';
    tang_style.padding = '10px 18px';
    tang_style.border = '1px solid rgba(94,234,212,0.45)';
    tang_style.borderRadius = '999px';
    tang_style.background = 'rgba(10,31,41,0.92)';
    tang_style.color = '#5eead4';
    tang_style.fontFamily = 'inherit';
    tang_style.fontSize = '13px';
    tang_style.cursor = 'pointer';
    tang_style.boxShadow = '0 8px 24px rgba(0,0,0,0.35)';
    tang_style.backdropFilter = 'blur(8px)';
    tang_style.transition = 'transform 0.25s ease, background 0.25s ease';

    tang_btn.addEventListener('mouseenter', function () {
      tang_style.transform = 'translateX(-3px)';
      tang_style.background = 'rgba(10,31,41,1)';
    });
    tang_btn.addEventListener('mouseleave', function () {
      tang_style.transform = 'translateX(0)';
      tang_style.background = 'rgba(10,31,41,0.92)';
    });
    tang_btn.addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = './index.html';
      }
    });

    document.body.appendChild(tang_btn);
  }

  tang_initBackButton();
})();
