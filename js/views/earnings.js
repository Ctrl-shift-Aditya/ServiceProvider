(function (App) {
  'use strict';

  var activeTab = 'earnings'; // 'earnings' | 'payouts'
  var dateFilter = 'all';     // 'all' | '7' | '30'

  function filterByDays(list) {
    if (dateFilter === 'all') return list;
    var cutoff = App.MockData.offsetDateISO(-Number(dateFilter));
    return list.filter(function (row) { return row.date >= cutoff; });
  }

  function render(container, params) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var fin = S.getFinancialSummary();

    if (params && params.action === 'withdraw') {
      setTimeout(function () { openWithdrawModal(); }, 0);
    }

    var txns = filterByDays(state.transactions);
    var payouts = filterByDays(state.payouts);

    container.innerHTML =
      '<div class="section-stack">' +
        '<div class="kpi-grid">' +
          '<div class="card kpi-card">' +
            '<div class="kpi-top"><span class="kpi-label">Available for Payout</span><span class="kpi-icon lime">' + U.icon('wallet') + '</span></div>' +
            '<div class="kpi-value tabular-nums" style="color:var(--lime);">' + U.formatINR(fin.availableForPayout) + '</div>' +
            '<div class="kpi-meta"><button type="button" class="btn btn-primary btn-xs" id="earn-withdraw-btn">Withdraw Tuition</button></div>' +
          '</div>' +
          '<div class="card kpi-card">' +
            '<div class="kpi-top"><span class="kpi-label">In Refund Window</span><span class="kpi-icon yellow">' + U.icon('clock') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + U.formatINR(fin.refundWindow) + '</div>' +
            '<div class="kpi-meta"><span>Pending clearance from active cohorts</span></div>' +
          '</div>' +
          '<div class="card kpi-card">' +
            '<div class="kpi-top"><span class="kpi-label">This Month\'s Tuition</span><span class="kpi-icon cyan">' + U.icon('bar-chart-2') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + U.formatINR(fin.thisMonthTuition) + '</div>' +
            '<div class="kpi-meta"><span class="trend-up">+21%</span><span>vs previous month</span></div>' +
          '</div>' +
          '<div class="card kpi-card">' +
            '<div class="kpi-top"><span class="kpi-label">Platform Commission</span><span class="kpi-icon">' + U.icon('shield') + '</span></div>' +
            '<div class="kpi-value tabular-nums">' + U.formatINR(fin.totalCommission) + '</div>' +
            '<div class="kpi-meta"><span>Verified Educator 12% fee</span></div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header flex-wrap">' +
            '<div class="tabs-bar" style="border-bottom:none;">' +
              '<button type="button" class="tab-btn ' + (activeTab === 'earnings' ? 'active' : '') + '" data-earn-tab="earnings">Enrolment Earnings <span class="tab-count">' + txns.length + '</span></button>' +
              '<button type="button" class="tab-btn ' + (activeTab === 'payouts' ? 'active' : '') + '" data-earn-tab="payouts">Payout History <span class="tab-count">' + payouts.length + '</span></button>' +
            '</div>' +
            '<div class="flex-row">' +
              '<select id="earn-date-filter" class="select" style="max-width:150px;">' +
                '<option value="all" ' + (dateFilter === 'all' ? 'selected' : '') + '>All Time</option>' +
                '<option value="30" ' + (dateFilter === '30' ? 'selected' : '') + '>Last 30 Days</option>' +
                '<option value="7" ' + (dateFilter === '7' ? 'selected' : '') + '>Last 7 Days</option>' +
              '</select>' +
              '<button type="button" class="btn btn-violet btn-sm" id="earn-export-csv">' + U.icon('download') + ' Export CSV</button>' +
            '</div>' +
          '</div>' +

          (activeTab === 'earnings'
            ? (txns.length
                ? '<div class="table-wrap"><table class="data-table"><thead><tr>' +
                    '<th>Txn ID</th><th>Session</th><th>Date</th><th>Learner &amp; Course</th><th>Gross Fee</th><th>Platform Fee</th><th>Net Tuition</th><th>Status</th><th>Receipt</th>' +
                  '</tr></thead><tbody>' +
                  txns.map(function (t) {
                    var hasSes = !!S.getSession(t.sessionId);
                    return (
                      '<tr>' +
                        '<td class="mono fw-600">' + U.escapeHTML(t.id) + '</td>' +
                        '<td class="mono">#' + U.escapeHTML(t.sessionId) + '</td>' +
                        '<td class="tabular-nums">' + U.formatDate(t.date) + '</td>' +
                        '<td><div class="fw-600">' + U.escapeHTML(t.studentName) + '</div><div class="text-muted">' + U.escapeHTML(t.courseTitle) + '</div></td>' +
                        '<td class="tabular-nums">' + U.formatINR(t.gross) + '</td>' +
                        '<td class="tabular-nums text-muted">-' + U.formatINR(t.commission) + '</td>' +
                        '<td class="tabular-nums fw-700" style="color:var(--lime);">' + U.formatINR(t.net) + '</td>' +
                        '<td>' + U.statusBadgeHTML(t.status) + '</td>' +
                        '<td>' + (hasSes ? '<button type="button" class="btn btn-cyan btn-xs" data-view-invoice="' + U.escapeHTML(t.sessionId) + '">' + U.icon('printer') + ' GST Receipt</button>' : '<span class="text-muted">Batch Settled</span>') + '</td>' +
                      '</tr>'
                    );
                  }).join('') +
                  '</tbody></table></div>'
                : U.renderEmptyState({ icon: 'wallet', title: 'No tuition records in this range', subtitle: 'Adjust your date filter to inspect older settlements.' }))
            : (payouts.length
                ? '<div class="table-wrap"><table class="data-table"><thead><tr>' +
                    '<th>Payout ID</th><th>Date</th><th>Destination Account</th><th>UTR / Reference</th><th>Amount</th><th>Status</th>' +
                  '</tr></thead><tbody>' +
                  payouts.map(function (p) {
                    return (
                      '<tr>' +
                        '<td class="mono fw-700">' + U.escapeHTML(p.id) + '</td>' +
                        '<td class="tabular-nums">' + U.formatDate(p.date) + '</td>' +
                        '<td>' + U.escapeHTML(p.accountLabel) + '</td>' +
                        '<td class="mono text-muted">' + U.escapeHTML(p.utr) + '</td>' +
                        '<td class="tabular-nums fw-700">' + U.formatINR(p.amount) + '</td>' +
                        '<td>' + U.statusBadgeHTML(p.status) + '</td>' +
                      '</tr>'
                    );
                  }).join('') +
                  '</tbody></table></div>'
                : U.renderEmptyState({ icon: 'wallet', title: 'No payouts yet', subtitle: 'Withdraw available tuition to see bank/UPI transfers here.' }))) +
        '</div>' +
      '</div>';

    document.getElementById('earn-withdraw-btn').addEventListener('click', openWithdrawModal);

    container.querySelectorAll('[data-earn-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-earn-tab');
        render(container);
      });
    });

    document.getElementById('earn-date-filter').addEventListener('change', function (e) {
      dateFilter = e.target.value;
      render(container);
    });

    document.getElementById('earn-export-csv').addEventListener('click', function () {
      if (activeTab === 'earnings') {
        U.downloadCSV('vidyaedge-tuition-earnings.csv',
          ['Txn ID', 'Session ID', 'Date', 'Learner', 'Course', 'Gross Fee INR', 'Platform Fee INR', 'Net Tuition INR', 'Status'],
          txns.map(function (t) { return [t.id, t.sessionId, t.date, t.studentName, t.courseTitle, t.gross, t.commission, t.net, t.status]; }));
      } else {
        U.downloadCSV('vidyaedge-payout-history.csv',
          ['Payout ID', 'Date', 'Account', 'UTR', 'Amount INR', 'Status'],
          payouts.map(function (p) { return [p.id, p.date, p.accountLabel, p.utr, p.amount, p.status]; }));
      }
    });

    container.querySelectorAll('[data-view-invoice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openInvoiceModal(btn.getAttribute('data-view-invoice'));
      });
    });
  }

  function openWithdrawModal() {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var fin = S.getFinancialSummary();

    U.openModal({
      title: 'Withdraw Tuition Balance',
      bodyHTML:
        '<form id="withdraw-form" style="display:flex;flex-direction:column;gap:14px;">' +
          '<div class="card" style="padding:12px 14px;background:var(--bg-subtle);border-radius:12px;">' +
            '<div class="text-muted">Available for Payout</div>' +
            '<div class="fw-700 tabular-nums" style="font-size:22px;color:var(--teal);">' + U.formatINR(fin.availableForPayout) + '</div>' +
          '</div>' +
          '<div class="form-field">' +
            '<label class="form-label">Destination Bank / UPI</label>' +
            '<select class="select" id="wd-account">' +
              state.payoutAccounts.map(function (a) {
                return '<option value="' + U.escapeHTML(a.id) + '" ' + (a.isDefault ? 'selected' : '') + '>' + U.escapeHTML(a.label + ' (' + a.detail + ')') + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="form-field">' +
            '<div class="flex-between"><label class="form-label">Amount (₹)</label><button type="button" class="btn btn-ghost btn-xs" id="wd-max-btn">Use Max</button></div>' +
            '<input type="number" min="100" max="' + fin.availableForPayout + '" class="input tabular-nums" id="wd-amount" value="' + Math.min(fin.availableForPayout, 10000) + '" required />' +
            '<div class="form-error" id="wd-err" hidden>Enter an amount between ₹100 and ' + U.formatINR(fin.availableForPayout) + '.</div>' +
          '</div>' +
        '</form>',
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="wd-cancel">Cancel</button>' +
        '<button type="submit" form="withdraw-form" class="btn btn-primary" ' + (fin.availableForPayout < 100 ? 'disabled' : '') + '>Confirm Withdrawal</button>',
      onMount: function () {
        document.getElementById('wd-cancel').addEventListener('click', U.closeModal);
        document.getElementById('wd-max-btn').addEventListener('click', function () {
          document.getElementById('wd-amount').value = fin.availableForPayout;
        });
        document.getElementById('withdraw-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var amt = Number(document.getElementById('wd-amount').value);
          var accId = document.getElementById('wd-account').value;
          if (!amt || amt < 100 || amt > fin.availableForPayout) {
            document.getElementById('wd-err').hidden = false;
            return;
          }
          var rec = S.requestPayout(accId, amt);
          if (rec) {
            U.closeModal();
            activeTab = 'payouts';
            U.toast('Tuition payout of ' + U.formatINR(rec.amount) + ' initiated (' + rec.id + ')', 'success');
          }
        });
      }
    });
  }

  function openInvoiceModal(sessionId) {
    var U = App.Utils;
    var state = App.Store.getState();
    var ses = App.Store.getSession(sessionId);
    if (!ses) return;

    var cgst = Math.round(ses.gstAmount / 2);
    var sgst = ses.gstAmount - cgst;
    var invoiceNo = 'EDU-' + ses.id.replace('VE-', '2026-');

    var invoiceMarkup =
      '<div style="display:flex;flex-direction:column;gap:16px;">' +
        '<div class="flex-between" style="border-bottom:1px solid var(--border-default);padding-bottom:12px;">' +
          '<div>' +
            '<div class="fw-700" style="font-size:18px;">' + U.escapeHTML(state.profile.businessName) + '</div>' +
            '<div class="text-muted">GSTIN: <span class="mono">' + U.escapeHTML(state.profile.gstin) + '</span> • ' + U.escapeHTML(state.profile.location) + '</div>' +
          '</div>' +
          '<div style="text-align:right;">' +
            '<div class="fw-700 mono">' + U.escapeHTML(invoiceNo) + '</div>' +
            '<div class="text-muted">Session #' + U.escapeHTML(ses.id) + ' • ' + U.formatDate(ses.date) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="flex-between" style="align-items:flex-start;">' +
          '<div><div class="text-muted">Learner / Student</div><div class="fw-700">' + U.escapeHTML(ses.studentName) + '</div><div class="text-sm">' + U.escapeHTML(ses.studentEmail) + '</div></div>' +
          '<div style="text-align:right;"><div class="text-muted">Place of Supply</div><div class="fw-600">Maharashtra (27)</div></div>' +
        '</div>' +
        '<table class="data-table" style="border:1px solid var(--border-default);">' +
          '<thead><tr><th>Tuition Description (SAC 999293)</th><th style="text-align:right;">Amount</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>' + U.escapeHTML(ses.courseTitle + ' (' + ses.batchCode + ')') + '</td><td class="tabular-nums" style="text-align:right;">' + U.formatINR(ses.baseFee) + '</td></tr>' +
            (ses.addons || []).map(function (a) {
              return '<tr><td>Add-on: ' + U.escapeHTML(a.name) + '</td><td class="tabular-nums" style="text-align:right;">' + U.formatINR(a.price) + '</td></tr>';
            }).join('') +
            '<tr><td>CGST (9%)</td><td class="tabular-nums" style="text-align:right;">' + U.formatINR(cgst) + '</td></tr>' +
            '<tr><td>SGST (9%)</td><td class="tabular-nums" style="text-align:right;">' + U.formatINR(sgst) + '</td></tr>' +
            '<tr style="background:var(--bg-subtle);"><td class="fw-700">Total Tuition Paid</td><td class="tabular-nums fw-700" style="text-align:right;">' + U.formatINR(ses.totalAmount) + '</td></tr>' +
          '</tbody>' +
        '</table>' +
        '<div class="text-muted">Computer-generated GST Tuition Fee Receipt issued by ' + U.escapeHTML(state.profile.businessName) + ' via ' + U.escapeHTML(state.config.brandName) + '.</div>' +
      '</div>';

    U.openModal({
      title: 'GST Tuition Fee Receipt — ' + invoiceNo,
      large: true,
      bodyHTML: invoiceMarkup,
      footerHTML:
        '<button type="button" class="btn btn-secondary" id="inv-close">Close</button>' +
        '<button type="button" class="btn btn-cyan" id="inv-print">' + U.icon('printer') + ' Print / Save PDF</button>',
      onMount: function () {
        document.getElementById('inv-close').addEventListener('click', U.closeModal);
        document.getElementById('inv-print').addEventListener('click', function () {
          var printRoot = document.getElementById('print-invoice-root');
          if (printRoot) printRoot.innerHTML = invoiceMarkup;
          window.print();
        });
      }
    });
  }

  App.Views = App.Views || {};
  App.Views.tuition = {
    render: render,
    openWithdrawModal: openWithdrawModal,
    openInvoiceModal: openInvoiceModal
  };
  App.Views.earnings = App.Views.tuition;
})(window.App = window.App || {});
