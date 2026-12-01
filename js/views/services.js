(function (App) {
  'use strict';

  var activeCategory = 'All';
  var searchQuery = '';
  var lastContainer = null;
  var wizard = null;

  function buildWizardState(courseId) {
    var state = App.Store.getState();
    var existing = courseId ? state.courses.find(function (c) { return c.id === courseId; }) : null;
    return {
      step: 1,
      courseId: existing ? existing.id : null,
      title: existing ? existing.title : '',
      code: existing && existing.code ? existing.code : '',
      providerName: existing && existing.providerName ? existing.providerName : (state.profile.ownerName || ''),
      category: existing ? existing.category : (state.config.categories[0] || 'Cohort / Live Batch'),
      tags: existing && existing.tags ? existing.tags : '',
      description: existing ? existing.description : '',
      offeringType: existing && existing.offeringType ? existing.offeringType : 'package',
      currency: existing && existing.currency ? existing.currency : 'INR',
      price: existing ? existing.price : '',
      totalUnits: existing && existing.totalUnits ? existing.totalUnits : 5,
      unitName: existing && existing.unitName ? existing.unitName : 'sessions',
      validityDays: existing && existing.validityDays ? existing.validityDays : 90,
      billingCycle: existing && existing.billingCycle ? existing.billingCycle : 'Monthly',
      trialDays: existing && existing.trialDays !== undefined ? existing.trialDays : 0,
      durationMins: existing ? existing.durationMins : 60,
      seatCapacity: existing ? existing.seatCapacity : 25
    };
  }

  function render(container, params) {
    lastContainer = container;
    if (params && params.action === 'add') {
      wizard = buildWizardState(null);
      if (window.location.hash !== '#courses') history.replaceState(null, '', '#courses');
    }
    if (wizard) {
      renderWizard(container);
      return;
    }

    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();

    var categories = ['All'].concat(state.config.categories);
    var filtered = state.courses.filter(function (crs) {
      var catOk = activeCategory === 'All' || crs.category === activeCategory;
      var qOk = !searchQuery.trim() ||
        crs.title.toLowerCase().indexOf(searchQuery.trim().toLowerCase()) !== -1 ||
        crs.description.toLowerCase().indexOf(searchQuery.trim().toLowerCase()) !== -1;
      return catOk && qOk;
    });

    container.innerHTML =
      '<div class="section-stack">' +
        '<div class="toolbar-row">' +
          '<div class="pill-group">' +
            categories.map(function (cat) {
              return '<button type="button" class="filter-pill ' + (activeCategory === cat ? 'active' : '') + '" data-crs-cat="' + U.escapeHTML(cat) + '">' + U.escapeHTML(cat) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="flex-row">' +
            '<input type="search" id="crs-search-input" class="input" style="max-width:220px;" placeholder="Search courses..." value="' + U.escapeHTML(searchQuery) + '" />' +
            '<button type="button" class="btn btn-primary btn-sm" id="crs-add-btn">' + U.icon('plus') + ' Create Course</button>' +
          '</div>' +
        '</div>' +

        (filtered.length
          ? '<div class="cards-grid-3">' +
              filtered.map(function (crs) {
                var fillPct = Math.min(100, Math.round(((crs.seatsFilled || 0) / Math.max(1, crs.seatCapacity || 25)) * 100));
                return (
                  '<article class="card course-card">' +
                    '<div class="course-cover ' + U.escapeHTML(crs.gradient || 'grad-1') + '">' +
                      '<svg class="course-cover-svg" viewBox="0 0 120 120" width="110" height="110" fill="none" stroke="currentColor" stroke-width="4"><circle cx="60" cy="60" r="46"/><circle cx="60" cy="60" r="26"/></svg>' +
                      '<div class="flex-between" style="position:relative;z-index:1;">' +
                        '<span class="course-cover-pill">' + U.escapeHTML(crs.category) + '</span>' +
                        '<span class="course-cover-pill">' + U.escapeHTML(crs.level || 'All Levels') + '</span>' +
                      '</div>' +
                      '<div style="position:relative;z-index:1;font-size:14px;font-weight:600;">' + U.escapeHTML(crs.durationLabel) + '</div>' +
                    '</div>' +
                    '<div class="card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">' +
                      '<div>' +
                        '<div class="flex-between">' +
                          '<h3 class="card-title">' + U.escapeHTML(crs.title) + '</h3>' +
                          '<label class="switch" title="' + (crs.active ? 'Published' : 'Draft') + '">' +
                            '<input type="checkbox" data-crs-toggle="' + U.escapeHTML(crs.id) + '" ' + (crs.active ? 'checked' : '') + ' />' +
                            '<span class="switch-slider"></span>' +
                          '</label>' +
                        '</div>' +
                        '<p class="text-muted mt-2">' + U.escapeHTML(crs.description) + '</p>' +
                      '</div>' +
                      '<div>' +
                        '<div class="flex-between text-sm">' +
                          '<span class="text-muted">Seat Occupancy</span>' +
                          '<span class="tabular-nums fw-600">' + crs.seatsFilled + ' / ' + crs.seatCapacity + ' seats (' + fillPct + '%)</span>' +
                        '</div>' +
                        '<div class="progress-track mt-2"><div class="progress-fill ' + (fillPct >= 85 ? 'warning' : 'teal') + '" style="width:' + fillPct + '%"></div></div>' +
                        '<div class="flex-between mt-3" style="padding:12px 14px;background:var(--bg-subtle);border-radius:8px;">' +
                          '<div><div class="text-muted" style="font-size:13px;">Programme Fee</div><div class="fw-700 tabular-nums" style="font-size:18px;">' + U.formatINR(crs.price) + '</div></div>' +
                          '<div style="text-align:right;"><div class="text-muted" style="font-size:13px;">Total Enrolments</div><div class="fw-600 tabular-nums" style="font-size:15px;">' + crs.enrolmentsCount + ' learners</div></div>' +
                        '</div>' +
                      '</div>' +
                    '</div>' +
                    '<div class="card-header" style="border-top:1px solid var(--border-default);border-bottom:none;padding:12px 20px;">' +
                      '<span class="badge ' + (crs.active ? 'badge-lime' : 'badge-neutral') + '">' + (crs.active ? 'Published' : 'Draft') + '</span>' +
                      '<div class="flex-row">' +
                        '<button type="button" class="btn btn-violet btn-xs" data-crs-edit="' + U.escapeHTML(crs.id) + '">' + U.icon('edit') + ' Edit</button>' +
                        '<button type="button" class="icon-btn" style="width:28px;height:28px;color:var(--coral);" data-crs-del="' + U.escapeHTML(crs.id) + '" title="Delete course">' + U.icon('trash') + '</button>' +
                      '</div>' +
                    '</div>' +
                  '</article>'
                );
              }).join('') +
            '</div>'
          : '<div class="card">' + U.renderEmptyState({
              icon: 'book-open',
              title: 'No courses match this filter',
              subtitle: 'Clear filters or create a new programme for your learners.',
              actionLabel: 'Reset Filters',
              actionId: 'crs-clear-btn'
            }) + '</div>') +
      '</div>';

    container.querySelectorAll('[data-crs-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () { activeCategory = btn.getAttribute('data-crs-cat'); render(container); });
    });

    document.getElementById('crs-search-input').addEventListener('input', function (e) {
      searchQuery = e.target.value;
      render(container);
      var inp = document.getElementById('crs-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    document.getElementById('crs-add-btn').addEventListener('click', function () { openCourseModal(null); });
    var clr = document.getElementById('crs-clear-btn');
    if (clr) clr.addEventListener('click', function () { activeCategory = 'All'; searchQuery = ''; render(container); });

    container.querySelectorAll('[data-crs-toggle]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        S.toggleCourseActive(chk.getAttribute('data-crs-toggle'));
        U.toast('Course publish status updated', 'info');
      });
    });

    container.querySelectorAll('[data-crs-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () { openCourseModal(btn.getAttribute('data-crs-edit')); });
    });

    container.querySelectorAll('[data-crs-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-crs-del');
        var crs = state.courses.find(function (c) { return c.id === id; });
        U.openModal({
          title: 'Delete Course',
          bodyHTML: '<p>Are you sure you want to remove <strong>' + U.escapeHTML(crs ? crs.title : '') + '</strong> from your academy catalogue?</p>',
          footerHTML: '<button type="button" class="btn btn-secondary" id="del-crs-cancel">Cancel</button><button type="button" class="btn btn-danger" id="del-crs-confirm">Delete Course</button>',
          onMount: function () {
            document.getElementById('del-crs-cancel').addEventListener('click', U.closeModal);
            document.getElementById('del-crs-confirm').addEventListener('click', function () {
              S.deleteCourse(id);
              U.closeModal();
              U.toast('Course removed from catalogue', 'warning');
            });
          }
        });
      });
    });
  }

  function openCourseModal(courseId) {
    wizard = buildWizardState(courseId || null);
    if (window.location.hash.split('?')[0] !== '#courses') {
      window.location.hash = '#courses';
      return;
    }
    if (lastContainer) renderWizard(lastContainer);
  }

  function renderWizard(container) {
    var U = App.Utils;
    var state = App.Store.getState();
    var isEdit = Boolean(wizard.courseId);
    var isStep1 = wizard.step === 1;

    var bannerHTML =
      '<div class="wizard-banner">' +
        '<div class="wizard-banner-left">' +
          '<span class="wizard-banner-icon">' + U.icon('book-open') + '</span>' +
          '<div>' +
            '<h2 style="font-size:20px;font-weight:700;">' + (isEdit ? 'Edit Course Offering' : 'Create Course Offering') + '</h2>' +
            '<p class="text-muted" style="margin-top:2px;">Configure packages, subscriptions, or one-time courses for your academy.</p>' +
          '</div>' +
        '</div>' +
        '<div class="wizard-step-pills">' +
          '<span class="wizard-step-pill ' + (isStep1 ? 'active' : 'done') + '">1. Course Info</span>' +
          '<span class="wizard-step-pill ' + (!isStep1 ? 'active' : '') + '">2. Offering &amp; Pricing</span>' +
        '</div>' +
      '</div>';

    var bodyHTML = isStep1 ? renderStep1HTML(U, state) : renderStep2HTML(U);

    container.innerHTML = '<div class="wizard-shell">' + bannerHTML + bodyHTML + '</div>';
    bindWizardEvents(container);
  }

  function renderStep1HTML(U, state) {
    return (
      '<form id="cw-step1-form" class="wizard-shell">' +
        '<div class="card"><div class="card-body">' +
          '<div class="wizard-eyebrow">STEP 1</div>' +
          '<h3 class="wizard-section-title">Course information</h3>' +
          '<div class="form-grid">' +
            '<div class="form-field">' +
              '<label class="form-label" for="cw-title">Course name <span style="color:var(--coral);">*</span></label>' +
              '<input type="text" class="input" id="cw-title" value="' + U.escapeHTML(wizard.title) + '" placeholder="e.g. 5x Mock Interview Bundle" required />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="cw-code">Course code <span style="color:var(--coral);">*</span></label>' +
              '<input type="text" class="input" id="cw-code" value="' + U.escapeHTML(wizard.code) + '" placeholder="e.g. INTERVIEW_PACK_5" pattern="[A-Za-z0-9_-]+" title="Use A-Z, 0-9, underscore or hyphen" required />' +
              '<span class="field-hint">Unique code using A-Z, 0-9, underscore or hyphen.</span>' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="cw-provider">Educator name <span style="color:var(--coral);">*</span></label>' +
              '<input type="text" class="input" id="cw-provider" value="' + U.escapeHTML(wizard.providerName) + '" required />' +
              '<span class="field-hint">Educator full name (from academy profile).</span>' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="cw-category">Category <span style="color:var(--coral);">*</span></label>' +
              '<select class="select" id="cw-category" required>' +
                state.config.categories.map(function (c) {
                  return '<option value="' + U.escapeHTML(c) + '" ' + (wizard.category === c ? 'selected' : '') + '>' + U.escapeHTML(c) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="form-field full">' +
              '<label class="form-label" for="cw-tags">Tags (comma-separated)</label>' +
              '<input type="text" class="input" id="cw-tags" value="' + U.escapeHTML(wizard.tags) + '" placeholder="e.g. JEE, Mentorship, Cohort, Mock Interview" />' +
            '</div>' +
            '<div class="form-field full">' +
              '<label class="form-label" for="cw-desc">Description <span style="color:var(--coral);">*</span></label>' +
              '<textarea class="textarea" id="cw-desc" placeholder="What is included, how it works, and who it is for." required>' + U.escapeHTML(wizard.description) + '</textarea>' +
            '</div>' +
          '</div>' +
        '</div></div>' +
        '<div class="wizard-footer">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="cw-reset">' + U.icon('rotate-ccw') + ' Reset form</button>' +
          '<div class="flex-row">' +
            '<button type="button" class="btn btn-danger-outline btn-sm" id="cw-cancel">Cancel</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">Next: Offering &amp; Pricing ' + U.icon('chevron-right') + '</button>' +
          '</div>' +
        '</div>' +
      '</form>'
    );
  }

  function renderStep2HTML(U) {
    var ot = wizard.offeringType;
    var offerings = [
      { id: 'package',      tone: 'amber', icon: 'book-open', title: 'Package',          desc: 'Bundle of sessions or units valid for a set period, such as 5 sessions in 90 days.' },
      { id: 'subscription', tone: 'cyan',  icon: 'calendar',  title: 'Subscription',     desc: 'Recurring billing with an optional free trial, such as a monthly mentorship club.' },
      { id: 'one_time',     tone: 'lime',  icon: 'play',      title: 'One-time service', desc: 'A single session or one-off deliverable, such as a portfolio review.' }
    ];

    var detailsTitle = ot === 'package' ? 'Package details' : (ot === 'subscription' ? 'Subscription details' : 'Session details');
    var detailsFields = '';
    if (ot === 'package') {
      detailsFields =
        '<div class="form-grid-3">' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-units">Total units <span style="color:var(--coral);">*</span></label>' +
            '<input type="number" min="1" class="input" id="cw-units" value="' + U.escapeHTML(wizard.totalUnits) + '" required />' +
            '<span class="field-hint">How many units are included.</span>' +
          '</div>' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-unit-name">Unit name <span style="color:var(--coral);">*</span></label>' +
            '<input type="text" class="input" id="cw-unit-name" value="' + U.escapeHTML(wizard.unitName) + '" placeholder="sessions" required />' +
            '<span class="field-hint">What one unit is called.</span>' +
          '</div>' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-validity">Validity (days) <span style="color:var(--coral);">*</span></label>' +
            '<input type="number" min="1" class="input" id="cw-validity" value="' + U.escapeHTML(wizard.validityDays) + '" required />' +
            '<span class="field-hint">Days before unused units expire.</span>' +
          '</div>' +
        '</div>';
    } else if (ot === 'subscription') {
      detailsFields =
        '<div class="form-grid-3">' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-cycle">Billing cycle <span style="color:var(--coral);">*</span></label>' +
            '<select class="select" id="cw-cycle">' +
              ['Monthly', 'Quarterly', 'Yearly'].map(function (cy) {
                return '<option value="' + cy + '" ' + (wizard.billingCycle === cy ? 'selected' : '') + '>' + cy + '</option>';
              }).join('') +
            '</select>' +
            '<span class="field-hint">How often learners are billed.</span>' +
          '</div>' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-trial">Free trial (days)</label>' +
            '<input type="number" min="0" class="input" id="cw-trial" value="' + U.escapeHTML(wizard.trialDays) + '" />' +
            '<span class="field-hint">0 for no free trial period.</span>' +
          '</div>' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-cap">Batch seat capacity <span style="color:var(--coral);">*</span></label>' +
            '<input type="number" min="1" class="input" id="cw-cap" value="' + U.escapeHTML(wizard.seatCapacity) + '" required />' +
            '<span class="field-hint">Max active learners in cohort.</span>' +
          '</div>' +
        '</div>';
    } else {
      detailsFields =
        '<div class="form-grid">' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-mins">Duration (mins) <span style="color:var(--coral);">*</span></label>' +
            '<input type="number" min="15" step="5" class="input" id="cw-mins" value="' + U.escapeHTML(wizard.durationMins) + '" required />' +
            '<span class="field-hint">Length of the single session.</span>' +
          '</div>' +
          '<div class="form-field">' +
            '<label class="form-label" for="cw-cap">Seat capacity <span style="color:var(--coral);">*</span></label>' +
            '<input type="number" min="1" class="input" id="cw-cap" value="' + U.escapeHTML(wizard.seatCapacity) + '" required />' +
            '<span class="field-hint">Use 1 for 1-on-1 or higher for a workshop.</span>' +
          '</div>' +
        '</div>';
    }

    return (
      '<form id="cw-step2-form" class="wizard-shell">' +
        '<div class="card"><div class="card-body">' +
          '<div class="wizard-eyebrow">STEP 2</div>' +
          '<h3 class="wizard-section-title">Offering and pricing</h3>' +
          '<div class="form-field">' +
            '<label class="form-label">Offering type <span style="color:var(--coral);">*</span></label>' +
            '<div class="choice-grid-3">' +
              offerings.map(function (o) {
                var sel = ot === o.id;
                return (
                  '<button type="button" class="choice-card ' + (sel ? 'is-selected' : '') + '" data-cw-offering="' + o.id + '">' +
                    '<div class="choice-card-top">' +
                      '<span class="choice-radio"></span>' +
                      '<span class="choice-icon ' + o.tone + '">' + U.icon(o.icon) + '</span>' +
                    '</div>' +
                    '<div class="choice-card-title">' + o.title + '</div>' +
                    '<div class="choice-card-desc">' + o.desc + '</div>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="form-field mt-4">' +
            '<label class="form-label">Pricing model <span style="color:var(--coral);">*</span></label>' +
            '<div class="choice-grid-2">' +
              '<div class="choice-card is-selected">' +
                '<div class="choice-card-top">' +
                  '<span class="choice-icon amber">' + U.icon('shield') + '</span>' +
                  '<div><div class="choice-card-title">Fixed price</div><div class="choice-card-desc">Learners pay a fixed amount upfront.</div></div>' +
                '</div>' +
              '</div>' +
              '<div class="choice-card is-disabled" aria-disabled="true">' +
                '<div class="flex-between">' +
                  '<div class="choice-card-top">' +
                    '<span class="choice-icon cyan">' + U.icon('wallet') + '</span>' +
                    '<div><div class="choice-card-title">Negotiable quote</div><div class="choice-card-desc">Learners request a custom quote above a minimum price.</div></div>' +
                  '</div>' +
                  '<span class="badge badge-neutral">Unavailable</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="price-subpanel">' +
            '<div class="form-grid">' +
              '<div class="form-field">' +
                '<label class="form-label" for="cw-currency">Currency <span style="color:var(--coral);">*</span></label>' +
                '<select class="select" id="cw-currency">' +
                  '<option value="INR" ' + (wizard.currency === 'INR' ? 'selected' : '') + '>INR</option>' +
                  '<option value="USD" ' + (wizard.currency === 'USD' ? 'selected' : '') + '>USD</option>' +
                '</select>' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="cw-price">Fixed price (' + U.escapeHTML(wizard.currency) + ') <span style="color:var(--coral);">*</span></label>' +
                '<div class="input-prefix-group">' +
                  '<span class="input-prefix">' + U.escapeHTML(wizard.currency) + '</span>' +
                  '<input type="number" min="1" step="0.01" class="input" id="cw-price" value="' + U.escapeHTML(wizard.price) + '" placeholder="e.g. 4999.00" required />' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div></div>' +
        '<div class="card"><div class="card-body">' +
          '<div class="wizard-eyebrow">DETAILS</div>' +
          '<h3 class="wizard-section-title">' + detailsTitle + '</h3>' +
          detailsFields +
        '</div></div>' +
        '<div class="wizard-footer">' +
          '<div class="flex-row">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cw-back">' + U.icon('chevron-left') + ' Back</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cw-reset">' + U.icon('rotate-ccw') + ' Reset form</button>' +
          '</div>' +
          '<div class="flex-row">' +
            '<button type="button" class="btn btn-danger-outline btn-sm" id="cw-cancel">Cancel</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">' + U.icon('check') + ' ' + (wizard.courseId ? 'Save course' : 'Create course') + '</button>' +
          '</div>' +
        '</div>' +
      '</form>'
    );
  }

  function readStep2Inputs() {
    var cur = document.getElementById('cw-currency');
    var pr = document.getElementById('cw-price');
    if (cur) wizard.currency = cur.value;
    if (pr) wizard.price = pr.value;
    if (wizard.offeringType === 'package') {
      wizard.totalUnits = document.getElementById('cw-units').value;
      wizard.unitName = document.getElementById('cw-unit-name').value;
      wizard.validityDays = document.getElementById('cw-validity').value;
    } else if (wizard.offeringType === 'subscription') {
      wizard.billingCycle = document.getElementById('cw-cycle').value;
      wizard.trialDays = document.getElementById('cw-trial').value;
      wizard.seatCapacity = document.getElementById('cw-cap').value;
    } else {
      wizard.durationMins = document.getElementById('cw-mins').value;
      wizard.seatCapacity = document.getElementById('cw-cap').value;
    }
  }

  function bindWizardEvents(container) {
    var U = App.Utils;
    document.getElementById('cw-cancel').addEventListener('click', function () {
      wizard = null;
      render(container);
    });
    document.getElementById('cw-reset').addEventListener('click', function () {
      var keepStep = wizard.step;
      wizard = buildWizardState(null);
      wizard.step = keepStep;
      renderWizard(container);
    });

    if (wizard.step === 1) {
      document.getElementById('cw-step1-form').addEventListener('submit', function (e) {
        e.preventDefault();
        wizard.title = document.getElementById('cw-title').value.trim();
        wizard.code = document.getElementById('cw-code').value.trim();
        wizard.providerName = document.getElementById('cw-provider').value.trim();
        wizard.category = document.getElementById('cw-category').value;
        wizard.tags = document.getElementById('cw-tags').value.trim();
        wizard.description = document.getElementById('cw-desc').value.trim();
        wizard.step = 2;
        renderWizard(container);
      });
      return;
    }

    document.getElementById('cw-back').addEventListener('click', function () {
      readStep2Inputs();
      wizard.step = 1;
      renderWizard(container);
    });

    document.getElementById('cw-currency').addEventListener('change', function () {
      readStep2Inputs();
      renderWizard(container);
    });

    container.querySelectorAll('[data-cw-offering]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        readStep2Inputs();
        wizard.offeringType = btn.getAttribute('data-cw-offering');
        renderWizard(container);
      });
    });

    document.getElementById('cw-step2-form').addEventListener('submit', function (e) {
      e.preventDefault();
      readStep2Inputs();

      var durationLabel = '';
      if (wizard.offeringType === 'package') {
        durationLabel = wizard.totalUnits + ' ' + wizard.unitName.trim() + ' • ' + wizard.validityDays + ' days';
      } else if (wizard.offeringType === 'subscription') {
        durationLabel = wizard.billingCycle + (Number(wizard.trialDays) > 0 ? ' • ' + wizard.trialDays + 'd trial' : ' • Recurring');
      } else {
        durationLabel = wizard.durationMins + ' mins • Single session';
      }

      var wasEdit = Boolean(wizard.courseId);
      var payload = {
        id: wizard.courseId,
        title: wizard.title,
        code: wizard.code,
        providerName: wizard.providerName,
        category: wizard.category,
        tags: wizard.tags,
        description: wizard.description,
        offeringType: wizard.offeringType,
        currency: wizard.currency,
        price: Number(wizard.price) || 1999,
        totalUnits: Number(wizard.totalUnits) || 5,
        unitName: wizard.unitName.trim() || 'sessions',
        validityDays: Number(wizard.validityDays) || 90,
        billingCycle: wizard.billingCycle,
        trialDays: Number(wizard.trialDays) || 0,
        durationMins: Number(wizard.durationMins) || 60,
        seatCapacity: Number(wizard.seatCapacity) || 25,
        durationLabel: durationLabel
      };

      wizard = null;
      App.Store.saveCourse(payload);
      U.toast(wasEdit ? 'Course updated' : 'New course created and added to catalogue', 'success');
    });
  }

  App.Views = App.Views || {};
  App.Views.courses = {
    render: render,
    openCourseModal: openCourseModal
  };
  App.Views.services = App.Views.courses;
})(window.App = window.App || {});
