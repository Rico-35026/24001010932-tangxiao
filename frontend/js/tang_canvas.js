/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页背景动画：粒子漂浮 + 近邻连线 + 光标光晕
 */
(function () {
  'use strict';

  var tang_canvas = document.getElementById('tang_canvas');
  if (!tang_canvas) {
    console.error('[宠物医疗平台] 未找到背景画布元素 #tang_canvas');
    return;
  }

  var tang_ctx = tang_canvas.getContext('2d');
  var tang_colors = [
    'rgba(94, 234, 212, ',
    'rgba(125, 211, 252, ',
    'rgba(167, 243, 208, '
  ];
  var tang_reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var tang_width = 0;
  var tang_height = 0;
  var tang_ratio = 1;
  var tang_particles = [];
  var tang_pointer = { x: -9999, y: -9999 };
  var tang_animId = 0;

  function tang_random(tang_min, tang_max) {
    return Math.random() * (tang_max - tang_min) + tang_min;
  }

  function tang_createParticle() {
    return {
      x: tang_random(0, tang_width),
      y: tang_random(0, tang_height),
      vx: tang_random(-0.3, 0.3),
      vy: tang_random(-0.3, 0.3),
      r: tang_random(1, 2.6),
      color: tang_colors[Math.floor(Math.random() * tang_colors.length)],
      alpha: tang_random(0.3, 0.85)
    };
  }

  function tang_resize() {
    tang_ratio = Math.min(window.devicePixelRatio || 1, 2);
    tang_width = window.innerWidth;
    tang_height = window.innerHeight;

    tang_canvas.width = Math.floor(tang_width * tang_ratio);
    tang_canvas.height = Math.floor(tang_height * tang_ratio);
    tang_canvas.style.width = tang_width + 'px';
    tang_canvas.style.height = tang_height + 'px';
    tang_ctx.setTransform(tang_ratio, 0, 0, tang_ratio, 0, 0);

    var tang_total = Math.min(110, Math.max(36, Math.round((tang_width * tang_height) / 16000)));
    tang_particles = [];
    for (var tang_i = 0; tang_i < tang_total; tang_i += 1) {
      tang_particles.push(tang_createParticle());
    }
  }

  function tang_drawParticles() {
    for (var tang_i = 0; tang_i < tang_particles.length; tang_i += 1) {
      var tang_p = tang_particles[tang_i];

      if (!tang_reduceMotion) {
        tang_p.x += tang_p.vx;
        tang_p.y += tang_p.vy;
      }

      if (tang_p.x < -20 || tang_p.x > tang_width + 20) {
        tang_p.vx = -tang_p.vx;
      }
      if (tang_p.y < -20 || tang_p.y > tang_height + 20) {
        tang_p.vy = -tang_p.vy;
      }

      tang_ctx.beginPath();
      tang_ctx.arc(tang_p.x, tang_p.y, tang_p.r, 0, Math.PI * 2);
      tang_ctx.fillStyle = tang_p.color + tang_p.alpha + ')';
      tang_ctx.fill();
    }
  }

  function tang_drawLinks() {
    var tang_linkDist = 128;

    for (var tang_i = 0; tang_i < tang_particles.length; tang_i += 1) {
      var tang_a = tang_particles[tang_i];

      for (var tang_j = tang_i + 1; tang_j < tang_particles.length; tang_j += 1) {
        var tang_b = tang_particles[tang_j];
        var tang_dx = tang_a.x - tang_b.x;
        var tang_dy = tang_a.y - tang_b.y;
        var tang_dist = Math.sqrt(tang_dx * tang_dx + tang_dy * tang_dy);

        if (tang_dist < tang_linkDist) {
          tang_ctx.beginPath();
          tang_ctx.moveTo(tang_a.x, tang_a.y);
          tang_ctx.lineTo(tang_b.x, tang_b.y);
          tang_ctx.strokeStyle = 'rgba(125, 211, 252, ' +
            (0.16 * (1 - tang_dist / tang_linkDist)).toFixed(3) + ')';
          tang_ctx.lineWidth = 0.8;
          tang_ctx.stroke();
        }
      }

      if (tang_pointer.x > -9999) {
        var tang_pdx = tang_a.x - tang_pointer.x;
        var tang_pdy = tang_a.y - tang_pointer.y;
        var tang_pdist = Math.sqrt(tang_pdx * tang_pdx + tang_pdy * tang_pdy);

        if (tang_pdist < 170) {
          tang_ctx.beginPath();
          tang_ctx.moveTo(tang_a.x, tang_a.y);
          tang_ctx.lineTo(tang_pointer.x, tang_pointer.y);
          tang_ctx.strokeStyle = 'rgba(94, 234, 212, ' +
            (0.3 * (1 - tang_pdist / 170)).toFixed(3) + ')';
          tang_ctx.lineWidth = 0.9;
          tang_ctx.stroke();
        }
      }
    }
  }

  function tang_drawGlow() {
    if (tang_pointer.x <= -9999) {
      return;
    }

    var tang_glow = tang_ctx.createRadialGradient(
      tang_pointer.x, tang_pointer.y, 0,
      tang_pointer.x, tang_pointer.y, 190
    );
    tang_glow.addColorStop(0, 'rgba(94, 234, 212, 0.09)');
    tang_glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
    tang_ctx.fillStyle = tang_glow;
    tang_ctx.fillRect(tang_pointer.x - 190, tang_pointer.y - 190, 380, 380);
  }

  function tang_render() {
    tang_ctx.clearRect(0, 0, tang_width, tang_height);
    tang_drawGlow();
    tang_drawParticles();
    tang_drawLinks();

    if (!tang_reduceMotion) {
      tang_animId = window.requestAnimationFrame(tang_render);
    }
  }

  function tang_start() {
    window.cancelAnimationFrame(tang_animId);
    tang_render();
  }

  window.addEventListener('resize', function () {
    tang_resize();
    if (tang_reduceMotion) {
      tang_render();
    }
  });

  window.addEventListener('pointermove', function (tang_event) {
    tang_pointer.x = tang_event.clientX;
    tang_pointer.y = tang_event.clientY;
  });

  window.addEventListener('pointerleave', function () {
    tang_pointer.x = -9999;
    tang_pointer.y = -9999;
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.cancelAnimationFrame(tang_animId);
    } else {
      tang_start();
    }
  });

  tang_resize();
  tang_start();

  console.log('[宠物医疗平台] 页面加载完成', {
    page: window.location.pathname.split('/').pop() || 'index.html',
    title: document.title,
    particles: tang_particles.length
  });
})();
