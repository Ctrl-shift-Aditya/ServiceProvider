(function (App) {
  'use strict';

  var activeTab = 'profile'; // 'profile' | 'kyc' | 'payouts' | 'preferences'

  function render(container, params) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();

    if (params && params.tab) activeTab = params.tab;

    var tabs = [
      { k: 'profile', l: 'Academy Profile' },
      { k: 'kyc', l: 'Credentials &amp; KYC' },
      { k: 'payouts', l: 'Payout Accounts' },
      { k: 'preferences', l: 'Preferences &amp; Demo Controls' }
    ];

    var tabContent = '';
    if (activeTab === 'profile') {
      tabContent =
        '<form id="settings-profile-form" class="form-grid">' +
          '<div class="form-field"><label class="form-label">Academy / Institute Name</label><input type="text" class="input" id="sp-biz" value="' + U.escapeHTML(state.profile.businessName) + '" required /></div>' +
          '<div class="form-field"><label class="form-label">Lead Educator Name</label><input type="text" class="input" id="sp-owner" value="' + U.escapeHTML(state.profile.ownerName) + '" required /></div>' +
          '<div class="form-field"><label class="form-label">Phone</label><input type="text" class="input" id="sp-phone" value="' + U.escapeHTML(state.profile.phone) + '" required /></div>' +
          '<div class="form-field"><label class="form-label">Email</label><input type="email" class="input" id="sp-email" value="' + U.escapeHTML(state.profile.email) + '" required /></div>' +
          '<div class="form-field"><label class="form-label">Teaching Experience (Years)</label><input type="number" min="1" class="input" id="sp-exp" value="' + state.profile.experienceYears + '" /></div>' +
          '<div class="form-field"><label class="form-label">Languages Taught (comma-separated)</label><input type="text" class="input" id="sp-langs" value="' + U.escapeHTML((state.profile.languages || []).join(', ')) + '" /></div>' +
          '<div class="form-field full"><label class="form-label">Subjects Taught (comma-separated)</label><input type="text" class="input" id="sp-subjects" value="' + U.escapeHTML((state.profile.subjects || []).join(', ')) + '" /></div>' +
          '<div class="form-field full"><label class="form-label">Grade / Learner Audience Focus</label><input type="text" class="input" id="sp-audience" value="' + U.escapeHTML(state.profile.audienceFocus || '') + '" /></div>' +
          '<div class="form-field full"><label class="form-label">Educator &amp; Academy Bio</label><textarea class="textarea" id="sp-bio">' + U.escapeHTML(state.profile.bio) + '</textarea></div>' +
          '<div class="form-field full" style="align-items:flex-end;"><button type="submit" class="btn btn-primary">Save Academy Profile</button></div>' +
        '</form>';
    } else if (activeTab === 'kyc') {
      var verifiedCount = state.kyc.filter(function (k) { return k.status === 'verified'; }).length;
      var kycPct = Math.round((verifiedCount / state.kyc.length) * 100);
      tabContent =
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div style="padding:14px;border-radius:10px;background:var(--bg-subtle);">' +
            '<div class="flex-between"><span class="fw-700">Educator Verification Progress</span><span class="tabular-nums fw-700">' + verifiedCount + ' of ' + state.kyc.length + ' Verified (' + kycPct + '%)</span></div>' +
            '<div class="progress-track mt-2"><div class="progress-fill teal" style="width:' + kycPct + '%"></div></div>' +
          '</div>' +
          '<div class="cards-grid-2">' +
            state.kyc.map(function (k) {
              return (
                '<div class="card" style="padding:16px;border-radius:12px;">' +
                  '<div class="flex-between"><span class="fw-700">' + U.escapeHTML(k.title) + '</span>' + U.statusBadgeHTML(k.status) + '</div>' +
                  '<div class="text-muted mt-2">' + (k.docRef ? 'Ref: <span class="mono">' + U.escapeHTML(k.docRef) + '</span>' : 'Pending submission') + '</div>' +
                  '<div class="mt-3">' +
                    (k.status === 'pending'
                      ? '<button type="button" class="btn btn-violet btn-xs" data-kyc-upload="' + U.escapeHTML(k.id) + '">Upload Credential</button>'
                      : '<span class="text-muted">Updated: ' + U.formatDate(k.updatedAt) + '</span>') +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    } else if (activeTab === 'payouts') {
      tabContent =
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div class="flex-between">' +
            '<div><div class="fw-700">Tuition Settlement Accounts</div><div class="text-muted">Manage bank accounts &amp; UPI IDs for payouts</div></div>' +
            '<button type="button" class="btn btn-primary btn-sm" id="add-payout-acc-btn">' + U.icon('plus') + ' Add Bank / UPI</button>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
            state.payoutAccounts.map(function (acc) {
              return (
                '<div class="flex-between" style="padding:14px;border:1px solid var(--border-default);border-radius:10px;">' +
                  '<div><div class="fw-700">' + U.escapeHTML(acc.label) + (acc.isDefault ? ' <span class="badge badge-teal">Default</span>' : '') + '</div>' +
                  '<div class="text-muted">' + U.escapeHTML(acc.detail) + '</div></div>' +
                  (!acc.isDefault ? '<button type="button" class="btn btn-secondary btn-xs" data-set-default-acc="' + U.escapeHTML(acc.id) + '">Set Default</button>' : '') +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    } else {
      tabContent =
        '<div style="display:flex;flex-direction:column;gap:18px;">' +
          '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:14px;border-radius:12px;">' +
            '<div class="fw-700">Class Reminders &amp; Appearance</div>' +
            prefRow('Trial &amp; Enrolment Alerts', 'Notify immediately when a student books a trial or cohort seat', 'pref-trials', state.preferences.trialAlerts) +
            prefRow('Live Class Reminders', 'Send 15-minute pre-class alert to faculty &amp; learners', 'pref-reminders', state.preferences.classReminders) +
            prefRow('Tuition Payout Emails', 'Receive GST summary &amp; UTR emails after withdrawals', 'pref-payouts', state.preferences.payoutEmails) +
            '<div class="flex-between" style="padding-top:10px;border-top:1px solid var(--border-default);">' +
              '<div><div class="fw-600">Dark Mode Appearance</div><div class="text-muted">Deep midnight navy workspace persisted across refreshes</div></div>' +
              '<label class="switch"><input type="checkbox" id="pref-dark-toggle" ' + (state.theme === 'dark' ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
            '</div>' +
          '</div>' +

          '<div class="card" style="padding:18px;border-color:var(--danger);background:var(--danger-soft);border-radius:12px;">' +
            '<div class="flex-between flex-wrap">' +
              '<div><div class="fw-700" style="color:var(--danger-text);">Demo Data Controls</div><div class="text-sm" style="color:var(--danger-text);">Restore all cohorts, sessions, tuition payouts, inbox chats, and academy profile to initial seed data.</div></div>' +
              '<button type="button" class="btn btn-danger btn-sm" id="settings-reset-demo-btn">' + U.icon('rotate-ccw') + ' Reset Demo Data</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="card">' +
        '<div class="tabs-bar" style="padding:0 16px;">' +
          tabs.map(function (t) {
            return '<button type="button" class="tab-btn ' + (activeTab === t.k ? 'active' : '') + '" data-set-tab="' + t.k + '">' + t.l + '</button>';
          }).join('') +
        '</div>' +
        '<div class="card-body">' + tabContent + '</div>' +
      '</div>';

    container.querySelectorAll('[data-set-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { activeTab = btn.getAttribute('data-set-tab'); render(container); });
    });

    if (activeTab === 'profile') {
      document.getElementById('settings-profile-form').addEventListener('submit', function (e) {
        e.preventDefault();
        S.updateProfile({
          businessName: document.getElementById('sp-biz').value.trim(),
          ownerName: document.getElementById('sp-owner').value.trim(),
          phone: document.getElementById('sp-phone').value.trim(),
          email: document.getElementById('sp-email').value.trim(),
          experienceYears: Number(document.getElementById('sp-exp').value) || 1,
          languages: document.getElementById('sp-langs').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          subjects: document.getElementById('sp-subjects').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          audienceFocus: document.getElementById('sp-audience').value.trim(),
          bio: document.getElementById('sp-bio').value.trim()
        });
        U.toast('Academy profile saved', 'success');
      });
    } else if (activeTab === 'kyc') {
      container.querySelectorAll('[data-kyc-upload]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var kycId = btn.getAttribute('data-kyc-upload');
          U.openModal({
            title: 'Upload Credential / Demo Lecture',
            bodyHTML:
              '<form id="kyc-upload-form" style="display:flex;flex-direction:column;gap:12px;">' +
                '<div class="form-field"><label class="form-label">Credential / Video Reference ID</label><input type="text" class="input mono" id="kyc-doc-ref" value="VE-DEMO-LECTURE-2026" required /></div>' +
                '<div class="form-field"><label class="form-label">Select File (Simulated)</label><input type="file" class="input" style="padding:6px;" /></div>' +
              '</form>',
            footerHTML: '<button type="button" class="btn btn-secondary" id="kyc-cancel">Cancel</button><button type="submit" form="kyc-upload-form" class="btn btn-primary">Submit for Review</button>',
            onMount: function () {
              document.getElementById('kyc-cancel').addEventListener('click', U.closeModal);
              document.getElementById('kyc-upload-form').addEventListener('submit', function (e) {
                e.preventDefault();
                S.simulateKycUpload(kycId, document.getElementById('kyc-doc-ref').value.trim());
                U.closeModal();
                U.toast('Credential submitted — status moved to Under Review', 'success');
              });
            }
          });
        });
      });
    } else if (activeTab === 'payouts') {
      document.getElementById('add-payout-acc-btn').addEventListener('click', function () {
        U.openModal({
          title: 'Add Bank Account or UPI ID',
          bodyHTML:
            '<form id="add-acc-form" style="display:flex;flex-direction:column;gap:12px;">' +
              '<div class="form-field"><label class="form-label">Account Type</label><select class="select" id="acc-type"><option value="upi">UPI VPA</option><option value="bank">Bank Account</option></select></div>' +
              '<div class="form-field"><label class="form-label">Account Label / UPI ID</label><input type="text" class="input" id="acc-label" placeholder="e.g. horizon@icici or ICICI •••• 3104" required /></div>' +
              '<div class="form-field"><label class="form-label">IFSC / Verification Note</label><input type="text" class="input" id="acc-detail" placeholder="e.g. ICIC0000412" /></div>' +
            '</form>',
          footerHTML: '<button type="button" class="btn btn-secondary" id="acc-cancel">Cancel</button><button type="submit" form="add-acc-form" class="btn btn-primary">Save Account</button>',
          onMount: function () {
            document.getElementById('acc-cancel').addEventListener('click', U.closeModal);
            document.getElementById('add-acc-form').addEventListener('submit', function (e) {
              e.preventDefault();
              S.addPayoutAccount({
                type: document.getElementById('acc-type').value,
                label: document.getElementById('acc-label').value.trim(),
                detail: document.getElementById('acc-detail').value.trim()
              });
              U.closeModal();
              U.toast('Payout account added', 'success');
            });
          }
        });
      });
      container.querySelectorAll('[data-set-default-acc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.setDefaultPayoutAccount(btn.getAttribute('data-set-default-acc'));
          U.toast('Default payout account updated', 'success');
        });
      });
    } else {
      document.getElementById('pref-trials').addEventListener('change', function (e) { S.updatePreferences({ trialAlerts: e.target.checked }); U.toast('Preferences saved', 'info'); });
      document.getElementById('pref-reminders').addEventListener('change', function (e) { S.updatePreferences({ classReminders: e.target.checked }); U.toast('Preferences saved', 'info'); });
      document.getElementById('pref-payouts').addEventListener('change', function (e) { S.updatePreferences({ payoutEmails: e.target.checked }); U.toast('Preferences saved', 'info'); });
      document.getElementById('pref-dark-toggle').addEventListener('change', function (e) { S.setTheme(e.target.checked ? 'dark' : 'light'); });
      document.getElementById('settings-reset-demo-btn').addEventListener('click', openResetDemoModal);
    }
  }

  function prefRow(title, sub, id, checked) {
    return (
      '<div class="flex-between">' +
        '<div><div class="fw-600">' + title + '</div><div class="text-muted">' + sub + '</div></div>' +
        '<label class="switch"><input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
      '</div>'
    );
  }

  function openResetDemoModal() {
    var U = App.Utils;
    U.openModal({
      title: 'Reset Demo Data?',
      bodyHTML: '<p>This will erase all live changes made during this session (approved trials, new courses, payouts, inbox messages, and academy edits) and restore the original VidyaEdge seed data.</p>',
      footerHTML: '<button type="button" class="btn btn-secondary" id="reset-cancel">Cancel</button><button type="button" class="btn btn-danger" id="reset-confirm">Restore Seed Data</button>',
      onMount: function () {
        document.getElementById('reset-cancel').addEventListener('click', U.closeModal);
        document.getElementById('reset-confirm').addEventListener('click', function () {
          App.Store.resetDemoData();
          U.closeModal();
          U.toast('Demo data restored to initial state', 'success');
        });
      }
    });
  }

  App.Views = App.Views || {};
  App.Views.settings = {
    render: render,
    openResetDemoModal: openResetDemoModal
  };
})(window.App = window.App || {});
