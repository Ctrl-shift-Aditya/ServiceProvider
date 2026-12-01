(function (App) {
  'use strict';

  var selectedRange = '30d'; // '7d' | '30d' | '90d' | 'year'

  function buildInsightsSnapshot(state, range) {
    var scale = range === '7d' ? 1 : (range === '30d' ? 3.2 : (range === '90d' ? 8.8 : 26));
    var labels = range === '7d'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : (range === '30d'
        ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4']
        : (range === '90d' ? ['Month 1', 'Month 2', 'Month 3'] : ['Q1', 'Q2', 'Q3', 'Q4']));

    var actualRev = state.transactions.reduce(function (s, t) { return s + Number(t.net || 0); }, 0);
    var completedCount = state.sessions.filter(function (s) { return s.status === 'completed'; }).length;

    var trendPoints = labels.map(function (lbl, idx) {
      var factor = 0.74 + ((idx * 19) % 45) / 100;
      return {
        label: lbl,
        revenue: Math.round((actualRev / labels.length) * factor * (scale / 3)),
        enrolments: Math.max(2, Math.round((completedCount / labels.length) * factor * (scale / 2.2)))
      };
    });

    var catTotals = {};
    state.config.categories.forEach(function (c) { catTotals[c] = 0; });
    state.courses.forEach(function (c) {
      catTotals[c.category] = (catTotals[c.category] || 0) + Math.round(c.price * Math.max(2, c.seatsFilled * 0.25) * (scale / 3));
    });
    var slices = Object.keys(catTotals).map(function (k) {
      return { label: k, value: Math.max(2500, catTotals[k]) };
    });

    var demandBars = [
      { label: '9-11 AM', value: Math.round(14 * scale), peak: false },
      { label: '11-1 PM', value: Math.round(22 * scale), peak: false },
      { label: '2-4 PM', value: Math.round(16 * scale), peak: false },
      { label: '4-6 PM', value: Math.round(34 * scale), peak: true },
      { label: '6-8 PM', value: Math.round(42 * scale), peak: true },
      { label: '8-10 PM', value: Math.round(28 * scale), peak: false }
    ];

    var totalRev = trendPoints.reduce(function (s, p) { return s + p.revenue; }, 0);
    var totalEnrols = trendPoints.reduce(function (s, p) { return s + p.enrolments; }, 0);
    var trialsBooked = Math.round(totalEnrols * 1.35);
    var enrolled = Math.round(totalEnrols * 1.04);
    var completedCourse = Math.round(totalEnrols * 0.88);

    return {
      totalRev: totalRev,
      totalEnrols: totalEnrols,
      avgTuition: Math.round(totalRev / Math.max(1, totalEnrols)),
      retentionRate: range === 'year' ? 86 : (range === '90d' ? 84 : 82),
      attendanceRate: 94,
      trialsBooked: trialsBooked,
      enrolled: enrolled,
      completedCourse: completedCourse,
      trendPoints: trendPoints,
      slices: slices,
      demandBars: demandBars
    };
  }

  function render(container) {
    var U = App.Utils;
    var state = App.Store.getState();
    var snap = buildInsightsSnapshot(state, selectedRange);

    container.innerHTML =
      '<div class="section-stack">' +
        '<div class="toolbar-row">' +
          '<div><div class="fw-700" style="font-size:16px;">Learning Outcomes &amp; Revenue Insights</div><div class="text-muted">Cohort growth, attendance patterns, and tuition velocity</div></div>' +
          '<div class="segmented">' +
            [{ k: '7d', l: '7D' }, { k: '30d', l: '30D' }, { k: '90d', l: '90D' }, { k: 'year', l: 'This Year' }].map(function (r) {
              return '<button type="button" class="segmented-btn ' + (selectedRange === r.k ? 'active' : '') + '" data-ana-range="' + r.k + '">' + r.l + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="kpi-grid">' +
          '<div class="card kpi-card"><div class="kpi-label">Tuition Revenue</div><div class="kpi-value tabular-nums">' + U.formatINR(snap.totalRev) + '</div><div class="kpi-meta"><span class="trend-up">+21.4%</span><span>in selected window</span></div></div>' +
          '<div class="card kpi-card"><div class="kpi-label">New Enrolments</div><div class="kpi-value tabular-nums">' + snap.enrolled + '</div><div class="kpi-meta"><span class="trend-up">+14%</span><span>across live &amp; test packs</span></div></div>' +
          '<div class="card kpi-card"><div class="kpi-label">Avg Fee Per Learner</div><div class="kpi-value tabular-nums">' + U.formatINR(snap.avgTuition) + '</div><div class="kpi-meta"><span>Includes add-on mentorship</span></div></div>' +
          '<div class="card kpi-card"><div class="kpi-label">Cohort Retention</div><div class="kpi-value tabular-nums">' + snap.retentionRate + '%</div><div class="kpi-meta"><span class="trend-up">' + snap.attendanceRate + '%</span><span>live attendance rate</span></div></div>' +
        '</div>' +

        '<div class="grid-1-1">' +
          '<section class="card">' +
            '<div class="card-header"><div><h2 class="card-title">Tuition Revenue vs. New Enrolments</h2><p class="card-subtitle">Bars: Net Tuition (₹) • Line: New Enrolments</p></div></div>' +
            '<div class="card-body"><div class="chart-box"><canvas id="ana-rev-canvas"></canvas><div class="chart-tooltip" id="ana-rev-tooltip" hidden></div></div></div>' +
          '</section>' +
          '<section class="card">' +
            '<div class="card-header"><div><h2 class="card-title">Revenue by Course Format</h2><p class="card-subtitle">Hover segments or legend to inspect share</p></div></div>' +
            '<div class="card-body grid-1-1" style="align-items:center;">' +
              '<div class="chart-box" style="height:260px;"><canvas id="ana-donut-canvas"></canvas><div class="chart-tooltip" id="ana-donut-tooltip" hidden></div></div>' +
              '<div id="ana-donut-legend" style="display:flex;flex-direction:column;gap:6px;"></div>' +
            '</div>' +
          '</section>' +
        '</div>' +

        '<div class="grid-1-1">' +
          '<section class="card">' +
            '<div class="card-header"><div><h2 class="card-title">Peak Class Attendance &amp; Study Hours</h2><p class="card-subtitle">Highlighted IST slots show highest live learner engagement</p></div></div>' +
            '<div class="card-body"><div class="chart-box"><canvas id="ana-demand-canvas"></canvas><div class="chart-tooltip" id="ana-demand-tooltip" hidden></div></div></div>' +
          '</section>' +

          '<section class="card">' +
            '<div class="card-header"><div><h2 class="card-title">Student Enrolment &amp; Completion Funnel</h2><p class="card-subtitle">Trial conversion, retention, and attendance benchmarks</p></div></div>' +
            '<div class="card-body" style="display:flex;flex-direction:column;gap:16px;">' +
              funnelRow('Trial Booked', snap.trialsBooked, 100, 'var(--cyan)') +
              funnelRow('Enrolled in Programme', snap.enrolled, Math.round((snap.enrolled / snap.trialsBooked) * 100), 'var(--accent)') +
              funnelRow('Course Completed', snap.completedCourse, Math.round((snap.completedCourse / snap.trialsBooked) * 100), 'var(--lime)') +
              '<div class="menu-divider"></div>' +
              '<div class="grid-1-1">' +
                '<div style="padding:12px;border-radius:10px;background:var(--bg-subtle);"><div class="text-muted">Cohort Retention Rate</div><div class="fw-700 tabular-nums" style="font-size:20px;">' + snap.retentionRate + '%</div></div>' +
                '<div style="padding:12px;border-radius:10px;background:var(--bg-subtle);"><div class="text-muted">Avg Live Attendance</div><div class="fw-700 tabular-nums" style="font-size:20px;">' + snap.attendanceRate + '%</div></div>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    App.Charts.drawRevenueChart(
      document.getElementById('ana-rev-canvas'),
      document.getElementById('ana-rev-tooltip'),
      snap.trendPoints,
      { dual: true }
    );
    App.Charts.drawDonutChart(
      document.getElementById('ana-donut-canvas'),
      document.getElementById('ana-donut-tooltip'),
      document.getElementById('ana-donut-legend'),
      snap.slices
    );
    App.Charts.drawDemandBarChart(
      document.getElementById('ana-demand-canvas'),
      document.getElementById('ana-demand-tooltip'),
      snap.demandBars
    );

    container.querySelectorAll('[data-ana-range]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedRange = btn.getAttribute('data-ana-range');
        render(container);
      });
    });
  }

  function funnelRow(label, count, pct, color) {
    return (
      '<div>' +
        '<div class="flex-between text-sm"><span class="fw-600">' + label + '</span><span class="tabular-nums fw-700">' + count + ' <span class="text-muted">(' + pct + '%)</span></span></div>' +
        '<div class="progress-track mt-2"><div class="progress-fill" style="width:' + pct + '%;background:' + color + ';"></div></div>' +
      '</div>'
    );
  }

  App.Views = App.Views || {};
  App.Views.insights = { render: render };
  App.Views.analytics = App.Views.insights;
})(window.App = window.App || {});
