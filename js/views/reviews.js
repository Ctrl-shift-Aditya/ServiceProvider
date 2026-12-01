(function (App) {
  'use strict';

  var starFilter = 'all';
  var replyFilter = 'all';
  var editingReviewId = null;

  function render(container) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var summary = S.getRatingSummary();

    var filtered = state.reviews.filter(function (r) {
      var starOk = starFilter === 'all' ||
        (starFilter === '5' && r.rating === 5) ||
        (starFilter === '4' && r.rating === 4) ||
        (starFilter === 'low' && r.rating <= 3);
      var repOk = replyFilter === 'all' ||
        (replyFilter === 'unreplied' && !r.reply) ||
        (replyFilter === 'replied' && !!r.reply);
      return starOk && repOk;
    });

    container.innerHTML =
      '<div class="section-stack">' +
        '<div class="card">' +
          '<div class="card-body grid-1-1" style="align-items:center;">' +
            '<div class="flex-row" style="gap:20px;">' +
              '<div style="text-align:center;min-width:115px;">' +
                '<div class="tabular-nums fw-700" style="font-size:44px;line-height:1;">' + U.escapeHTML(summary.avg) + '</div>' +
                '<div style="font-size:18px;margin-top:4px;">' + U.renderStars(Math.round(Number(summary.avg))) + '</div>' +
                '<div class="text-muted mt-2">' + summary.total + ' verified learner reviews</div>' +
              '</div>' +
              '<div style="flex:1;display:flex;flex-direction:column;gap:6px;">' +
                [5, 4, 3, 2, 1].map(function (st) {
                  var cnt = summary.dist[st] || 0;
                  var pct = summary.total ? Math.round((cnt / summary.total) * 100) : 0;
                  return (
                    '<div class="flex-row text-sm">' +
                      '<span style="width:28px;" class="tabular-nums fw-600">' + st + ' ★</span>' +
                      '<div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:' + pct + '%;background:var(--yellow);"></div></div>' +
                      '<span style="width:36px;text-align:right;" class="tabular-nums text-muted">' + pct + '%</span>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
            '</div>' +

            '<div style="display:flex;flex-direction:column;gap:12px;align-items:flex-end;">' +
              '<div class="pill-group">' +
                [{ k: 'all', l: 'All Stars' }, { k: '5', l: '5 ★' }, { k: '4', l: '4 ★' }, { k: 'low', l: '3 ★ & below' }].map(function (f) {
                  return '<button type="button" class="filter-pill ' + (starFilter === f.k ? 'active' : '') + '" data-rev-star="' + f.k + '">' + f.l + '</button>';
                }).join('') +
              '</div>' +
              '<div class="segmented">' +
                [{ k: 'all', l: 'All' }, { k: 'unreplied', l: 'Needs Reply' }, { k: 'replied', l: 'Replied' }].map(function (r) {
                  return '<button type="button" class="segmented-btn ' + (replyFilter === r.k ? 'active' : '') + '" data-rev-rep="' + r.k + '">' + r.l + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        (filtered.length
          ? '<div style="display:flex;flex-direction:column;gap:14px;">' +
              filtered.map(function (rev) {
                var isEditing = editingReviewId === rev.id;
                return (
                  '<article class="card"><div class="card-body">' +
                    '<div class="flex-between flex-wrap">' +
                      '<div class="flex-row">' +
                        '<span class="avatar avatar-md">' + U.escapeHTML(U.getInitials(rev.studentName)) + '</span>' +
                        '<div>' +
                          '<div class="flex-row flex-wrap">' +
                            '<span class="fw-700">' + U.escapeHTML(rev.studentName) + '</span>' +
                            '<span class="badge badge-accent">Verified Learner</span>' +
                            (rev.outcomeBadge ? '<span class="outcome-badge">' + U.icon('award') + ' ' + U.escapeHTML(rev.outcomeBadge) + '</span>' : '') +
                          '</div>' +
                          '<div class="text-muted mt-2">' + U.escapeHTML(rev.courseTitle) + ' • ' + U.formatDate(rev.date) + '</div>' +
                        '</div>' +
                      '</div>' +
                      '<div style="font-size:16px;">' + U.renderStars(rev.rating) + '</div>' +
                    '</div>' +
                    '<p class="mt-3">' + U.escapeHTML(rev.comment) + '</p>' +

                    (rev.reply && !isEditing
                      ? '<div class="mt-3" style="padding:12px 14px;border-left:3px solid var(--accent);background:var(--bg-subtle);border-radius:0 10px 10px 0;">' +
                          '<div class="flex-between"><span class="fw-600 text-sm">Educator Response</span><button type="button" class="btn btn-ghost btn-xs" data-edit-reply="' + U.escapeHTML(rev.id) + '">Edit</button></div>' +
                          '<p class="text-sm mt-2">' + U.escapeHTML(rev.reply) + '</p>' +
                        '</div>'
                      : '') +

                    (isEditing || !rev.reply
                      ? (isEditing
                          ? '<form class="mt-3" data-reply-form="' + U.escapeHTML(rev.id) + '">' +
                              '<textarea class="textarea" id="reply-box-' + U.escapeHTML(rev.id) + '" placeholder="Write an encouraging public educator reply..." required>' + U.escapeHTML(rev.reply || '') + '</textarea>' +
                              '<div class="flex-row mt-2" style="justify-content:flex-end;">' +
                                '<button type="button" class="btn btn-secondary btn-xs" id="cancel-reply-btn">Cancel</button>' +
                                '<button type="submit" class="btn btn-primary btn-xs">Publish Educator Reply</button>' +
                              '</div>' +
                            '</form>'
                          : '<div class="mt-3"><button type="button" class="btn btn-cyan btn-xs" data-edit-reply="' + U.escapeHTML(rev.id) + '">Reply as Educator</button></div>')
                      : '') +
                  '</div></article>'
                );
              }).join('') +
            '</div>'
          : '<div class="card">' + U.renderEmptyState({
              icon: 'star',
              title: 'No student reviews match these filters',
              subtitle: 'Clear filters to view all learner feedback.',
              actionLabel: 'Clear Filters',
              actionId: 'rev-clear-btn'
            }) + '</div>') +
      '</div>';

    container.querySelectorAll('[data-rev-star]').forEach(function (btn) {
      btn.addEventListener('click', function () { starFilter = btn.getAttribute('data-rev-star'); render(container); });
    });
    container.querySelectorAll('[data-rev-rep]').forEach(function (btn) {
      btn.addEventListener('click', function () { replyFilter = btn.getAttribute('data-rev-rep'); render(container); });
    });
    var clr = document.getElementById('rev-clear-btn');
    if (clr) clr.addEventListener('click', function () { starFilter = 'all'; replyFilter = 'all'; render(container); });

    container.querySelectorAll('[data-edit-reply]').forEach(function (btn) {
      btn.addEventListener('click', function () { editingReviewId = btn.getAttribute('data-edit-reply'); render(container); });
    });

    var cancelBtn = document.getElementById('cancel-reply-btn');
    if (cancelBtn) cancelBtn.addEventListener('click', function () { editingReviewId = null; render(container); });

    container.querySelectorAll('[data-reply-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var id = form.getAttribute('data-reply-form');
        var val = document.getElementById('reply-box-' + id).value;
        S.replyToReview(id, val);
        editingReviewId = null;
        U.toast('Educator reply published', 'success');
      });
    });
  }

  App.Views = App.Views || {};
  App.Views.reviews = { render: render };
})(window.App = window.App || {});
