(function (App) {
  'use strict';

  var filters = {
    status: 'all',
    search: '',
    category: 'all',
    facultyId: 'all',
    sort: 'date_desc'
  };

  var classroomTimerId = null;

  function getFilteredSessions(state) {
    var list = state.sessions.slice();
    if (filters.status === 'live') {
      list = list.filter(function (s) { return s.status === 'live' || s.status === 'link_sent'; });
    } else if (filters.status !== 'all') {
      list = list.filter(function (s) { return s.status === filters.status; });
    }
    if (filters.category !== 'all') {
      list = list.filter(function (s) { return s.category === filters.category; });
    }
    if (filters.facultyId !== 'all') {
      list = list.filter(function (s) { return s.facultyId === filters.facultyId; });
    }
    if (filters.search.trim()) {
      var q = filters.search.trim().toLowerCase();
      list = list.filter(function (s) {
        return s.id.toLowerCase().indexOf(q) !== -1 ||
          s.studentName.toLowerCase().indexOf(q) !== -1 ||
          s.courseTitle.toLowerCase().indexOf(q) !== -1 ||
          s.batchCode.toLowerCase().indexOf(q) !== -1;
      });
    }
    list.sort(function (a, b) {
      if (filters.sort === 'value_desc') return b.totalAmount - a.totalAmount;
      if (filters.sort === 'date_asc') return (a.date + a.startTime).localeCompare(b.date + b.startTime);
      return (b.date + b.startTime).localeCompare(a.date + a.startTime);
    });
    return list;
  }

  function render(container, params) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();

    if (params) {
      if (params.status) filters.status = params.status;
      if (params.faculty) filters.facultyId = params.faculty;
      if (params.id) {
        setTimeout(function () { openSessionDrawer(params.id); }, 0);
      }
    }

    var counts = {
      all: state.sessions.length,
      pending: state.sessions.filter(function (s) { return s.status === 'pending'; }).length,
      upcoming: state.sessions.filter(function (s) { return s.status === 'upcoming'; }).length,
      live: state.sessions.filter(function (s) { return s.status === 'live' || s.status === 'link_sent'; }).length,
      completed: state.sessions.filter(function (s) { return s.status === 'completed'; }).length,
      cancelled: state.sessions.filter(function (s) { return s.status === 'cancelled'; }).length
    };

    var facMap = {};
    state.faculty.forEach(function (f) { facMap[f.id] = f.name; });

    var rows = getFilteredSessions(state);
    var tabs = [
      { key: 'all', label: 'All' },
      { key: 'pending', label: 'Trial Requests' },
      { key: 'upcoming', label: 'Upcoming' },
      { key: 'live', label: 'Live Now' },
      { key: 'completed', label: 'Completed' },
      { key: 'cancelled', label: 'Cancelled' }
    ];

    container.innerHTML =
      '<div class="section-stack">' +
        '<div class="card">' +
          '<div class="tabs-bar" style="padding:0 16px;">' +
            tabs.map(function (t) {
              return '<button type="button" class="tab-btn ' + (filters.status === t.key ? 'active' : '') + '" data-ses-tab="' + t.key + '">' +
                t.label + ' <span class="tab-count">' + counts[t.key] + '</span></button>';
            }).join('') +
          '</div>' +
          '<div class="card-body">' +
            '<div class="toolbar-row">' +
              '<div class="flex-row flex-wrap" style="flex:1;">' +
                '<input type="search" id="ses-search-input" class="input" style="max-width:260px;" placeholder="Search student, course, batch..." value="' + U.escapeHTML(filters.search) + '" />' +
                '<select id="ses-cat-filter" class="select" style="max-width:180px;">' +
                  '<option value="all">All Formats</option>' +
                  state.config.categories.map(function (c) {
                    return '<option value="' + U.escapeHTML(c) + '" ' + (filters.category === c ? 'selected' : '') + '>' + U.escapeHTML(c) + '</option>';
                  }).join('') +
                '</select>' +
                '<select id="ses-fac-filter" class="select" style="max-width:190px;">' +
                  '<option value="all">All Faculty</option>' +
                  state.faculty.map(function (f) {
                    return '<option value="' + U.escapeHTML(f.id) + '" ' + (filters.facultyId === f.id ? 'selected' : '') + '>' + U.escapeHTML(f.name) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="flex-row">' +
                '<select id="ses-sort-select" class="select" style="max-width:170px;">' +
                  '<option value="date_desc" ' + (filters.sort === 'date_desc' ? 'selected' : '') + '>Newest Date First</option>' +
                  '<option value="date_asc" ' + (filters.sort === 'date_asc' ? 'selected' : '') + '>Earliest Date First</option>' +
                  '<option value="value_desc" ' + (filters.sort === 'value_desc' ? 'selected' : '') + '>Highest Fee</option>' +
                '</select>' +
                '<button type="button" class="btn btn-primary btn-sm" id="ses-new-btn">' + U.icon('plus') + ' Schedule Session</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          (rows.length
            ? '<div class="table-wrap"><table class="data-table"><thead><tr>' +
                '<th>Session</th><th>Learner / Cohort</th><th>Course &amp; Mode</th><th>Date &amp; IST Slot</th><th>Faculty</th><th>Tuition</th><th>Status</th><th>Action</th>' +
              '</tr></thead><tbody>' +
              rows.map(function (s) {
                return (
                  '<tr data-row-ses="' + U.escapeHTML(s.id) + '" style="cursor:pointer;">' +
                    '<td><div class="mono fw-700">' + U.escapeHTML(s.id) + '</div><div class="text-muted mono">' + U.escapeHTML(s.batchCode) + '</div></td>' +
                    '<td><div class="fw-600">' + U.escapeHTML(s.studentName) + '</div><div class="text-muted">' + U.escapeHTML(U.maskPhone(s.studentPhone)) + '</div></td>' +
                    '<td><div class="fw-600">' + U.escapeHTML(s.courseTitle) + '</div><div class="text-muted">' + U.escapeHTML(s.mode) + '</div></td>' +
                    '<td class="tabular-nums"><div>' + U.formatShortDate(s.date) + '</div><div class="text-muted">' + U.formatTime12(s.startTime) + '</div></td>' +
                    '<td>' + U.escapeHTML(facMap[s.facultyId] || 'Unassigned') + '</td>' +
                    '<td class="tabular-nums fw-700">' + U.formatINR(s.totalAmount) + '</td>' +
                    '<td>' + U.statusBadgeHTML(s.status) + '</td>' +
                    '<td><button type="button" class="btn btn-cyan btn-xs">Manage</button></td>' +
                  '</tr>'
                );
              }).join('') +
              '</tbody></table></div>'
            : U.renderEmptyState({
                icon: 'video',
                title: 'No matching sessions or enrolments',
                subtitle: 'No records match the current tab, search, or faculty filters.',
                actionLabel: 'Clear Filters',
                actionId: 'ses-clear-filters-btn'
              })) +
        '</div>' +
      '</div>';

    container.querySelectorAll('[data-ses-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.status = btn.getAttribute('data-ses-tab');
        render(container);
      });
    });

    document.getElementById('ses-search-input').addEventListener('input', function (e) {
      filters.search = e.target.value;
      render(container);
      var inp = document.getElementById('ses-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    document.getElementById('ses-cat-filter').addEventListener('change', function (e) {
      filters.category = e.target.value;
      render(container);
    });
    document.getElementById('ses-fac-filter').addEventListener('change', function (e) {
      filters.facultyId = e.target.value;
      render(container);
    });
    document.getElementById('ses-sort-select').addEventListener('change', function (e) {
      filters.sort = e.target.value;
      render(container);
    });
    document.getElementById('ses-new-btn').addEventListener('click', function () {
      openScheduleSessionModal();
    });

    var clearBtn = document.getElementById('ses-clear-filters-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        filters = { status: 'all', search: '', category: 'all', facultyId: 'all', sort: 'date_desc' };
        render(container);
      });
    }

    container.querySelectorAll('[data-row-ses]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        openSessionDrawer(tr.getAttribute('data-row-ses'));
      });
    });
  }

  function openSessionDrawer(sessionId) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var ses = S.getSession(sessionId);
    if (!ses) return;

    var steps = [
      { key: 'upcoming', label: 'Approved' },
      { key: 'link_sent', label: 'Link Sent' },
      { key: 'live', label: 'Live Class' },
      { key: 'completed', label: 'Recorded' }
    ];
    var orderIdx = { pending: -1, upcoming: 0, link_sent: 1, live: 2, completed: 3, cancelled: -1 };
    var curIdx = orderIdx[ses.status];
    var addonsSum = (ses.addons || []).reduce(function (s, a) { return s + Number(a.price || 0); }, 0);

    var actionHTML = '';
    if (ses.status === 'pending') {
      actionHTML =
        '<div class="flex-row">' +
          '<button type="button" class="btn btn-lime btn-sm" id="drawer-approve-btn">' + U.icon('check') + ' Approve Enrolment</button>' +
          '<button type="button" class="btn btn-coral btn-sm" id="drawer-decline-btn">Decline</button>' +
        '</div>';
    } else if (ses.status === 'upcoming') {
      actionHTML =
        '<div class="flex-row flex-wrap">' +
          '<button type="button" class="btn btn-cyan btn-sm" id="drawer-sendlink-btn">' + U.icon('send') + ' Send Class Link</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="drawer-launch-btn">' + U.icon('play') + ' Launch Class Room</button>' +
          '<button type="button" class="btn btn-cyan btn-sm" id="drawer-reschedule-btn">Reschedule</button>' +
          '<button type="button" class="btn btn-coral btn-sm" id="drawer-decline-btn">Cancel</button>' +
        '</div>';
    } else if (ses.status === 'link_sent') {
      actionHTML =
        '<div class="flex-row flex-wrap">' +
          '<button type="button" class="btn btn-primary btn-sm" id="drawer-startlive-btn">' + U.icon('video') + ' Start Live Session</button>' +
          '<button type="button" class="btn btn-cyan btn-sm" id="drawer-launch-btn">' + U.icon('play') + ' Preview Classroom</button>' +
        '</div>';
    } else if (ses.status === 'live') {
      actionHTML =
        '<div class="flex-row flex-wrap">' +
          '<button type="button" class="btn btn-primary btn-sm" id="drawer-launch-btn">' + U.icon('video') + ' Open Live Classroom</button>' +
          '<button type="button" class="btn btn-lime btn-sm" id="drawer-complete-btn">' + U.icon('check') + ' Complete &amp; Upload Recording</button>' +
        '</div>';
    } else if (ses.status === 'completed') {
      actionHTML =
        '<div class="flex-row flex-wrap">' +
          '<span class="badge badge-lime">' + U.icon('check') + ' Recording &amp; Notes Uploaded</span>' +
          '<button type="button" class="btn btn-cyan btn-sm" id="drawer-invoice-btn">' + U.icon('printer') + ' View GST Receipt</button>' +
        '</div>';
    }

    var bodyHTML =
      '<div style="display:flex;flex-direction:column;gap:18px;">' +
        '<div class="flex-between">' +
          '<div><div class="fw-700" style="font-size:16px;">' + U.escapeHTML(ses.courseTitle) + '</div>' +
          '<div class="text-muted">' + U.formatDate(ses.date) + ' at ' + U.formatTime12(ses.startTime) + ' IST (' + ses.durationMins + ' mins)</div></div>' +
          U.statusBadgeHTML(ses.status) +
        '</div>' +

        (ses.status !== 'cancelled'
          ? '<div class="stepper">' +
              steps.map(function (st, idx) {
                var cls = idx < curIdx ? 'done' : (idx === curIdx ? 'current' : '');
                return '<div class="step-pill ' + cls + '">' + st.label + '</div>';
              }).join('') +
            '</div>'
          : '<div class="badge badge-danger" style="width:fit-content;">This enrolment/session was cancelled</div>') +

        (actionHTML ? '<div class="card" style="padding:14px;background:var(--bg-canvas);">' + actionHTML + '</div>' : '') +

        // Student Profile & Classroom Link Banner
        '<div class="classroom-banner">' +
          '<div class="flex-between flex-wrap">' +
            '<div>' +
              '<div class="fw-700">' + U.escapeHTML(ses.studentName) + '</div>' +
              '<div class="text-muted">' + U.escapeHTML(ses.studentEmail) + ' • ' + U.escapeHTML(ses.mode) + '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-xs" id="drawer-copy-phone">' + U.icon('copy') + ' ' + U.escapeHTML(U.maskPhone(ses.studentPhone)) + '</button>' +
          '</div>' +
          '<div class="mt-3 text-sm"><strong>Learning Goal:</strong> ' + U.escapeHTML(ses.learningGoal) + '</div>' +
          '<div class="flex-between mt-3" style="padding:8px 10px;background:var(--bg-surface);border-radius:8px;border:1px solid var(--border-default);">' +
            '<span class="mono text-sm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + U.escapeHTML(ses.meetingLink) + '</span>' +
            '<button type="button" class="btn btn-ghost btn-xs" id="drawer-copy-link">' + U.icon('copy') + ' Copy Link</button>' +
          '</div>' +
        '</div>' +

        // Faculty Assignment
        '<div class="form-field">' +
          '<label class="form-label" for="drawer-fac-select">Assigned Faculty / Mentor</label>' +
          '<select class="select" id="drawer-fac-select">' +
            state.faculty.map(function (f) {
              return '<option value="' + U.escapeHTML(f.id) + '" ' + (ses.facultyId === f.id ? 'selected' : '') + '>' + U.escapeHTML(f.name + ' (' + f.specialisation + ')') + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +

        // Attendance Checklist (visible when live / link_sent / completed)
        '<div>' +
          '<div class="form-label" style="margin-bottom:8px;">Attendance Checklist</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;">' +
            ses.attendanceRoster.map(function (att, i) {
              return (
                '<label style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid var(--border-default);border-radius:8px;cursor:pointer;">' +
                  '<span class="flex-row"><input type="checkbox" data-att-idx="' + i + '" ' + (att.present ? 'checked' : '') + ' /> <span>' + U.escapeHTML(att.name) + '</span></span>' +
                  '<span class="badge ' + (att.present ? 'badge-teal' : 'badge-neutral') + '">' + (att.present ? 'Present' : 'Pending') + '</span>' +
                '</label>'
              );
            }).join('') +
          '</div>' +
        '</div>' +

        // Lesson Plan Checklist
        '<div>' +
          '<div class="form-label" style="margin-bottom:8px;">Lesson Plan &amp; Materials</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            ses.lessonPlan.map(function (l, i) {
              return (
                '<label style="display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--border-default);border-radius:8px;cursor:pointer;">' +
                  '<input type="checkbox" data-lesson-idx="' + i + '" ' + (l.done ? 'checked' : '') + ' />' +
                  '<span style="' + (l.done ? 'text-decoration:line-through;color:var(--text-secondary);' : '') + '">' + U.escapeHTML(l.label) + '</span>' +
                '</label>'
              );
            }).join('') +
          '</div>' +
        '</div>' +

        // Faculty Notes
        '<div class="form-field">' +
          '<div class="flex-between"><label class="form-label" for="drawer-notes">Faculty Notes &amp; Homework</label><span class="text-muted" id="drawer-notes-saved">Auto-saved</span></div>' +
          '<textarea id="drawer-notes" class="textarea" placeholder="Add topic coverage, learner strengths, or assignment instructions...">' + U.escapeHTML(ses.notes || '') + '</textarea>' +
        '</div>' +

        // Tuition Breakdown
        '<div class="card" style="padding:14px;border-radius:12px;">' +
          '<div class="fw-700" style="margin-bottom:10px;">Tuition &amp; Payout Breakdown</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;" class="text-sm">' +
            '<div class="flex-between"><span>Course / Session Fee</span><span class="tabular-nums">' + U.formatINR(ses.baseFee) + '</span></div>' +
            (addonsSum ? '<div class="flex-between"><span>Add-ons (' + ses.addons.map(function (a) { return U.escapeHTML(a.name); }).join(', ') + ')</span><span class="tabular-nums">' + U.formatINR(addonsSum) + '</span></div>' : '') +
            '<div class="flex-between"><span>GST (18%)</span><span class="tabular-nums">' + U.formatINR(ses.gstAmount) + '</span></div>' +
            '<div class="menu-divider"></div>' +
            '<div class="flex-between fw-700"><span>Learner Total Paid</span><span class="tabular-nums">' + U.formatINR(ses.totalAmount) + '</span></div>' +
            '<div class="flex-between text-muted"><span>Platform Fee (12%)</span><span class="tabular-nums">-' + U.formatINR(ses.commissionAmount) + '</span></div>' +
            '<div class="flex-between fw-700" style="color:var(--lime);"><span>Your Net Tuition</span><span class="tabular-nums">' + U.formatINR(ses.netPayout) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    U.openDrawer({
      title: 'Session #' + ses.id,
      subtitle: ses.batchCode + ' • ' + ses.category,
      bodyHTML: bodyHTML,
      footerHTML: '<button type="button" class="btn btn-cyan" id="drawer-open-chat-btn">' + U.icon('message-square') + ' Message Student / Parent</button>',
      onMount: function () {
        document.getElementById('drawer-copy-phone').addEventListener('click', function () { U.copyToClipboard(ses.studentPhone, 'Phone copied'); });
        document.getElementById('drawer-copy-link').addEventListener('click', function () { U.copyToClipboard(ses.meetingLink, 'Class link copied'); });

        document.getElementById('drawer-fac-select').addEventListener('change', function (e) {
          S.assignSessionFaculty(ses.id, e.target.value);
          U.toast('Faculty updated for #' + ses.id, 'success');
        });

        document.querySelectorAll('[data-att-idx]').forEach(function (chk) {
          chk.addEventListener('change', function () {
            S.toggleSessionAttendance(ses.id, Number(chk.getAttribute('data-att-idx')));
            openSessionDrawer(ses.id);
          });
        });

        document.querySelectorAll('[data-lesson-idx]').forEach(function (chk) {
          chk.addEventListener('change', function () {
            S.toggleSessionLessonStep(ses.id, Number(chk.getAttribute('data-lesson-idx')));
            openSessionDrawer(ses.id);
          });
        });

        var notesEl = document.getElementById('drawer-notes');
        var savedEl = document.getElementById('drawer-notes-saved');
        notesEl.addEventListener('input', function () {
          S.updateSessionNotes(ses.id, notesEl.value);
          if (savedEl) savedEl.textContent = 'Saved just now';
        });

        var approveBtn = document.getElementById('drawer-approve-btn');
        if (approveBtn) approveBtn.addEventListener('click', function () {
          S.updateSessionStatus(ses.id, 'upcoming');
          U.toast('Enrolment #' + ses.id + ' approved', 'success');
          openSessionDrawer(ses.id);
        });

        var declineBtn = document.getElementById('drawer-decline-btn');
        if (declineBtn) declineBtn.addEventListener('click', function () {
          S.updateSessionStatus(ses.id, 'cancelled');
          U.toast('Session #' + ses.id + ' cancelled', 'warning');
          openSessionDrawer(ses.id);
        });

        var sendLinkBtn = document.getElementById('drawer-sendlink-btn');
        if (sendLinkBtn) sendLinkBtn.addEventListener('click', function () {
          S.updateSessionStatus(ses.id, 'link_sent');
          U.toast('Joining link sent to ' + ses.studentName, 'info');
          openSessionDrawer(ses.id);
        });

        var startLiveBtn = document.getElementById('drawer-startlive-btn');
        if (startLiveBtn) startLiveBtn.addEventListener('click', function () {
          S.updateSessionStatus(ses.id, 'live');
          U.toast('Session #' + ses.id + ' is now Live!', 'success');
          openSessionDrawer(ses.id);
        });

        var launchBtn = document.getElementById('drawer-launch-btn');
        if (launchBtn) launchBtn.addEventListener('click', function () {
          openLiveClassroomModal(ses.id);
        });

        var reschedBtn = document.getElementById('drawer-reschedule-btn');
        if (reschedBtn) reschedBtn.addEventListener('click', function () {
          openRescheduleModal(ses);
        });

        var completeBtn = document.getElementById('drawer-complete-btn');
        if (completeBtn) completeBtn.addEventListener('click', function () {
          S.updateSessionStatus(ses.id, 'completed');
          U.toast('Session completed! Recording uploaded & tuition settled.', 'success');
          openSessionDrawer(ses.id);
        });

        var invBtn = document.getElementById('drawer-invoice-btn');
        if (invBtn) invBtn.addEventListener('click', function () {
          U.closeDrawer();
          if (App.Views.tuition && App.Views.tuition.openInvoiceModal) {
            App.Views.tuition.openInvoiceModal(ses.id);
          }
        });

        document.getElementById('drawer-open-chat-btn').addEventListener('click', function () {
          var conv = state.conversations.find(function (c) { return c.sessionId === ses.id; });
          if (!conv) {
            conv = {
              id: U.uid('conv'),
              sessionId: ses.id,
              batchTag: ses.batchCode + ' • ' + ses.category,
              senderName: ses.studentName,
              initials: U.getInitials(ses.studentName),
              unreadCount: 0,
              messages: [{ id: U.uid('m'), sender: 'educator', text: 'Hi ' + ses.studentName + ', reaching out regarding ' + ses.courseTitle + '.', timestamp: new Date().toISOString(), read: true }]
            };
            state.conversations.unshift(conv);
          }
          U.closeDrawer();
          window.location.hash = '#inbox?chat=' + conv.id;
        });
      }
    });
  }

  function openLiveClassroomModal(sessionId) {
    var U = App.Utils;
    var S = App.Store;
    var ses = S.getSession(sessionId);
    if (!ses) return;

    if (classroomTimerId) clearInterval(classroomTimerId);
    var seconds = 18 * 60 + 24;

    function formatTimer(sec) {
      var m = String(Math.floor(sec / 60)).padStart(2, '0');
      var s = String(sec % 60).padStart(2, '0');
      return '00:' + m + ':' + s;
    }

    U.openModal({
      title: 'Live Class Room — ' + ses.courseTitle,
      large: true,
      bodyHTML:
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div class="classroom-banner flex-between flex-wrap">' +
            '<div>' +
              '<div class="flex-row"><span class="badge badge-teal"><span class="live-pulse-dot"></span> Live Classroom Preview</span><span class="mono text-sm fw-700">' + U.escapeHTML(ses.batchCode) + '</span></div>' +
              '<div class="fw-700 mt-2" style="font-size:16px;">' + U.escapeHTML(ses.learningGoal) + '</div>' +
            '</div>' +
            '<div class="classroom-timer" id="classroom-live-timer">' + U.icon('clock') + ' <span>' + formatTimer(seconds) + '</span></div>' +
          '</div>' +
          '<div>' +
            '<div class="fw-700 mb-2">Student Roster Attendance</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">' +
              ses.attendanceRoster.map(function (att, idx) {
                return (
                  '<label style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--border-default);border-radius:10px;cursor:pointer;">' +
                    '<span class="flex-row"><input type="checkbox" data-cls-att="' + idx + '" ' + (att.present ? 'checked' : '') + ' /> <span class="fw-600">' + U.escapeHTML(att.name) + '</span></span>' +
                    '<span class="badge ' + (att.present ? 'badge-teal' : 'badge-neutral') + '" id="cls-att-badge-' + idx + '">' + (att.present ? 'Present' : 'Absent') + '</span>' +
                  '</label>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>',
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="cls-close-btn">Close Preview</button>' +
        '<button type="button" class="btn btn-success" id="cls-end-complete-btn">' + U.icon('check') + ' End Class &amp; Mark Completed</button>',
      onMount: function () {
        var timerSpan = document.querySelector('#classroom-live-timer span');
        classroomTimerId = setInterval(function () {
          if (!document.getElementById('classroom-live-timer')) {
            clearInterval(classroomTimerId);
            return;
          }
          seconds += 1;
          if (timerSpan) timerSpan.textContent = formatTimer(seconds);
        }, 1000);

        document.querySelectorAll('[data-cls-att]').forEach(function (chk) {
          chk.addEventListener('change', function () {
            var idx = Number(chk.getAttribute('data-cls-att'));
            S.toggleSessionAttendance(ses.id, idx);
            var b = document.getElementById('cls-att-badge-' + idx);
            if (b) {
              b.className = 'badge ' + (chk.checked ? 'badge-teal' : 'badge-neutral');
              b.textContent = chk.checked ? 'Present' : 'Absent';
            }
          });
        });

        document.getElementById('cls-close-btn').addEventListener('click', function () {
          clearInterval(classroomTimerId);
          U.closeModal();
        });
        document.getElementById('cls-end-complete-btn').addEventListener('click', function () {
          clearInterval(classroomTimerId);
          S.updateSessionStatus(ses.id, 'completed');
          U.closeModal();
          U.toast('Live class ended — recording uploaded & tuition settled!', 'success');
        });
      }
    });
  }

  function openRescheduleModal(ses) {
    var U = App.Utils;
    U.openModal({
      title: 'Reschedule Session #' + ses.id,
      bodyHTML:
        '<form id="resched-form" class="form-grid">' +
          '<div class="form-field"><label class="form-label">New Date</label><input type="date" class="input" id="resched-date" value="' + U.escapeHTML(ses.date) + '" required /></div>' +
          '<div class="form-field"><label class="form-label">New Start Time (IST)</label><input type="time" class="input" id="resched-time" value="' + U.escapeHTML(ses.startTime) + '" required /></div>' +
        '</form>',
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="resched-cancel">Cancel</button>' +
        '<button type="submit" form="resched-form" class="btn btn-primary">Save New Slot</button>',
      onMount: function () {
        document.getElementById('resched-cancel').addEventListener('click', U.closeModal);
        document.getElementById('resched-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var d = document.getElementById('resched-date').value;
          var t = document.getElementById('resched-time').value;
          App.Store.rescheduleSession(ses.id, d, t);
          U.closeModal();
          U.toast('Session #' + ses.id + ' rescheduled to ' + U.formatShortDate(d), 'success');
          openSessionDrawer(ses.id);
        });
      }
    });
  }

  function openScheduleSessionModal(prefillDate, prefillTime) {
    var U = App.Utils;
    var state = App.Store.getState();
    var today = prefillDate || App.MockData.offsetDateISO(0);
    var time = prefillTime || '16:00';

    U.openModal({
      title: 'Schedule Class or 1-on-1 Session',
      bodyHTML:
        '<form id="manual-session-form" class="form-grid">' +
          '<div class="form-field"><label class="form-label">Learner / Cohort Name</label><input type="text" class="input" id="ms-name" placeholder="e.g. Aarav Kulkarni" required /></div>' +
          '<div class="form-field"><label class="form-label">Student Phone</label><input type="text" class="input" id="ms-phone" placeholder="+91 98230 12345" required /></div>' +
          '<div class="form-field full"><label class="form-label">Course / Programme</label><select class="select" id="ms-course">' +
            state.courses.map(function (c) {
              return '<option value="' + U.escapeHTML(c.id) + '">' + U.escapeHTML(c.title + ' — ' + U.formatINR(c.price)) + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="form-field"><label class="form-label">Session Mode</label><select class="select" id="ms-mode">' +
            '<option value="Live 1-on-1">Live 1-on-1</option>' +
            '<option value="Cohort Batch">Cohort Batch</option>' +
            '<option value="Doubt Clearing">Doubt Clearing</option>' +
          '</select></div>' +
          '<div class="form-field"><label class="form-label">Assign Faculty</label><select class="select" id="ms-faculty">' +
            state.faculty.map(function (f) {
              return '<option value="' + U.escapeHTML(f.id) + '">' + U.escapeHTML(f.name) + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="form-field"><label class="form-label">Date</label><input type="date" class="input" id="ms-date" value="' + U.escapeHTML(today) + '" required /></div>' +
          '<div class="form-field"><label class="form-label">Start Time (IST)</label><input type="time" class="input" id="ms-time" value="' + U.escapeHTML(time) + '" required /></div>' +
          '<div class="form-field full"><label class="form-label">Learning Goal / Topic</label><input type="text" class="input" id="ms-goal" placeholder="e.g. Integration by parts & PYQ doubt clinic" /></div>' +
        '</form>',
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="ms-cancel">Cancel</button>' +
        '<button type="submit" form="manual-session-form" class="btn btn-primary">Schedule Session</button>',
      onMount: function () {
        document.getElementById('ms-cancel').addEventListener('click', U.closeModal);
        document.getElementById('manual-session-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var created = App.Store.addManualSession({
            studentName: document.getElementById('ms-name').value.trim(),
            studentPhone: document.getElementById('ms-phone').value.trim(),
            courseId: document.getElementById('ms-course').value,
            mode: document.getElementById('ms-mode').value,
            facultyId: document.getElementById('ms-faculty').value,
            date: document.getElementById('ms-date').value,
            startTime: document.getElementById('ms-time').value,
            learningGoal: document.getElementById('ms-goal').value.trim() || 'Targeted concept mentoring session.'
          });
          U.closeModal();
          U.toast('Session #' + created.id + ' added to timetable', 'success');
        });
      }
    });
  }

  App.Views = App.Views || {};
  App.Views.sessions = {
    render: render,
    openSessionDrawer: openSessionDrawer,
    openLiveClassroomModal: openLiveClassroomModal,
    openScheduleSessionModal: openScheduleSessionModal
  };
  App.Views.jobs = App.Views.sessions;
})(window.App = window.App || {});
