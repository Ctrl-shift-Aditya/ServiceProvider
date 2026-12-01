(function (App) {
  'use strict';

  var chartDays = 7;

  function buildTuitionSeries(state, days) {
    var points = [];
    for (var i = days - 1; i >= 0; i--) {
      var iso = App.MockData.offsetDateISO(-i);
      var dayTxns = state.transactions.filter(function (t) { return t.date === iso; });
      var rev = dayTxns.reduce(function (s, t) { return s + Number(t.net || 0); }, 0);
      if (rev === 0 && i > 0) {
        var seedVal = ((i * 1180) % 4200) + 1400;
        rev = i % 3 === 0 ? 0 : seedVal;
      }
      var d = new Date();
      d.setDate(d.getDate() - i);
      var label = days <= 7
        ? d.toLocaleDateString('en-IN', { weekday: 'short' })
        : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      points.push({ label: label, revenue: rev, enrolments: dayTxns.length || (rev > 0 ? 1 : 0) });
    }
    return points;
  }

  function render(container) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var todayInfo = S.getTodaySummary();
    var ratingInfo = S.getRatingSummary();
    var pendingTrials = state.sessions.filter(function (s) { return s.status === 'pending'; }).slice(0, 3);
    var facMap = {};
    state.faculty.forEach(function (f) { facMap[f.id] = f.name; });

    container.innerHTML =
      '<div class="section-stack">' +
        // 4 KPI Summary Cards
        '<div class="kpi-grid">' +
          '<div class="card kpi-card clickable" id="kpi-tuition-card">' +
            '<div class="kpi-top"><span class="kpi-label">Monthly Tuition Revenue</span><span class="kpi-icon">' + U.icon('wallet') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + U.formatINR(todayInfo.monthlyTuition) + '</div>' +
            '<div class="kpi-meta"><span class="trend-up">+21%</span><span>vs previous month</span></div>' +
          '</div>' +
          '<div class="card kpi-card clickable" id="kpi-students-card">' +
            '<div class="kpi-top"><span class="kpi-label">Active Students</span><span class="kpi-icon cyan">' + U.icon('graduation-cap') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + todayInfo.activeStudents + '</div>' +
            '<div class="kpi-meta"><span>Enrolled across active batches</span></div>' +
          '</div>' +
          '<div class="card kpi-card clickable" id="kpi-classes-card">' +
            '<div class="kpi-top"><span class="kpi-label">Live Classes Today</span><span class="kpi-icon lime">' + U.icon('video') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + todayInfo.liveTodayCount + '</div>' +
            '<div class="kpi-meta"><span>' + todayInfo.todayClasses.length + ' total classes on timetable</span></div>' +
          '</div>' +
          '<div class="card kpi-card clickable" id="kpi-rating-card">' +
            '<div class="kpi-top"><span class="kpi-label">Educator Rating</span><span class="kpi-icon yellow">' + U.icon('star') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + U.escapeHTML(ratingInfo.avg) + ' ★</div>' +
            '<div class="kpi-meta"><span class="trend-up">Top Mentor</span><span>' + ratingInfo.total + ' verified learner reviews</span></div>' +
          '</div>' +
        '</div>' +

        // Row 2: Today's Live Class Timeline + Pending Trial / Enrolment Requests
        '<div class="grid-2-1">' +
          '<section class="card">' +
            '<div class="card-header">' +
              '<div><h2 class="card-title">Today\'s Live Class Timeline</h2><p class="card-subtitle">' + U.formatDate(todayInfo.today) + ' (IST) — Launch a classroom or view session plan</p></div>' +
              '<a href="#timetable" class="btn btn-cyan btn-sm">Open Timetable</a>' +
            '</div>' +
            '<div class="card-body">' +
              (todayInfo.todayClasses.length
                ? '<div class="timeline-list">' +
                    todayInfo.todayClasses.map(function (ses) {
                      var canLaunch = ses.status === 'live' || ses.status === 'link_sent' || ses.status === 'upcoming';
                      return (
                        '<div class="timeline-item" data-open-session="' + U.escapeHTML(ses.id) + '">' +
                          '<div class="flex-row" style="gap:16px;min-width:0;flex:1;">' +
                            '<div class="timeline-time">' + U.formatTime12(ses.startTime) + '</div>' +
                            '<div style="min-width:0;flex:1;">' +
                              '<div class="fw-600" style="font-size:15px;">' + U.escapeHTML(ses.courseTitle) + '</div>' +
                              '<div class="text-muted" style="margin-top:4px;">' + U.escapeHTML(ses.studentName) + ' • ' + U.escapeHTML(ses.mode) + ' • ' + U.escapeHTML(facMap[ses.facultyId] || 'Faculty') + '</div>' +
                            '</div>' +
                          '</div>' +
                          '<div class="flex-row" style="flex-shrink:0;gap:10px;">' +
                            U.statusBadgeHTML(ses.status) +
                            (canLaunch
                              ? '<button type="button" class="btn btn-primary btn-xs" data-launch-class="' + U.escapeHTML(ses.id) + '">' + U.icon('play') + ' Launch Class</button>'
                              : '') +
                          '</div>' +
                        '</div>'
                      );
                    }).join('') +
                  '</div>'
                : U.renderEmptyState({ icon: 'video', title: 'No classes scheduled today', subtitle: 'Approve a trial request or schedule an extra doubt session to populate today\'s timeline.' })) +
            '</div>' +
          '</section>' +

          '<section class="card">' +
            '<div class="card-header">' +
              '<div><h2 class="card-title">Trial &amp; Enrolment Requests</h2><p class="card-subtitle">' + todayInfo.pendingCount + ' awaiting approval</p></div>' +
              '<a href="#sessions?status=pending" class="btn btn-ghost btn-sm">View all</a>' +
            '</div>' +
            '<div class="card-body" style="display:flex;flex-direction:column;gap:12px;">' +
              (pendingTrials.length
                ? pendingTrials.map(function (req) {
                    return (
                      '<div class="request-item">' +
                        '<div class="flex-between">' +
                          '<span class="badge badge-accent">' + U.escapeHTML(req.mode) + '</span>' +
                          '<span class="fw-700 tabular-nums">' + U.formatINR(req.netPayout) + ' <span class="text-muted" style="font-weight:400;">net</span></span>' +
                        '</div>' +
                        '<div>' +
                          '<div class="fw-600">' + U.escapeHTML(req.courseTitle) + '</div>' +
                          '<div class="text-muted">' + U.escapeHTML(req.studentName) + ' • ' + U.formatShortDate(req.date) + ' at ' + U.formatTime12(req.startTime) + '</div>' +
                        '</div>' +
                        '<div class="flex-row" style="justify-content:flex-end;">' +
                          '<button type="button" class="btn btn-coral btn-xs" data-decline-session="' + U.escapeHTML(req.id) + '">Decline</button>' +
                          '<button type="button" class="btn btn-lime btn-xs" data-approve-session="' + U.escapeHTML(req.id) + '">' + U.icon('check') + ' Approve</button>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join('')
                : U.renderEmptyState({ icon: 'check', title: 'All caught up!', subtitle: 'No pending trial or enrolment requests right now.' })) +
            '</div>' +
          '</section>' +
        '</div>' +

        // Row 3: Enrolment & Revenue Chart + Student Completion & Attendance
        '<div class="grid-2-1">' +
          '<section class="card">' +
            '<div class="card-header">' +
              '<div><h2 class="card-title">Enrolment &amp; Tuition Revenue</h2><p class="card-subtitle">Net academy tuition across the selected window</p></div>' +
              '<div class="segmented">' +
                '<button type="button" class="segmented-btn ' + (chartDays === 7 ? 'active' : '') + '" data-rev-days="7">7 Days</button>' +
                '<button type="button" class="segmented-btn ' + (chartDays === 30 ? 'active' : '') + '" data-rev-days="30">30 Days</button>' +
              '</div>' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="chart-box"><canvas id="dashboard-rev-canvas"></canvas><div class="chart-tooltip" id="dashboard-rev-tooltip" hidden></div></div>' +
            '</div>' +
          '</section>' +

          '<section class="card">' +
            '<div class="card-header">' +
              '<div><h2 class="card-title">Student Completion &amp; Attendance</h2><p class="card-subtitle">Cohort health &amp; quick actions</p></div>' +
            '</div>' +
            '<div class="card-body" style="display:flex;flex-direction:column;gap:18px;">' +
              '<div class="flex-between" style="justify-content:space-around;padding:6px 0;">' +
                U.renderProgressRing(88, 'Syllabus Completion', 'var(--accent)') +
                U.renderProgressRing(94, 'Live Attendance', 'var(--cyan)') +
              '</div>' +
              '<div>' +
                '<div class="flex-between text-sm"><span class="fw-600">Academy Profile &amp; Credentials</span><span class="tabular-nums fw-700">' + state.profile.profileCompletion + '%</span></div>' +
                '<div class="progress-track mt-2"><div class="progress-fill lime" style="width:' + state.profile.profileCompletion + '%"></div></div>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:1fr;gap:8px;">' +
                '<button type="button" class="btn btn-cyan" id="dash-block-prep-btn">' + U.icon('calendar') + ' Block Prep Time</button>' +
                '<button type="button" class="btn btn-secondary" id="dash-withdraw-btn">' + U.icon('wallet') + ' Withdraw Tuition</button>' +
                '<button type="button" class="btn btn-violet" id="dash-create-course-btn">' + U.icon('plus') + ' Create New Course</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    var canvas = document.getElementById('dashboard-rev-canvas');
    var tooltip = document.getElementById('dashboard-rev-tooltip');
    App.Charts.drawRevenueChart(canvas, tooltip, buildTuitionSeries(state, chartDays), { dual: false });

    document.getElementById('kpi-tuition-card').addEventListener('click', function () { window.location.hash = '#tuition'; });
    document.getElementById('kpi-students-card').addEventListener('click', function () { window.location.hash = '#courses'; });
    document.getElementById('kpi-classes-card').addEventListener('click', function () { window.location.hash = '#sessions?status=live'; });
    document.getElementById('kpi-rating-card').addEventListener('click', function () { window.location.hash = '#reviews'; });

    container.querySelectorAll('[data-open-session]').forEach(function (el) {
      el.addEventListener('click', function () {
        App.Views.sessions.openSessionDrawer(el.getAttribute('data-open-session'));
      });
    });

    container.querySelectorAll('[data-launch-class]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        App.Views.sessions.openLiveClassroomModal(btn.getAttribute('data-launch-class'));
      });
    });

    container.querySelectorAll('[data-approve-session]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-approve-session');
        S.updateSessionStatus(id, 'upcoming');
        U.toast('Enrolment #' + id + ' approved and added to timetable', 'success');
      });
    });
    container.querySelectorAll('[data-decline-session]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-decline-session');
        S.updateSessionStatus(id, 'cancelled');
        U.toast('Trial request #' + id + ' declined', 'warning');
      });
    });

    container.querySelectorAll('[data-rev-days]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        chartDays = Number(btn.getAttribute('data-rev-days'));
        render(container);
      });
    });

    document.getElementById('dash-block-prep-btn').addEventListener('click', function () {
      App.Views.timetable.openBlockTimeModal(todayInfo.today, '14:00');
    });
    document.getElementById('dash-withdraw-btn').addEventListener('click', function () {
      window.location.hash = '#tuition?action=withdraw';
    });
    document.getElementById('dash-create-course-btn').addEventListener('click', function () {
      window.location.hash = '#courses?action=add';
    });
  }

  App.Views = App.Views || {};
  App.Views.dashboard = { render: render };
})(window.App = window.App || {});
