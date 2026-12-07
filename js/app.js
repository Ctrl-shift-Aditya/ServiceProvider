(function (App) {
  'use strict';

  var ROUTE_META = {
    dashboard:            { title: 'Educator Overview',  group: 'Overview', quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    sessions:             { title: 'Session',            group: 'Teaching', quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    timetable:            { title: 'Timetable',          group: 'Teaching', quickLabel: 'Schedule / Block', quickAction: 'block_slot' },
    inbox:                { title: 'Communication',      group: 'Teaching', quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    courses:              { title: 'Courses & Cohort',   group: 'Academy',  quickLabel: 'Create Course',    quickAction: 'add_course' },
    tuition:              { title: 'Payout',             group: 'Academy',  quickLabel: 'Withdraw Tuition', quickAction: 'withdraw' },
    faculty:              { title: 'Faculty Management', group: 'Academy',  quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    reviews:              { title: 'Review / Inquiry',   group: 'Growth',   quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    insights:             { title: 'Revenue Insight',    group: 'Growth',   quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    'profile-management': { title: 'Profile Management', group: 'Growth',   quickLabel: 'Schedule Session', quickAction: 'schedule_session' },
    settings:             { title: 'Academy Profile',    group: 'Account',  quickLabel: 'Create Course',    quickAction: 'add_course' }
  };

  App.Views = App.Views || {};

  var currentRoute = 'dashboard';

  function parseHash() {
    var raw = (window.location.hash || '#dashboard').replace(/^#/, '');
    var parts = raw.split('?');
    var route = parts[0] || 'dashboard';
    if (!ROUTE_META[route] || !App.Views[route]) route = 'dashboard';
    var params = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (kv) {
        var idx = kv.indexOf('=');
        if (idx > -1) {
          params[decodeURIComponent(kv.slice(0, idx))] = decodeURIComponent(kv.slice(idx + 1));
        }
      });
    }
    return { route: route, params: params };
  }

  function syncShellChrome() {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var counts = S.getCounts();

    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    var themeIcon = document.getElementById('theme-toggle-icon');
    if (themeIcon) themeIcon.innerHTML = U.icon(state.theme === 'dark' ? 'sun' : 'moon');

    var shell = document.getElementById('app-shell');
    if (shell) shell.classList.toggle('sidebar-collapsed', !!state.sidebarCollapsed);

    var onlineToggle = document.getElementById('online-status-toggle');
    if (onlineToggle) onlineToggle.checked = !!state.isOnline;

    var sDot = document.getElementById('sidebar-status-dot');
    var sLbl = document.getElementById('sidebar-status-label');
    var sSub = document.getElementById('sidebar-status-sub');
    var tPill = document.getElementById('topbar-status-pill');
    var tDot = document.getElementById('topbar-status-dot');
    var tTxt = document.getElementById('topbar-status-text');

    if (sDot) sDot.classList.toggle('offline', !state.isOnline);
    if (tDot) tDot.classList.toggle('offline', !state.isOnline);
    if (tPill) tPill.classList.toggle('paused', !state.isOnline);
    if (sLbl) sLbl.textContent = state.isOnline ? 'Accepting Enrolments' : 'Enrolments Paused';
    if (sSub) sSub.textContent = state.isOnline ? 'Trials & new seats open' : 'New trial bookings paused';
    if (tTxt) tTxt.textContent = state.isOnline ? 'Enrolments Open' : 'Intake Paused';

    document.getElementById('sidebar-brand-name').textContent = state.config.brandName;
    document.getElementById('sidebar-partner-tier').textContent = state.config.partnerTier;
    document.getElementById('topbar-avatar').textContent = state.profile.initials;
    document.getElementById('topbar-owner-name').textContent = state.profile.ownerName;
    document.getElementById('topbar-biz-name').textContent = state.profile.businessName;

    var sesBadge = document.getElementById('badge-pending-sessions');
    if (sesBadge) {
      sesBadge.textContent = counts.pendingSessions;
      sesBadge.hidden = counts.pendingSessions === 0;
    }

    var msgBadge = document.getElementById('badge-unread-messages');
    if (msgBadge) {
      msgBadge.textContent = counts.unreadMessages;
      msgBadge.hidden = counts.unreadMessages === 0;
    }

    var notifBadge = document.getElementById('notification-badge');
    if (notifBadge) {
      notifBadge.textContent = counts.unreadNotifications;
      notifBadge.hidden = counts.unreadNotifications === 0;
    }
  }

  function renderCurrentRoute(useParams) {
    var parsed = parseHash();
    currentRoute = parsed.route;
    var meta = ROUTE_META[currentRoute];

    document.querySelectorAll('.nav-item').forEach(function (el) {
      var isAct = el.getAttribute('data-route') === currentRoute;
      el.classList.toggle('active', isAct);
      if (isAct) {
        var grp = el.closest('.nav-group');
        if (grp && !grp.classList.contains('is-open')) {
          document.querySelectorAll('.nav-group.is-open').forEach(function (g) { g.classList.remove('is-open'); });
          grp.classList.add('is-open');
        }
      }
    });

    document.getElementById('topbar-title').textContent = meta.title;
    document.getElementById('topbar-breadcrumb').textContent = App.Store.getState().config.brandName + ' / ' + meta.group;
    document.getElementById('topbar-quick-action-label').textContent = meta.quickLabel;

    var viewRoot = document.getElementById('view-root');
    App.Views[currentRoute].render(viewRoot, useParams ? parsed.params : null);
    App.Utils.hydrateIcons(viewRoot);
  }

  function closeAllDropdowns() {
    document.getElementById('global-search-results').hidden = true;
    document.getElementById('notification-dropdown').hidden = true;
    document.getElementById('profile-dropdown').hidden = true;
    var pmBtn = document.getElementById('profile-menu-btn');
    if (pmBtn) pmBtn.setAttribute('aria-expanded', 'false');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  function renderGlobalSearch(query) {
    var U = App.Utils;
    var state = App.Store.getState();
    var box = document.getElementById('global-search-results');
    var q = (query || '').trim().toLowerCase();
    if (!q) {
      box.hidden = true;
      return;
    }

    var sesMatches = state.sessions.filter(function (s) {
      return s.id.toLowerCase().indexOf(q) !== -1 ||
        s.studentName.toLowerCase().indexOf(q) !== -1 ||
        s.courseTitle.toLowerCase().indexOf(q) !== -1 ||
        s.batchCode.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 4);

    var crsMatches = state.courses.filter(function (c) {
      return c.title.toLowerCase().indexOf(q) !== -1 || c.category.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 3);

    var facMatches = state.faculty.filter(function (f) {
      return f.name.toLowerCase().indexOf(q) !== -1 || f.specialisation.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 2);

    var html = '';
    if (sesMatches.length) {
      html += '<div class="search-group-title">Students &amp; Live Sessions</div>' +
        sesMatches.map(function (s) {
          return '<button type="button" class="search-result-item" data-sr-ses="' + U.escapeHTML(s.id) + '">' +
            '<div><div class="fw-600">' + U.escapeHTML(s.studentName) + ' <span class="mono text-muted">#' + U.escapeHTML(s.id) + '</span></div>' +
            '<div class="text-muted">' + U.escapeHTML(s.courseTitle) + '</div></div>' +
            U.statusBadgeHTML(s.status) +
          '</button>';
        }).join('');
    }
    if (crsMatches.length) {
      html += '<div class="search-group-title">Courses &amp; Batches</div>' +
        crsMatches.map(function (c) {
          return '<button type="button" class="search-result-item" data-sr-crs="' + U.escapeHTML(c.id) + '">' +
            '<div><div class="fw-600">' + U.escapeHTML(c.title) + '</div><div class="text-muted">' + U.escapeHTML(c.category + ' • ' + c.durationLabel) + '</div></div>' +
            '<span class="fw-700 tabular-nums">' + U.formatINR(c.price) + '</span>' +
          '</button>';
        }).join('');
    }
    if (facMatches.length) {
      html += '<div class="search-group-title">Faculty &amp; Mentors</div>' +
        facMatches.map(function (f) {
          return '<button type="button" class="search-result-item" data-sr-fac="' + U.escapeHTML(f.id) + '">' +
            '<div><div class="fw-600">' + U.escapeHTML(f.name) + '</div><div class="text-muted">' + U.escapeHTML(f.specialisation) + '</div></div>' +
            U.statusBadgeHTML(f.status) +
          '</button>';
        }).join('');
    }
    if (!html) {
      html = '<div style="padding:16px;text-align:center;" class="text-muted">No students, courses, or faculty matching "' + U.escapeHTML(query) + '"</div>';
    }

    box.innerHTML = html;
    box.hidden = false;

    box.querySelectorAll('[data-sr-ses]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        box.hidden = true;
        App.Views.sessions.openSessionDrawer(btn.getAttribute('data-sr-ses'));
      });
    });
    box.querySelectorAll('[data-sr-crs]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        box.hidden = true;
        window.location.hash = '#courses';
      });
    });
    box.querySelectorAll('[data-sr-fac]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        box.hidden = true;
        window.location.hash = '#faculty';
      });
    });
  }

  function renderNotificationsPanel() {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var panel = document.getElementById('notification-dropdown');

    panel.innerHTML =
      '<div class="dropdown-header">' +
        '<span class="fw-700">Academy Alerts</span>' +
        '<button type="button" class="btn btn-ghost btn-xs" id="notif-mark-all">Mark all read</button>' +
      '</div>' +
      '<div class="dropdown-list">' +
        (state.notifications.length
          ? state.notifications.map(function (n) {
              return (
                '<button type="button" class="notif-item ' + (n.read ? '' : 'unread') + '" data-notif-id="' + U.escapeHTML(n.id) + '" data-notif-route="' + U.escapeHTML(n.route) + '">' +
                  '<div class="flex-between"><span class="fw-600 text-sm">' + U.escapeHTML(n.title) + '</span><span class="text-muted" style="font-size:13px;">' + U.relativeTime(n.timestamp) + '</span></div>' +
                  '<div class="text-muted">' + U.escapeHTML(n.body) + '</div>' +
                '</button>'
              );
            }).join('')
          : '<div style="padding:20px;text-align:center;" class="text-muted">No new academy alerts.</div>') +
      '</div>';

    document.getElementById('notif-mark-all').addEventListener('click', function () {
      S.markAllNotificationsRead();
      renderNotificationsPanel();
    });

    panel.querySelectorAll('[data-notif-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.markNotificationRead(btn.getAttribute('data-notif-id'));
        panel.hidden = true;
        window.location.hash = btn.getAttribute('data-notif-route') || '#dashboard';
      });
    });
  }

  function renderProfileDropdown() {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var panel = document.getElementById('profile-dropdown');

    panel.innerHTML =
      '<div style="padding:8px 10px;">' +
        '<div class="fw-700 text-sm">' + U.escapeHTML(state.profile.ownerName) + '</div>' +
        '<div class="text-muted">' + U.escapeHTML(state.profile.businessName) + '</div>' +
      '</div>' +
      '<div class="menu-divider"></div>' +
      '<button type="button" class="menu-item" id="pm-public-profile">' + U.icon('eye') + ' Your Public Profile</button>' +
      '<button type="button" class="menu-item" id="pm-view-profile">' + U.icon('settings') + ' Academy Profile &amp; KYC</button>' +
      '<button type="button" class="menu-item" id="pm-toggle-online">' + U.icon('shield') + ' Intake: ' + (state.isOnline ? 'Open (Pause)' : 'Paused (Open)') + '</button>' +
      '<div class="menu-divider"></div>' +
      '<button type="button" class="menu-item danger" id="pm-reset-demo">' + U.icon('rotate-ccw') + ' Reset Demo Data</button>';

    U.hydrateIcons(panel);

    document.getElementById('pm-public-profile').addEventListener('click', function () {
      panel.hidden = true;
      window.location.hash = '#profile-management';
    });
    document.getElementById('pm-view-profile').addEventListener('click', function () {
      panel.hidden = true;
      window.location.hash = '#settings';
    });
    document.getElementById('pm-toggle-online').addEventListener('click', function () {
      S.toggleOnline();
      panel.hidden = true;
      U.toast(S.getState().isOnline ? 'Now accepting new enrolments & trials' : 'New trial intake paused', 'info');
    });
    document.getElementById('pm-reset-demo').addEventListener('click', function () {
      panel.hidden = true;
      App.Views.settings.openResetDemoModal();
    });
  }

  function init() {
    var U = App.Utils;
    var S = App.Store;

    U.hydrateIcons(document);
    syncShellChrome();

    var sidebarNav = document.getElementById('sidebar-nav');
    if (sidebarNav) {
      sidebarNav.addEventListener('click', function (e) {
        var toggle = e.target.closest('.nav-group-toggle');
        if (!toggle) return;
        var clickedGroup = toggle.closest('.nav-group');
        var willOpen = !clickedGroup.classList.contains('is-open');
        sidebarNav.querySelectorAll('.nav-group.is-open').forEach(function (g) {
          g.classList.remove('is-open');
        });
        if (willOpen) clickedGroup.classList.add('is-open');
      });
    }
    renderCurrentRoute(true);

    S.subscribe(function (nextState, meta) {
      syncShellChrome();
      if (meta && meta.skipRouteRerender && currentRoute === 'profile-management') return;
      renderCurrentRoute(false);
    });

    window.addEventListener('hashchange', function () {
      closeMobileSidebar();
      closeAllDropdowns();
      renderCurrentRoute(true);
    });

    document.getElementById('sidebar-collapse-btn').addEventListener('click', function () {
      S.toggleSidebarCollapsed();
    });
    document.getElementById('mobile-menu-btn').addEventListener('click', function () {
      document.getElementById('sidebar').classList.add('mobile-open');
      document.getElementById('sidebar-backdrop').classList.add('open');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    document.getElementById('online-status-toggle').addEventListener('change', function () {
      S.toggleOnline();
      U.toast(S.getState().isOnline ? 'Enrolments & trial bookings open' : 'New enrolments paused', 'info');
    });

    document.getElementById('theme-toggle-btn').addEventListener('click', function () {
      S.toggleTheme();
    });

    document.getElementById('topbar-quick-action').addEventListener('click', function () {
      var act = ROUTE_META[currentRoute].quickAction;
      if (act === 'add_course') App.Views.courses.openCourseModal(null);
      else if (act === 'block_slot') App.Views.timetable.openBlockTimeModal();
      else if (act === 'withdraw') App.Views.tuition.openWithdrawModal();
      else App.Views.sessions.openScheduleSessionModal();
    });

    var searchInp = document.getElementById('global-search-input');
    searchInp.addEventListener('input', function () { renderGlobalSearch(searchInp.value); });
    searchInp.addEventListener('focus', function () { if (searchInp.value.trim()) renderGlobalSearch(searchInp.value); });

    document.getElementById('notification-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      var panel = document.getElementById('notification-dropdown');
      var willOpen = panel.hidden;
      closeAllDropdowns();
      if (willOpen) {
        renderNotificationsPanel();
        panel.hidden = false;
      }
    });

    document.getElementById('profile-menu-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      var panel = document.getElementById('profile-dropdown');
      var willOpen = panel.hidden;
      closeAllDropdowns();
      if (willOpen) {
        renderProfileDropdown();
        panel.hidden = false;
        this.setAttribute('aria-expanded', 'true');
      }
    });

    document.getElementById('drawer-backdrop').addEventListener('click', U.closeDrawer);
    document.getElementById('modal-backdrop').addEventListener('click', function (e) {
      if (e.target === this) U.closeModal();
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#global-search-wrap') &&
          !e.target.closest('#notification-anchor') &&
          !e.target.closest('#profile-anchor')) {
        closeAllDropdowns();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        U.closeModal();
        U.closeDrawer();
        closeMobileSidebar();
      } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInp.focus();
      }
    });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (currentRoute !== 'dashboard' && currentRoute !== 'insights') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { renderCurrentRoute(false); }, 150);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.App = window.App || {});
