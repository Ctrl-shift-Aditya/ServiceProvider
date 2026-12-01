(function (App) {
  'use strict';

  var viewMode = 'week'; // 'week' | 'month'
  var anchorOffsetDays = 0;

  function toISO(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getWeekDates(anchor) {
    var d = new Date(anchor);
    var day = d.getDay();
    var mondayDelta = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + mondayDelta);
    var out = [];
    for (var i = 0; i < 7; i++) {
      var cur = new Date(d);
      cur.setDate(d.getDate() + i);
      out.push(cur);
    }
    return out;
  }

  function modeClass(ses) {
    if (ses.status === 'completed') return 'completed';
    if (ses.mode === 'Live 1-on-1') return 'mentorship';
    if (ses.mode === 'Doubt Clearing') return 'doubt';
    return 'cohort';
  }

  function render(container) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var todayISO = App.MockData.offsetDateISO(0);

    var anchor = new Date();
    anchor.setHours(12, 0, 0, 0);
    anchor.setDate(anchor.getDate() + anchorOffsetDays);

    var titleText = '';
    var gridHTML = '';

    if (viewMode === 'week') {
      var weekDays = getWeekDates(anchor);
      titleText = U.formatShortDate(toISO(weekDays[0])) + ' – ' + U.formatDate(toISO(weekDays[6]));
      var hours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

      gridHTML = '<div class="week-grid">' +
        '<div class="week-header-cell">IST</div>' +
        weekDays.map(function (d) {
          var iso = toISO(d);
          var isToday = iso === todayISO;
          return '<div class="week-header-cell ' + (isToday ? 'today' : '') + '">' +
            d.toLocaleDateString('en-IN', { weekday: 'short' }) + '<br><span class="tabular-nums">' + d.getDate() + '</span></div>';
        }).join('');

      hours.forEach(function (hr) {
        var hrStr = String(hr).padStart(2, '0') + ':00';
        gridHTML += '<div class="week-time-cell">' + U.formatTime12(hrStr) + '</div>';
        weekDays.forEach(function (d) {
          var iso = toISO(d);
          var daySessions = state.sessions.filter(function (s) {
            return s.status !== 'cancelled' && s.date === iso && parseInt(s.startTime.split(':')[0], 10) === hr;
          });
          var dayBlocks = state.calendarBlocks.filter(function (b) {
            return b.date === iso && parseInt(b.startTime.split(':')[0], 10) === hr;
          });

          gridHTML += '<div class="week-slot-cell" data-empty-slot="' + iso + '|' + hrStr + '">' +
            daySessions.map(function (s) {
              return '<button type="button" class="cal-event-pill ' + modeClass(s) + '" data-cal-ses="' + U.escapeHTML(s.id) + '" title="' + U.escapeHTML(s.courseTitle) + '">' +
                U.escapeHTML(s.batchCode + ' • ' + s.studentName) + '</button>';
            }).join('') +
            dayBlocks.map(function (b) {
              return '<button type="button" class="cal-event-pill blocked" data-cal-block="' + U.escapeHTML(b.id) + '" title="Click to remove prep block">' +
                U.escapeHTML('Prep: ' + b.title) + '</button>';
            }).join('') +
          '</div>';
        });
      });
      gridHTML += '</div>';
    } else {
      var year = anchor.getFullYear();
      var month = anchor.getMonth();
      titleText = anchor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      var firstDay = new Date(year, month, 1);
      var startPad = (firstDay.getDay() + 6) % 7;
      var startDate = new Date(year, month, 1 - startPad);
      var dows = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

      gridHTML = '<div class="month-grid">' +
        dows.map(function (w) { return '<div class="month-dow">' + w + '</div>'; }).join('');

      for (var c = 0; c < 42; c++) {
        var cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + c);
        var iso = toISO(cellDate);
        var inMonth = cellDate.getMonth() === month;
        var mSes = state.sessions.filter(function (s) { return s.date === iso && s.status !== 'cancelled'; });
        var mBlocks = state.calendarBlocks.filter(function (b) { return b.date === iso; });

        gridHTML += '<div class="month-cell ' + (inMonth ? '' : 'muted') + '" data-empty-slot="' + iso + '|11:00">' +
          '<div class="flex-between">' +
            '<span class="month-day-num ' + (iso === todayISO ? 'today' : '') + '">' + cellDate.getDate() + '</span>' +
            (mSes.length ? '<span class="text-muted" style="font-size:13px;">' + mSes.length + ' class' + (mSes.length > 1 ? 'es' : '') + '</span>' : '') +
          '</div>' +
          mSes.slice(0, 2).map(function (s) {
            return '<button type="button" class="cal-event-pill ' + modeClass(s) + '" data-cal-ses="' + U.escapeHTML(s.id) + '">' +
              U.escapeHTML(U.formatTime12(s.startTime) + ' ' + s.batchCode) + '</button>';
          }).join('') +
          mBlocks.slice(0, 1).map(function (b) {
            return '<button type="button" class="cal-event-pill blocked" data-cal-block="' + U.escapeHTML(b.id) + '">' + U.escapeHTML(b.title) + '</button>';
          }).join('') +
          (mSes.length > 2 ? '<div class="text-muted" style="font-size:13px;">+' + (mSes.length - 2) + ' more</div>' : '') +
        '</div>';
      }
      gridHTML += '</div>';
    }

    var dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    container.innerHTML =
      '<div class="calendar-shell">' +
        '<section class="card">' +
          '<div class="card-header flex-wrap">' +
            '<div class="flex-row">' +
              '<button type="button" class="btn btn-secondary btn-sm" id="cal-prev-btn">' + U.icon('chevron-left') + '</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="cal-today-btn">Today</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="cal-next-btn">' + U.icon('chevron-right') + '</button>' +
              '<span class="fw-700" style="margin-left:8px;">' + U.escapeHTML(titleText) + '</span>' +
            '</div>' +
            '<div class="flex-row flex-wrap">' +
              '<div class="segmented">' +
                '<button type="button" class="segmented-btn ' + (viewMode === 'week' ? 'active' : '') + '" data-cal-view="week">Week</button>' +
                '<button type="button" class="segmented-btn ' + (viewMode === 'month' ? 'active' : '') + '" data-cal-view="month">Month</button>' +
              '</div>' +
              '<button type="button" class="btn btn-primary btn-sm" id="cal-add-slot-btn">' + U.icon('plus') + ' Schedule / Block</button>' +
            '</div>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="flex-between flex-wrap" style="margin-bottom:12px;">' +
              '<div class="flex-row flex-wrap text-sm">' +
                '<span class="badge badge-violet">Live Cohorts</span>' +
                '<span class="badge badge-cyan">1-on-1 Mentorship</span>' +
                '<span class="badge badge-orange">Doubt Sessions</span>' +
                '<span class="badge badge-yellow">Prep Block</span>' +
              '</div>' +
              '<span class="text-muted">Click any empty slot to schedule class or block prep time</span>' +
            '</div>' +
            gridHTML +
          '</div>' +
        '</section>' +

        '<aside class="card" style="height:fit-content;">' +
          '<div class="card-header"><div><h2 class="card-title">Teaching Hours</h2><p class="card-subtitle">Weekly educator availability</p></div></div>' +
          '<div class="card-body" style="display:flex;flex-direction:column;gap:12px;">' +
            '<div class="form-field" style="padding-bottom:10px;border-bottom:1px solid var(--border-default);">' +
              '<label class="form-label">Default Session Length</label>' +
              '<div class="segmented" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">' +
                [45, 60, 90].map(function (m) {
                  return '<button type="button" class="segmented-btn ' + (state.defaultSessionMins === m ? 'active' : '') + '" data-def-mins="' + m + '">' + m + 'm</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            dayKeys.map(function (dk) {
              var day = state.availability[dk];
              return (
                '<div style="padding-bottom:10px;border-bottom:1px solid var(--border-default);">' +
                  '<div class="flex-between">' +
                    '<span class="fw-600 text-sm">' + U.escapeHTML(day.label) + '</span>' +
                    '<label class="switch"><input type="checkbox" data-avail-toggle="' + dk + '" ' + (day.enabled ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
                  '</div>' +
                  (day.enabled
                    ? '<div class="flex-row mt-2">' +
                        '<input type="time" class="input" style="min-height:38px;padding:6px 10px;font-size:14px;" data-avail-start="' + dk + '" value="' + U.escapeHTML(day.start) + '" />' +
                        '<span class="text-muted">to</span>' +
                        '<input type="time" class="input" style="min-height:38px;padding:6px 10px;font-size:14px;" data-avail-end="' + dk + '" value="' + U.escapeHTML(day.end) + '" />' +
                      '</div>'
                    : '<div class="text-muted mt-2" style="font-size:13px;">No live classes scheduled</div>') +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</aside>' +
      '</div>';

    document.getElementById('cal-prev-btn').addEventListener('click', function () {
      anchorOffsetDays -= (viewMode === 'week' ? 7 : 30);
      render(container);
    });
    document.getElementById('cal-next-btn').addEventListener('click', function () {
      anchorOffsetDays += (viewMode === 'week' ? 7 : 30);
      render(container);
    });
    document.getElementById('cal-today-btn').addEventListener('click', function () {
      anchorOffsetDays = 0;
      render(container);
    });
    container.querySelectorAll('[data-cal-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        viewMode = btn.getAttribute('data-cal-view');
        render(container);
      });
    });
    document.getElementById('cal-add-slot-btn').addEventListener('click', function () {
      openBlockTimeModal(todayISO, '15:00');
    });

    container.querySelectorAll('[data-cal-ses]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        App.Views.sessions.openSessionDrawer(btn.getAttribute('data-cal-ses'));
      });
    });

    container.querySelectorAll('[data-cal-block]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        S.removeCalendarBlock(btn.getAttribute('data-cal-block'));
        U.toast('Prep block removed from timetable', 'info');
      });
    });

    container.querySelectorAll('[data-empty-slot]').forEach(function (cell) {
      cell.addEventListener('click', function () {
        var parts = cell.getAttribute('data-empty-slot').split('|');
        openBlockTimeModal(parts[0], parts[1]);
      });
    });

    container.querySelectorAll('[data-def-mins]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.setDefaultSessionMins(btn.getAttribute('data-def-mins'));
        U.toast('Default session length set to ' + btn.getAttribute('data-def-mins') + ' mins', 'success');
      });
    });

    container.querySelectorAll('[data-avail-toggle]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var dk = inp.getAttribute('data-avail-toggle');
        S.updateDayAvailability(dk, { enabled: inp.checked });
        U.toast('Updated ' + state.availability[dk].label + ' teaching hours', 'success');
      });
    });
    container.querySelectorAll('[data-avail-start]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        S.updateDayAvailability(inp.getAttribute('data-avail-start'), { start: inp.value });
        U.toast('Teaching hours saved', 'success');
      });
    });
    container.querySelectorAll('[data-avail-end]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        S.updateDayAvailability(inp.getAttribute('data-avail-end'), { end: inp.value });
        U.toast('Teaching hours saved', 'success');
      });
    });
  }

  function openBlockTimeModal(prefillDate, prefillTime) {
    var U = App.Utils;
    var date = prefillDate || App.MockData.offsetDateISO(0);
    var start = prefillTime || '14:00';
    var endHr = String(Math.min(22, parseInt(start.split(':')[0], 10) + 1)).padStart(2, '0') + ':00';

    U.openModal({
      title: 'Schedule Extra Class or Block Prep Time',
      bodyHTML:
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div class="segmented" style="width:fit-content;">' +
            '<button type="button" class="segmented-btn active" id="slot-tab-block">Block Prep Time</button>' +
            '<button type="button" class="segmented-btn" id="slot-tab-book">Schedule Extra Class</button>' +
          '</div>' +
          '<form id="block-time-form" class="form-grid">' +
            '<div class="form-field full"><label class="form-label">Prep / Grading Label</label><input type="text" class="input" id="blk-title" value="Lecture Slides &amp; Mock Test Review" required /></div>' +
            '<div class="form-field"><label class="form-label">Date</label><input type="date" class="input" id="blk-date" value="' + U.escapeHTML(date) + '" required /></div>' +
            '<div class="form-field"><label class="form-label">Start Time</label><input type="time" class="input" id="blk-start" value="' + U.escapeHTML(start) + '" required /></div>' +
            '<div class="form-field"><label class="form-label">End Time</label><input type="time" class="input" id="blk-end" value="' + U.escapeHTML(endHr) + '" required /></div>' +
          '</form>' +
        '</div>',
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="blk-cancel">Cancel</button>' +
        '<button type="submit" form="block-time-form" class="btn btn-primary">Save Prep Block</button>',
      onMount: function () {
        document.getElementById('blk-cancel').addEventListener('click', U.closeModal);
        document.getElementById('slot-tab-book').addEventListener('click', function () {
          U.closeModal();
          App.Views.sessions.openScheduleSessionModal(date, start);
        });
        document.getElementById('block-time-form').addEventListener('submit', function (e) {
          e.preventDefault();
          App.Store.addCalendarBlock({
            title: document.getElementById('blk-title').value.trim(),
            date: document.getElementById('blk-date').value,
            startTime: document.getElementById('blk-start').value,
            endTime: document.getElementById('blk-end').value
          });
          U.closeModal();
          U.toast('Prep block added to timetable', 'success');
        });
      }
    });
  }

  App.Views = App.Views || {};
  App.Views.timetable = {
    render: render,
    openBlockTimeModal: openBlockTimeModal
  };
  App.Views.calendar = App.Views.timetable;
})(window.App = window.App || {});
