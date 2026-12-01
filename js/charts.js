(function (App) {
  'use strict';

  function getThemeColors() {
    var cs = getComputedStyle(document.documentElement);
    return {
      text: cs.getPropertyValue('--text-muted').trim() || '#78766A',
      textPrimary: cs.getPropertyValue('--text-primary').trim() || '#F8F8F2',
      grid: cs.getPropertyValue('--border-default').trim() || '#2C2C27',
      surface: cs.getPropertyValue('--bg-surface').trim() || '#171715',
      orange: cs.getPropertyValue('--accent').trim() || '#FD971F',
      orangeSoft: cs.getPropertyValue('--accent-soft').trim() || 'rgba(253, 151, 31, 0.22)',
      cyan: cs.getPropertyValue('--cyan').trim() || '#66D9EF',
      lime: cs.getPropertyValue('--lime').trim() || '#A6E22E',
      violet: cs.getPropertyValue('--violet').trim() || '#AE81FF',
      coral: cs.getPropertyValue('--coral').trim() || '#F92672',
      yellow: cs.getPropertyValue('--yellow').trim() || '#E6DB74'
    };
  }

  function setupCanvas(canvas) {
    var rect = canvas.parentElement.getBoundingClientRect();
    var w = Math.max(260, rect.width || 480);
    var h = Math.max(180, rect.height || 240);
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function positionTooltip(tooltipEl, x, y, html) {
    if (!tooltipEl) return;
    tooltipEl.innerHTML = html;
    tooltipEl.hidden = false;
    tooltipEl.style.left = Math.max(54, Math.min(x, tooltipEl.parentElement.clientWidth - 54)) + 'px';
    tooltipEl.style.top = Math.max(36, y) + 'px';
  }

  function drawRevenueChart(canvas, tooltipEl, points, options) {
    if (!canvas) return;
    var opts = options || {};
    var colors = getThemeColors();
    var setup = setupCanvas(canvas);
    var ctx = setup.ctx;
    var w = setup.w;
    var h = setup.h;

    var pad = { top: 24, right: opts.dual ? 82 : 24, bottom: 38, left: 68 };
    var cw = w - pad.left - pad.right;
    var ch = h - pad.top - pad.bottom;

    var maxRev = Math.max(2000, Math.max.apply(null, points.map(function (p) { return p.revenue; })) * 1.18);
    var maxEnrol = Math.max(2, Math.max.apply(null, points.map(function (p) { return p.enrolments || 0; })) * 1.25);

    ctx.clearRect(0, 0, w, h);
    ctx.font = '500 13px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;

    for (var i = 0; i <= 4; i++) {
      var y = pad.top + (ch * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();

      var val = Math.round(maxRev * (1 - i / 4));
      ctx.fillStyle = colors.text;
      ctx.textAlign = 'right';
      ctx.fillText('₹' + (val >= 1000 ? (val / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : val), pad.left - 8, y + 4);
    }

    var n = Math.max(1, points.length);
    var stepX = cw / n;
    var barW = Math.max(8, Math.min(34, stepX * 0.52));
    var hitBoxes = [];

    points.forEach(function (pt, idx) {
      var cx = pad.left + stepX * idx + stepX / 2;
      var barH = (pt.revenue / maxRev) * ch;
      var bx = cx - barW / 2;
      var by = pad.top + ch - barH;

      ctx.fillStyle = opts.dual ? colors.orangeSoft : colors.orange;
      ctx.beginPath();
      var r = Math.min(3, barW / 2, barH);
      ctx.moveTo(bx, pad.top + ch);
      ctx.lineTo(bx, by + r);
      ctx.quadraticCurveTo(bx, by, bx + r, by);
      ctx.lineTo(bx + barW - r, by);
      ctx.quadraticCurveTo(bx + barW, by, bx + barW, by + r);
      ctx.lineTo(bx + barW, pad.top + ch);
      ctx.closePath();
      ctx.fill();

      var labelEvery = n > 14 ? Math.ceil(n / 8) : 1;
      if (idx % labelEvery === 0) {
        ctx.fillStyle = colors.text;
        ctx.textAlign = 'center';
        ctx.fillText(pt.label, cx, h - 10);
      }
      hitBoxes.push({ x: cx - stepX / 2, w: stepX, cx: cx, by: by, pt: pt });
    });

    if (opts.dual) {
      ctx.strokeStyle = colors.cyan;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      points.forEach(function (pt, idx) {
        var cx = pad.left + stepX * idx + stepX / 2;
        var ey = pad.top + ch - ((pt.enrolments || 0) / maxEnrol) * ch;
        if (idx === 0) ctx.moveTo(cx, ey);
        else ctx.lineTo(cx, ey);
      });
      ctx.stroke();

      points.forEach(function (pt, idx) {
        var cx = pad.left + stepX * idx + stepX / 2;
        var ey = pad.top + ch - ((pt.enrolments || 0) / maxEnrol) * ch;
        ctx.fillStyle = colors.surface;
        ctx.strokeStyle = colors.cyan;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, ey, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = colors.text;
      ctx.textAlign = 'left';
      ctx.fillText(Math.round(maxEnrol) + ' enrols', w - pad.right + 6, pad.top + 8);
    }

    canvas.onmousemove = function (ev) {
      var r = canvas.getBoundingClientRect();
      var mx = ev.clientX - r.left;
      var match = hitBoxes.find(function (b) { return mx >= b.x && mx <= b.x + b.w; });
      if (!match) {
        if (tooltipEl) tooltipEl.hidden = true;
        return;
      }
      var html = '<strong>' + App.Utils.escapeHTML(match.pt.label) + '</strong><br>' +
        'Tuition: ' + App.Utils.formatINR(match.pt.revenue) +
        (opts.dual ? '<br>New Enrolments: ' + (match.pt.enrolments || 0) : '');
      positionTooltip(tooltipEl, match.cx, Math.max(44, match.by), html);
    };
    canvas.onmouseleave = function () {
      if (tooltipEl) tooltipEl.hidden = true;
    };
  }

  function drawDonutChart(canvas, tooltipEl, legendEl, slices) {
    if (!canvas) return;
    var colors = getThemeColors();
    var setup = setupCanvas(canvas);
    var ctx = setup.ctx;
    var w = setup.w;
    var h = setup.h;
    var palette = [colors.orange, colors.cyan, colors.lime, colors.violet, colors.coral];

    var total = slices.reduce(function (s, x) { return s + x.value; }, 0) || 1;
    var cx = w / 2;
    var cy = h / 2;
    var radius = Math.min(w, h) * 0.38;
    var innerR = radius * 0.58;

    function render(hoverIdx) {
      ctx.clearRect(0, 0, w, h);
      var angle = -Math.PI / 2;
      slices.forEach(function (sl, i) {
        var sweep = (sl.value / total) * Math.PI * 2;
        var rOut = hoverIdx === i ? radius + 5 : radius;
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, angle, angle + sweep);
        ctx.arc(cx, cy, innerR, angle + sweep, angle, true);
        ctx.closePath();
        ctx.fillStyle = palette[i % palette.length];
        ctx.fill();
        sl._start = angle;
        sl._end = angle + sweep;
        angle += sweep;
      });

      ctx.fillStyle = colors.textPrimary;
      ctx.font = '700 16px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(App.Utils.formatINR(total), cx, cy + 2);
      ctx.fillStyle = colors.text;
      ctx.font = '500 13px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('Total Tuition', cx, cy + 22);
    }

    render(-1);

    if (legendEl) {
      legendEl.innerHTML = slices.map(function (sl, i) {
        var pct = Math.round((sl.value / total) * 100);
        return (
          '<div class="flex-between text-sm" data-slice-idx="' + i + '" style="padding:4px 6px;border-radius:4px;cursor:pointer;">' +
            '<span class="flex-row"><span style="width:10px;height:10px;border-radius:2px;background:' + palette[i % palette.length] + ';display:inline-block;"></span>' +
              App.Utils.escapeHTML(sl.label) + '</span>' +
            '<span class="tabular-nums fw-600">' + App.Utils.formatINR(sl.value) + ' <span class="text-muted">(' + pct + '%)</span></span>' +
          '</div>'
        );
      }).join('');
      var items = legendEl.querySelectorAll('[data-slice-idx]');
      for (var k = 0; k < items.length; k++) {
        (function (el) {
          var idx = Number(el.getAttribute('data-slice-idx'));
          el.addEventListener('mouseenter', function () { render(idx); });
          el.addEventListener('mouseleave', function () { render(-1); });
        })(items[k]);
      }
    }

    canvas.onmousemove = function (ev) {
      var rect = canvas.getBoundingClientRect();
      var dx = (ev.clientX - rect.left) - cx;
      var dy = (ev.clientY - rect.top) - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < innerR || dist > radius + 8) {
        render(-1);
        if (tooltipEl) tooltipEl.hidden = true;
        return;
      }
      var ang = Math.atan2(dy, dx);
      if (ang < -Math.PI / 2) ang += Math.PI * 2;
      var idx = slices.findIndex(function (s) { return ang >= s._start && ang <= s._end; });
      if (idx >= 0) {
        render(idx);
        var sl = slices[idx];
        var pct = Math.round((sl.value / total) * 100);
        positionTooltip(tooltipEl, ev.clientX - rect.left, ev.clientY - rect.top,
          '<strong>' + App.Utils.escapeHTML(sl.label) + '</strong><br>' + App.Utils.formatINR(sl.value) + ' (' + pct + '%)');
      }
    };
    canvas.onmouseleave = function () {
      render(-1);
      if (tooltipEl) tooltipEl.hidden = true;
    };
  }

  function drawDemandBarChart(canvas, tooltipEl, bars) {
    if (!canvas) return;
    var colors = getThemeColors();
    var setup = setupCanvas(canvas);
    var ctx = setup.ctx;
    var w = setup.w;
    var h = setup.h;

    var pad = { top: 24, right: 20, bottom: 38, left: 48 };
    var cw = w - pad.left - pad.right;
    var ch = h - pad.top - pad.bottom;
    var maxVal = Math.max(2, Math.max.apply(null, bars.map(function (b) { return b.value; })) * 1.2);

    ctx.clearRect(0, 0, w, h);
    ctx.font = '500 13px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.strokeStyle = colors.grid;

    for (var i = 0; i <= 4; i++) {
      var y = pad.top + (ch * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = colors.text;
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxVal * (1 - i / 4)), pad.left - 8, y + 4);
    }

    var stepX = cw / Math.max(1, bars.length);
    var barW = Math.max(10, Math.min(32, stepX * 0.56));
    var boxes = [];

    bars.forEach(function (b, idx) {
      var cx = pad.left + stepX * idx + stepX / 2;
      var bh = (b.value / maxVal) * ch;
      var by = pad.top + ch - bh;
      ctx.fillStyle = b.peak ? colors.orange : colors.cyan;
      ctx.fillRect(cx - barW / 2, by, barW, bh);

      ctx.fillStyle = colors.text;
      ctx.textAlign = 'center';
      ctx.fillText(b.label, cx, h - 10);
      boxes.push({ x: cx - stepX / 2, w: stepX, cx: cx, by: by, item: b });
    });

    canvas.onmousemove = function (ev) {
      var r = canvas.getBoundingClientRect();
      var mx = ev.clientX - r.left;
      var match = boxes.find(function (b) { return mx >= b.x && mx <= b.x + b.w; });
      if (!match) {
        if (tooltipEl) tooltipEl.hidden = true;
        return;
      }
      positionTooltip(tooltipEl, match.cx, Math.max(40, match.by),
        '<strong>' + App.Utils.escapeHTML(match.item.label) + '</strong><br>' + match.item.value + ' learner hours');
    };
    canvas.onmouseleave = function () {
      if (tooltipEl) tooltipEl.hidden = true;
    };
  }

  App.Charts = {
    drawRevenueChart: drawRevenueChart,
    drawDonutChart: drawDonutChart,
    drawDemandBarChart: drawDemandBarChart
  };
})(window.App = window.App || {});
