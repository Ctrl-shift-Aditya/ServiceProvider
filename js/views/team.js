(function (App) {
  'use strict';

  function render(container) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();

    container.innerHTML =
      '<div class="section-stack">' +
        '<div class="toolbar-row">' +
          '<div><div class="fw-700" style="font-size:16px;">Faculty, Mentors &amp; Teaching Assistants (' + state.faculty.length + ')</div><div class="text-muted">Manage live class availability and assign cohorts or 1-on-1 trials</div></div>' +
          '<button type="button" class="btn btn-violet btn-sm" id="fac-add-btn">' + U.icon('plus') + ' Add Faculty</button>' +
        '</div>' +

        '<div class="cards-grid-2">' +
          state.faculty.map(function (f) {
            var activeBatches = state.sessions.filter(function (s) {
              return s.facultyId === f.id && s.status !== 'completed' && s.status !== 'cancelled';
            }).length;
            return (
              '<article class="card"><div class="card-body">' +
                '<div class="flex-between">' +
                  '<div class="flex-row">' +
                    '<span class="avatar avatar-lg">' + U.escapeHTML(U.getInitials(f.name)) + '</span>' +
                    '<div>' +
                      '<div class="fw-700" style="font-size:15px;">' + U.escapeHTML(f.name) + '</div>' +
                      '<div class="text-muted">' + U.escapeHTML(f.role) + '</div>' +
                    '</div>' +
                  '</div>' +
                  U.statusBadgeHTML(f.status) +
                '</div>' +
                '<div class="cards-grid-3 mt-4" style="padding:12px 14px;background:var(--bg-subtle);border-radius:8px;gap:12px;">' +
                  '<div><div class="text-muted" style="font-size:13px;">Subject Focus</div><div class="fw-600 text-sm">' + U.escapeHTML(f.specialisation) + '</div></div>' +
                  '<div><div class="text-muted" style="font-size:13px;">Active Sessions</div><div class="fw-700 tabular-nums">' + activeBatches + '</div></div>' +
                  '<div><div class="text-muted" style="font-size:13px;">Learner Rating</div><div class="fw-700 tabular-nums">' + f.rating + ' ★</div></div>' +
                '</div>' +
                '<div class="flex-between flex-wrap mt-4">' +
                  '<span class="text-muted">' + U.icon('phone') + ' ' + U.escapeHTML(f.phone) + '</span>' +
                  '<div class="flex-row">' +
                    '<select class="select" style="min-height:36px;height:36px;width:auto;font-size:13px;" data-fac-status="' + U.escapeHTML(f.id) + '">' +
                      '<option value="available" ' + (f.status === 'available' ? 'selected' : '') + '>Available</option>' +
                      '<option value="in_class" ' + (f.status === 'in_class' ? 'selected' : '') + '>In Live Class</option>' +
                      '<option value="reviewing" ' + (f.status === 'reviewing' ? 'selected' : '') + '>Reviewing Assignments</option>' +
                      '<option value="off_duty" ' + (f.status === 'off_duty' ? 'selected' : '') + '>Off Duty</option>' +
                    '</select>' +
                    '<button type="button" class="btn btn-cyan btn-xs" data-view-fac-sessions="' + U.escapeHTML(f.id) + '">View Assigned Sessions</button>' +
                  '</div>' +
                '</div>' +
              '</div></article>'
            );
          }).join('') +
        '</div>' +
      '</div>';

    document.getElementById('fac-add-btn').addEventListener('click', openAddFacultyModal);

    container.querySelectorAll('[data-fac-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        S.updateFacultyStatus(sel.getAttribute('data-fac-status'), sel.value);
        U.toast('Faculty availability updated', 'success');
      });
    });

    container.querySelectorAll('[data-view-fac-sessions]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.location.hash = '#sessions?faculty=' + encodeURIComponent(btn.getAttribute('data-view-fac-sessions'));
      });
    });
  }

  function openAddFacultyModal() {
    var U = App.Utils;
    U.openModal({
      title: 'Add Faculty / Subject Mentor',
      bodyHTML:
        '<form id="add-faculty-form" class="form-grid">' +
          '<div class="form-field"><label class="form-label">Full Name</label><input type="text" class="input" id="fm-name" placeholder="e.g. Prof. Siddharth Rao" required /></div>' +
          '<div class="form-field"><label class="form-label">Role</label><input type="text" class="input" id="fm-role" placeholder="e.g. Chemistry Mentor" required /></div>' +
          '<div class="form-field"><label class="form-label">Subject Specialisation</label><input type="text" class="input" id="fm-spec" placeholder="e.g. Organic Chemistry (JEE/NEET)" required /></div>' +
          '<div class="form-field"><label class="form-label">Phone Number</label><input type="text" class="input" id="fm-phone" placeholder="+91 98230 55110" required /></div>' +
        '</form>',
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="fm-cancel">Cancel</button>' +
        '<button type="submit" form="add-faculty-form" class="btn btn-primary">Add Faculty</button>',
      onMount: function () {
        document.getElementById('fm-cancel').addEventListener('click', U.closeModal);
        document.getElementById('add-faculty-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var f = App.Store.addFacultyMember({
            name: document.getElementById('fm-name').value.trim(),
            role: document.getElementById('fm-role').value.trim(),
            specialisation: document.getElementById('fm-spec').value.trim(),
            phone: document.getElementById('fm-phone').value.trim()
          });
          U.closeModal();
          U.toast(f.name + ' added to faculty roster', 'success');
        });
      }
    });
  }

  App.Views = App.Views || {};
  App.Views.faculty = { render: render };
  App.Views.team = App.Views.faculty;
})(window.App = window.App || {});
