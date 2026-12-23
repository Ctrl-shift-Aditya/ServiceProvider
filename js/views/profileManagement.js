(function (App) {
  'use strict';

  var activeSection = 'identity';
  var previewDevice = 'desktop'; // 'desktop' | 'mobile'
  var previewSourceMode = 'draft'; // 'draft' | 'published'
  var customerPreviewMode = false;
  var kbGrabbedKey = null;
  var saveStateLabel = 'Saved locally';

  var SECTION_DEFS = [
    { key: 'identity',     label: 'Identity & Overview',   icon: 'shield',      required: true,  publicKey: null,           desc: 'Your name, headline, photo, banner, location, and intro.' },
    { key: 'services',     label: 'Services Offered',      icon: 'briefcase',   required: true,  publicKey: 'services',     desc: 'Present fixed-price packages or quotation-based offerings.' },
    { key: 'availability', label: 'Availability',          icon: 'clock',       required: false, publicKey: 'availability', desc: 'Client intake status, response time, and service areas.' },
    { key: 'skills',       label: 'Skills & Expertise',    icon: 'award',       required: false, publicKey: 'skills',       desc: 'Highlight core skills and group by focus area.' },
    { key: 'portfolio',    label: 'Portfolio & Samples',   icon: 'layers',      required: false, publicKey: 'portfolio',    desc: 'Showcase real projects, outcomes, tools, and demos.' },
    { key: 'experience',   label: 'Work Experience',       icon: 'briefcase',   required: false, publicKey: 'experience',   desc: 'Chronological roles, organizations, and impact.' },
    { key: 'education',    label: 'Education',             icon: 'graduation-cap', required: false, publicKey: 'education', desc: 'Degrees, institutions, and academic milestones.' },
    { key: 'credentials',  label: 'Credentials',           icon: 'check-circle', required: false, publicKey: 'credentials', desc: 'Certifications with clear platform vs. self-submitted status.' },
    { key: 'testimonials', label: 'Reviews & Testimonials', icon: 'star',       required: false, publicKey: 'testimonials', desc: 'Verified marketplace reviews and external references.' },
    { key: 'social',       label: 'Social & Links',        icon: 'globe',       required: false, publicKey: 'social',       desc: 'Connect your website, LinkedIn, GitHub, YouTube, and more.' },
    { key: 'faqs',         label: 'FAQs',                  icon: 'help-circle', required: false, publicKey: 'faqs',         desc: 'Answer common learner questions before they reach out.' },
    { key: 'appearance',   label: 'Theme & Section Order', icon: 'settings',    required: false, publicKey: null,           desc: 'Pick an accent palette, cover style, and section ordering.' }
  ];

  var ACCENT_PRESETS = [
    { key: 'orange', label: 'Studio Amber', color: '#FD971F' },
    { key: 'cyan',   label: 'Teal Cyan',    color: '#66D9EF' },
    { key: 'violet', label: 'Royal Violet', color: '#AE81FF' },
    { key: 'lime',   label: 'Emerald Lime', color: '#A6E22E' },
    { key: 'rose',   label: 'Coral Rose',   color: '#F92672' }
  ];

  var COVER_PRESETS = [
    { key: 'cover-grid-amber',     label: 'Studio Grid' },
    { key: 'cover-band-slate',     label: 'Minimal Slate' },
    { key: 'cover-dots-studio',    label: 'Dotted Canvas' },
    { key: 'cover-stripe-editorial', label: 'Editorial Lines' }
  ];

  var HEADLINE_EXAMPLES = [
    'Ph.D.-Led Data Analytics, Python & JEE/CBSE STEM Mentorship',
    '1-on-1 Python, SQL & Interview Prep Coach for Career Switchers',
    'CBSE Class 11–12 Physics & Mathematics Cohort Specialist'
  ];

  function getSectionDef(key) {
    return SECTION_DEFS.find(function (s) { return s.key === key; }) || SECTION_DEFS[0];
  }

  function computeProfileStrength(state) {
    var pp = state.publicProfile;
    var id = pp.identity || {};
    var checks = [
      { label: 'Add display name & headline', done: Boolean((id.displayName || '').trim() && (id.headline || '').trim()), jump: 'identity', action: 'Add headline' },
      { label: 'Write a descriptive introduction', done: Boolean((id.shortIntro || '').trim().length >= 30), jump: 'identity', action: 'Expand intro' },
      { label: 'Upload profile photo / logo', done: Boolean(pp.appearance && pp.appearance.avatarDataUrl), jump: 'identity', action: 'Add profile photo' },
      { label: 'Add at least one service', done: Boolean(pp.services && pp.services.length > 0), jump: 'services', action: 'Add first service' },
      { label: 'Add core skills', done: Boolean(pp.skills && pp.skills.length >= 3), jump: 'skills', action: 'Add skills' },
      { label: 'Showcase a portfolio project', done: Boolean(pp.portfolio && pp.portfolio.length > 0), jump: 'portfolio', action: 'Add a project' },
      { label: 'Add work experience or education', done: Boolean((pp.experience && pp.experience.length) || (pp.education && pp.education.length)), jump: 'experience', action: 'Add experience' },
      { label: 'Add a certification or credential', done: Boolean(pp.credentials && pp.credentials.length > 0), jump: 'credentials', action: 'Add certification' },
      { label: 'Publish helpful FAQs or social links', done: Boolean((pp.faqs && pp.faqs.length) || (pp.socialLinks && pp.socialLinks.length)), jump: 'faqs', action: 'Add FAQs' }
    ];
    var completed = checks.filter(function (c) { return c.done; }).length;
    var pct = Math.round((completed / checks.length) * 100);
    var suggestions = checks.filter(function (c) { return !c.done; }).slice(0, 3);
    return { pct: pct, completed: completed, total: checks.length, suggestions: suggestions };
  }

  function validateForPublish(state) {
    var pp = state.publicProfile;
    var id = pp.identity || {};
    var missing = [];
    if (!(id.displayName || '').trim()) missing.push({ label: 'Display / Academy Name', section: 'identity' });
    if (!(id.headline || '').trim()) missing.push({ label: 'Professional Headline', section: 'identity' });
    if (!(id.primaryCategory || '').trim()) missing.push({ label: 'Primary Category', section: 'identity' });
    if (!(id.shortIntro || '').trim()) missing.push({ label: 'Short Introduction', section: 'identity' });
    if (!pp.services || !pp.services.length) missing.push({ label: 'At least one Service Offered', section: 'services' });
    return missing;
  }

  function getSectionCountBadge(key, state) {
    var pp = state.publicProfile;
    if (key === 'services') return (pp.services || []).length;
    if (key === 'skills') return (pp.skills || []).length;
    if (key === 'portfolio') return (pp.portfolio || []).length;
    if (key === 'experience') return (pp.experience || []).length;
    if (key === 'education') return (pp.education || []).length;
    if (key === 'credentials') return (pp.credentials || []).length;
    if (key === 'testimonials') return (state.reviews || []).length + (pp.externalTestimonials || []).length;
    if (key === 'social') return (pp.socialLinks || []).length;
    if (key === 'faqs') return (pp.faqs || []).length;
    return null;
  }

  function isSectionComplete(key, state) {
    var pp = state.publicProfile;
    if (key === 'identity') return Boolean(pp.identity.displayName && pp.identity.headline && pp.identity.shortIntro);
    if (key === 'availability') return Boolean(pp.availabilityPrefs && pp.availabilityPrefs.statusLabel);
    if (key === 'appearance') return true;
    var cnt = getSectionCountBadge(key, state);
    return cnt !== null && cnt > 0;
  }

  function announceStatus(msg) {
    saveStateLabel = msg;
    var el = document.getElementById('pm-save-status');
    if (el) el.textContent = msg;
    var live = document.getElementById('pm-aria-live');
    if (live) live.textContent = msg;
  }

  function renderCustomerPreview() {
    var previewTarget = document.getElementById('pm-preview-render-root');
    if (!previewTarget) return;
    App.PublicProfileRenderer.render(previewTarget, App.Store.getState(), { mode: previewSourceMode });
  }

  function confirmDelete(entityLabel, itemTitle, onConfirm) {
    var U = App.Utils;
    U.openModal({
      title: 'Delete ' + entityLabel + '?',
      bodyHTML: '<p>Remove <strong>' + U.escapeHTML(itemTitle) + '</strong> from your profile? This can be re-added anytime.</p>',
      footerHTML: '<button type="button" class="btn btn-secondary" id="pm-del-cancel">Cancel</button><button type="button" class="btn btn-danger" id="pm-del-confirm">Delete</button>',
      onMount: function () {
        document.getElementById('pm-del-cancel').addEventListener('click', U.closeModal);
        document.getElementById('pm-del-confirm').addEventListener('click', function () {
          onConfirm();
          U.closeModal();
        });
      }
    });
  }

  function renderSectionHeaderHTML(def, state) {
    var U = App.Utils;
    var pp = state.publicProfile;
    var meta = def.publicKey ? pp.sectionMeta[def.publicKey] : null;
    var movableKeys = App.Store.getOrderedMovableSectionKeys();
    var idx = def.publicKey ? movableKeys.indexOf(def.publicKey) : -1;

    return (
      '<div class="pm-editor-header">' +
        '<div>' +
          '<div class="pm-editor-title-row">' +
            '<h2 class="pm-editor-title">' + U.escapeHTML(def.label) + '</h2>' +
            '<span class="badge ' + (def.required ? 'badge-orange' : 'badge-neutral') + '">' + (def.required ? 'Required' : 'Optional') + '</span>' +
            (meta ? '<span class="badge ' + (meta.visible ? 'badge-lime' : 'badge-neutral') + '">' + (meta.visible ? 'Visible Publicly' : 'Hidden') + '</span>' : '') +
          '</div>' +
          '<p class="pm-editor-subtitle">' + U.escapeHTML(def.desc) + '</p>' +
        '</div>' +
        (meta
          ? '<div class="pm-editor-controls">' +
              '<label class="pm-visibility-toggle">' +
                '<span>Public</span>' +
                '<span class="switch">' +
                  '<input type="checkbox" id="pm-sec-vis-toggle" data-sec-vis="' + U.escapeHTML(def.publicKey) + '" ' + (meta.visible ? 'checked' : '') + ' />' +
                  '<span class="switch-slider"></span>' +
                '</span>' +
              '</label>' +
              '<div class="pm-order-btns" role="group" aria-label="Reorder section">' +
                '<button type="button" class="btn btn-secondary btn-xs" data-sec-move="-1" data-sec-key="' + U.escapeHTML(def.publicKey) + '" aria-label="Move section up" ' + (idx <= 0 ? 'disabled' : '') + '>' + U.icon('arrow-up') + '</button>' +
                '<button type="button" class="btn btn-secondary btn-xs" data-sec-move="1" data-sec-key="' + U.escapeHTML(def.publicKey) + '" aria-label="Move section down" ' + (idx === -1 || idx >= movableKeys.length - 1 ? 'disabled' : '') + '>' + U.icon('arrow-down') + '</button>' +
              '</div>' +
            '</div>'
          : '') +
      '</div>'
    );
  }

  function renderIdentityEditor(state) {
    var U = App.Utils;
    var pp = state.publicProfile;
    var id = pp.identity;
    var app = pp.appearance;
    var initials = U.getInitials(id.displayName || state.profile.ownerName);

    return (
      '<div class="pm-editor-body">' +
        '<div class="pm-identity-split">' +
          '<div class="pm-identity-col">' +
            '<div class="form-grid">' +
              '<div class="form-field">' +
                '<label class="form-label" for="id-display-name">Display / Business Name <span style="color:var(--coral);">*</span></label>' +
                '<input type="text" class="input" id="id-display-name" value="' + U.escapeHTML(id.displayName) + '" placeholder="e.g. Horizon Learning Academy" required />' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="id-category">Primary Category <span style="color:var(--coral);">*</span></label>' +
                '<input type="text" class="input" id="id-category" value="' + U.escapeHTML(id.primaryCategory) + '" placeholder="e.g. Data Science &amp; STEM Education" required />' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="id-headline">Professional Headline <span style="color:var(--coral);">*</span></label>' +
                '<input type="text" class="input" id="id-headline" value="' + U.escapeHTML(id.headline) + '" placeholder="State who you help and your core specialty" required />' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="id-short-intro">Short Introduction <span style="color:var(--coral);">*</span></label>' +
                '<textarea class="textarea" id="id-short-intro" style="min-height:76px;" placeholder="2–3 clear sentences shown right at the top of your public profile...">' + U.escapeHTML(id.shortIntro) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="id-about">Detailed About Section</label>' +
                '<textarea class="textarea" id="id-about" style="min-height:112px;" placeholder="Share your teaching approach, learner outcomes, and what working with you feels like...">' + U.escapeHTML(id.about) + '</textarea>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="pm-identity-col">' +
            '<div class="pm-subpanel">' +
              '<div class="pm-subpanel-title">Visual Identity (Local Preview)</div>' +
              '<div class="pm-media-grid">' +
                '<div class="pm-media-box">' +
                  '<div class="flex-row" style="gap:10px;">' +
                    (app.avatarDataUrl
                      ? '<img src="' + U.escapeHTML(app.avatarDataUrl) + '" alt="Profile preview" class="pm-media-preview-avatar" />'
                      : '<div class="pm-media-preview-avatar">' + U.escapeHTML(initials) + '</div>') +
                    '<div style="min-width:0;">' +
                      '<div class="fw-600 text-sm">Photo / Logo</div>' +
                      '<div class="text-muted" style="font-size:12px;">Square avatar</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="flex-row flex-wrap">' +
                    '<label class="btn btn-secondary btn-xs" for="pm-avatar-file">' + U.icon('image') + ' Upload</label>' +
                    '<input type="file" id="pm-avatar-file" accept="image/*" class="sr-only" />' +
                    (app.avatarDataUrl ? '<button type="button" class="btn btn-ghost btn-xs" id="pm-avatar-reset">Remove</button>' : '') +
                  '</div>' +
                '</div>' +
                '<div class="pm-media-box">' +
                  '<div class="pm-media-preview-cover pub-cover ' + (!app.coverDataUrl ? U.escapeHTML(app.coverPreset) : '') + '"' +
                    (app.coverDataUrl ? ' style="background-image:url(\'' + U.escapeHTML(app.coverDataUrl).replace(/'/g, '%27') + '\');"' : '') + '></div>' +
                  '<div class="flex-row flex-wrap">' +
                    '<label class="btn btn-secondary btn-xs" for="pm-cover-file">' + U.icon('image') + ' Cover</label>' +
                    '<input type="file" id="pm-cover-file" accept="image/*" class="sr-only" />' +
                    (app.coverDataUrl ? '<button type="button" class="btn btn-ghost btn-xs" id="pm-cover-reset">Preset</button>' : '') +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="pm-subpanel">' +
              '<div class="pm-subpanel-title">Location, Mode &amp; Background</div>' +
              '<div class="form-grid">' +
                '<div class="form-field">' +
                  '<label class="form-label" for="id-location">Location</label>' +
                  '<input type="text" class="input" id="id-location" value="' + U.escapeHTML(id.location) + '" placeholder="e.g. Pune, India" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label class="form-label" for="id-mode">Service Mode</label>' +
                  '<select class="select" id="id-mode">' +
                    '<option value="hybrid" ' + (id.serviceMode === 'hybrid' ? 'selected' : '') + '>Hybrid (Online &amp; Onsite)</option>' +
                    '<option value="online" ' + (id.serviceMode === 'online' ? 'selected' : '') + '>Online / Remote Only</option>' +
                    '<option value="onsite" ' + (id.serviceMode === 'onsite' ? 'selected' : '') + '>Onsite / In-Person Only</option>' +
                  '</select>' +
                '</div>' +
                '<div class="form-field">' +
                  '<label class="form-label" for="id-languages">Languages Spoken</label>' +
                  '<input type="text" class="input" id="id-languages" value="' + U.escapeHTML((id.languages || []).join(', ')) + '" placeholder="English, Hindi" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label class="form-label" for="id-years">Years of Experience</label>' +
                  '<input type="number" min="0" max="60" class="input" id="id-years" value="' + U.escapeHTML(id.experienceYears) + '" />' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<details class="pm-disclosure">' +
              '<summary><span>Headline Writing Examples</span>' + U.icon('chevron-down') + '</summary>' +
              '<div class="pm-disclosure-body">' +
                '<div class="text-muted" style="font-size:12px;">Click any example to populate your headline:</div>' +
                '<div class="pm-example-chips">' +
                  HEADLINE_EXAMPLES.map(function (ex, idx) {
                    return '<button type="button" class="pm-example-chip" data-headline-ex="' + idx + '">' + U.escapeHTML(ex) + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</details>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCollectionEditor(listKey, state, config) {
    var U = App.Utils;
    var items = state.publicProfile[listKey] || [];
    var inner =
      '<div class="flex-between flex-wrap" style="gap:10px;">' +
        '<div class="text-muted">' + items.length + ' ' + U.escapeHTML(config.countLabel) + '</div>' +
        '<button type="button" class="btn btn-primary btn-sm" id="pm-add-item-btn">' + U.icon('plus') + ' ' + U.escapeHTML(config.addLabel) + '</button>' +
      '</div>' +
      (items.length
        ? '<div class="pm-cards-grid">' +
            items.map(function (item, idx) {
              return (
                '<article class="pm-item-card">' +
                  '<div>' +
                    '<div class="pm-item-top">' +
                      '<div style="min-width:0;">' +
                        '<div class="flex-row flex-wrap">' +
                          '<span class="pm-item-title">' + U.escapeHTML(config.getTitle(item)) + '</span>' +
                          (config.getBadge ? config.getBadge(item) : '') +
                        '</div>' +
                        '<div class="pm-item-sub">' + U.escapeHTML(config.getSub(item)) + '</div>' +
                      '</div>' +
                    '</div>' +
                    (config.getExtraHTML ? '<div class="mt-2">' + config.getExtraHTML(item) + '</div>' : '') +
                  '</div>' +
                  '<div class="pm-item-actions" style="padding-top:8px;border-top:1px solid var(--border-default);">' +
                    (config.supportsFeature
                      ? '<button type="button" class="btn ' + (item.featured ? 'btn-lime' : 'btn-secondary') + ' btn-xs" data-item-feature="' + U.escapeHTML(item.id) + '">' + U.icon('star') + ' ' + (item.featured ? 'Featured' : 'Feature') + '</button>'
                      : '') +
                    (config.supportsOrder
                      ? '<button type="button" class="pm-mini-icon-btn" data-item-move="-1" data-item-id="' + U.escapeHTML(item.id) + '" aria-label="Move up" ' + (idx === 0 ? 'disabled' : '') + '>' + U.icon('arrow-up') + '</button>' +
                        '<button type="button" class="pm-mini-icon-btn" data-item-move="1" data-item-id="' + U.escapeHTML(item.id) + '" aria-label="Move down" ' + (idx === items.length - 1 ? 'disabled' : '') + '>' + U.icon('arrow-down') + '</button>'
                      : '') +
                    '<button type="button" class="btn btn-violet btn-xs" data-item-edit="' + U.escapeHTML(item.id) + '">' + U.icon('edit') + ' Edit</button>' +
                    '<button type="button" class="btn btn-coral btn-xs" data-item-del="' + U.escapeHTML(item.id) + '" aria-label="Delete ' + U.escapeHTML(config.getTitle(item)) + '">' + U.icon('trash') + '</button>' +
                  '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>'
        : U.renderEmptyState({
            icon: config.emptyIcon || 'layers',
            title: config.emptyTitle,
            subtitle: config.emptySub,
            actionLabel: config.addLabel,
            actionId: 'pm-empty-add-btn'
          }));

    if (config.bare) return inner;
    return '<div class="pm-editor-body">' + inner + '</div>';
  }

  function renderSkillsEditor(state) {
    var U = App.Utils;
    var skills = state.publicProfile.skills || [];
    return (
      '<div class="pm-editor-body">' +
        '<div class="pm-skills-split">' +
          '<form id="pm-skill-add-form" class="pm-subpanel">' +
            '<div class="pm-subpanel-title">Add Skill Tag</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="sk-name">Skill or Specialty <span style="color:var(--coral);">*</span></label>' +
              '<input type="text" class="input" id="sk-name" placeholder="e.g. SQL Query Optimization" required />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="sk-cat">Category Group (Optional)</label>' +
              '<input type="text" class="input" id="sk-cat" placeholder="e.g. Data &amp; Code" />' +
            '</div>' +
            '<label class="flex-row text-sm" style="cursor:pointer;"><input type="checkbox" id="sk-primary" /> <span>Highlight as primary skill</span></label>' +
            '<button type="submit" class="btn btn-primary btn-sm">' + U.icon('plus') + ' Add Skill</button>' +
          '</form>' +

          '<div class="pm-subpanel">' +
            '<div class="flex-between flex-wrap" style="gap:8px;">' +
              '<div class="pm-subpanel-title">Active Skills (' + skills.length + ')</div>' +
              '<span class="text-muted" style="font-size:12px;">Click ★ to highlight • Arrows to reorder</span>' +
            '</div>' +
            (skills.length
              ? '<div class="pm-skill-editor-list">' +
                  skills.map(function (sk, idx) {
                    return (
                      '<div class="pm-skill-pill ' + (sk.primary ? 'is-primary' : '') + '">' +
                        '<button type="button" class="pm-mini-icon-btn" data-sk-primary="' + U.escapeHTML(sk.id) + '" aria-label="Toggle primary skill ' + U.escapeHTML(sk.name) + '" title="Toggle primary highlight">' + (sk.primary ? '★' : '☆') + '</button>' +
                        '<span>' + U.escapeHTML(sk.name) + (sk.category ? ' <span class="text-muted" style="font-size:11px;">• ' + U.escapeHTML(sk.category) + '</span>' : '') + '</span>' +
                        '<button type="button" class="pm-mini-icon-btn" data-sk-move="-1" data-sk-id="' + U.escapeHTML(sk.id) + '" aria-label="Move left" ' + (idx === 0 ? 'disabled' : '') + '>' + U.icon('chevron-left') + '</button>' +
                        '<button type="button" class="pm-mini-icon-btn" data-sk-move="1" data-sk-id="' + U.escapeHTML(sk.id) + '" aria-label="Move right" ' + (idx === skills.length - 1 ? 'disabled' : '') + '>' + U.icon('chevron-right') + '</button>' +
                        '<button type="button" class="pm-mini-icon-btn" data-sk-del="' + U.escapeHTML(sk.id) + '" aria-label="Remove ' + U.escapeHTML(sk.name) + '">' + U.icon('x') + '</button>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>'
              : '<div class="text-muted">No skills added yet.</div>') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAvailabilityEditor(state) {
    var U = App.Utils;
    var av = state.publicProfile.availabilityPrefs;
    return (
      '<div class="pm-editor-body">' +
        '<div class="flex-between flex-wrap" style="gap:12px;padding:14px 16px;border:1px solid var(--border-default);border-radius:8px;background:var(--bg-subtle);">' +
          '<div><div class="fw-700">Currently Accepting Clients</div><div class="text-muted">Controls the live availability indicator shown to consumers</div></div>' +
          '<label class="switch"><input type="checkbox" id="av-accepting" ' + (av.acceptingClients ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
        '</div>' +
        '<div class="pm-grid-3">' +
          '<div class="form-field"><label class="form-label" for="av-status">Availability Status Label</label><input type="text" class="input" id="av-status" value="' + U.escapeHTML(av.statusLabel) + '" placeholder="e.g. Accepting New Cohorts &amp; Trials" /></div>' +
          '<div class="form-field"><label class="form-label" for="av-response">Typical Response Time</label><input type="text" class="input" id="av-response" value="' + U.escapeHTML(av.responseTime) + '" placeholder="e.g. Within 2 hours" /></div>' +
          '<div class="form-field"><label class="form-label" for="av-mode">Preferred Working Mode</label><input type="text" class="input" id="av-mode" value="' + U.escapeHTML(av.preferredMode) + '" /></div>' +
          '<div class="form-field"><label class="form-label" for="av-areas">Service Locations / Areas</label><input type="text" class="input" id="av-areas" value="' + U.escapeHTML(av.serviceAreas) + '" /></div>' +
          '<div class="form-field"><label class="form-label" for="av-lead">Booking Lead Time</label><input type="text" class="input" id="av-lead" value="' + U.escapeHTML(av.leadTime) + '" /></div>' +
          '<div class="form-field"><label class="form-label" for="av-hours">Working Hours Summary</label><input type="text" class="input" id="av-hours" value="' + U.escapeHTML(av.workingHours) + '" /></div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCredentialsEditor(state) {
    var kycVerified = (state.kyc || []).filter(function (k) { return k.status === 'verified'; });
    var listHTML = renderCollectionEditor('credentials', state, {
      countLabel: 'credentials listed',
      addLabel: 'Add Certification',
      emptyIcon: 'check-circle',
      emptyTitle: 'No certifications added yet',
      emptySub: 'Add degrees, teaching fellowships, or industry certifications. Platform verification remains managed by VidyaEdge.',
      supportsOrder: true,
      supportsFeature: false,
      getTitle: function (c) { return c.name; },
      getSub: function (c) { return c.issuer + (c.credentialId ? ' • ID: ' + c.credentialId : ''); },
      getBadge: function (c) { return App.PublicProfileRenderer.credentialBadgeHTML(c.verificationStatus); }
    });

    return (
      '<div class="pm-editor-body" style="padding-bottom:0;">' +
        '<div class="pm-writing-hint">' +
          '<strong>Trust &amp; Verification Policy:</strong> Platform-verified records (' + kycVerified.length + ' verified in <a href="#settings?tab=kyc" style="color:var(--cyan);text-decoration:underline;">Academy KYC</a>) cannot be self-assigned. Newly added certifications always start as <strong>Submitted</strong> or <strong>Not Verified</strong>.' +
        '</div>' +
      '</div>' +
      listHTML
    );
  }

  function renderTestimonialsEditor(state) {
    var U = App.Utils;
    var reviews = state.reviews || [];
    var ratingSummary = App.Store.getRatingSummary();
    var extInnerHTML = renderCollectionEditor('externalTestimonials', state, {
      bare: true,
      countLabel: 'external testimonials',
      addLabel: 'Add External Testimonial',
      emptyIcon: 'star',
      emptyTitle: 'No external testimonials yet',
      emptySub: 'Add authorized references from previous clients or institutions. Clearly labeled as provider-submitted.',
      supportsOrder: true,
      supportsFeature: false,
      getTitle: function (t) { return t.authorName; },
      getSub: function (t) { return t.authorRole || 'External Client Reference'; },
      getBadge: function () { return '<span class="badge badge-neutral">Provider-Submitted</span>'; },
      getExtraHTML: function (t) { return '<p class="text-muted" style="font-size:13px;margin:0;">"' + U.escapeHTML(t.text) + '"</p>'; }
    });

    return (
      '<div class="pm-editor-body">' +
        '<div class="pm-two-col-split">' +
          '<div class="pm-subpanel">' +
            '<div class="flex-between flex-wrap" style="gap:8px;">' +
              '<div>' +
                '<div class="pm-subpanel-title">Verified Marketplace Reviews (Read-Only)</div>' +
                '<div class="text-muted" style="font-size:13px;">' + U.escapeHTML(ratingSummary.avg) + ' ★ across ' + reviews.length + ' genuine bookings</div>' +
              '</div>' +
              '<a href="#reviews" class="btn btn-secondary btn-xs">Manage in Reviews</a>' +
            '</div>' +
            '<div class="pm-item-list">' +
              reviews.slice(0, 3).map(function (rev) {
                return (
                  '<div class="pm-item-card" style="background:var(--bg-surface);">' +
                    '<div class="flex-between flex-wrap" style="gap:6px;">' +
                      '<span class="fw-700 text-sm">' + U.escapeHTML(rev.studentName) + ' <span class="badge badge-lime" style="font-size:11px;">Verified</span></span>' +
                      '<span>' + U.renderStars(rev.rating) + '</span>' +
                    '</div>' +
                    '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(rev.courseTitle) + '</div>' +
                    '<p style="margin:0;font-size:13px;color:var(--text-secondary);">' + U.escapeHTML(rev.comment) + '</p>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="pm-subpanel">' +
            '<div class="pm-subpanel-title">External Testimonials (Provider-Submitted)</div>' +
            extInnerHTML +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAppearanceEditor(state) {
    var U = App.Utils;
    var pp = state.publicProfile;
    var orderedKeys = App.Store.getOrderedPublicSectionKeys();

    return (
      '<div class="pm-editor-body">' +
        '<div class="pm-theme-split">' +
          '<div class="pm-identity-col">' +
            '<div class="pm-subpanel">' +
              '<div class="pm-subpanel-title">Profile Accent Theme</div>' +
              '<div class="pm-swatch-grid">' +
                ACCENT_PRESETS.map(function (sw) {
                  var pressed = pp.appearance.accentPreset === sw.key;
                  return (
                    '<button type="button" class="pm-swatch-btn" data-accent-pick="' + sw.key + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
                      '<span class="pm-swatch-dot" style="background:' + sw.color + ';"></span>' +
                      '<span>' + U.escapeHTML(sw.label) + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="pm-subpanel">' +
              '<div class="pm-subpanel-title">Cover Banner Pattern Preset</div>' +
              '<div class="pm-swatch-grid">' +
                COVER_PRESETS.map(function (cp) {
                  var pressed = pp.appearance.coverPreset === cp.key && !pp.appearance.coverDataUrl;
                  return (
                    '<button type="button" class="pm-swatch-btn" data-cover-pick="' + cp.key + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
                      '<span>' + U.escapeHTML(cp.label) + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="pm-writing-hint">' +
              '<strong>Platform-Managed Discovery:</strong> The <em>Similar Service Providers</em> module at the bottom of your public profile is automatically curated by VidyaEdge and cannot be manually altered.' +
            '</div>' +
          '</div>' +

          '<div class="pm-subpanel">' +
            '<div>' +
              '<div class="pm-subpanel-title">Public Section Order &amp; Visibility</div>' +
              '<div class="text-muted" style="font-size:12px;margin-top:4px;">Use ↑ / ↓ controls to reorder public sections or toggle visibility.</div>' +
            '</div>' +
            '<div class="pm-order-grid">' +
              orderedKeys.map(function (key, idx) {
                var def = SECTION_DEFS.find(function (d) { return d.publicKey === key; });
                var meta = pp.sectionMeta[key];
                return (
                  '<div class="pm-section-order-row" style="background:var(--bg-surface);">' +
                    '<div style="min-width:0;">' +
                      '<div class="fw-600 text-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + U.escapeHTML(def ? def.label : key) + '</div>' +
                      '<span class="badge ' + (meta.visible ? 'badge-lime' : 'badge-neutral') + '" style="font-size:11px;margin-top:4px;">' + (meta.visible ? 'Visible' : 'Hidden') + '</span>' +
                    '</div>' +
                    '<div class="flex-row" style="gap:4px;flex-shrink:0;">' +
                      '<label class="switch" title="Show or hide ' + U.escapeHTML(def ? def.label : key) + '"><input type="checkbox" data-ord-vis="' + U.escapeHTML(key) + '" ' + (meta.visible ? 'checked' : '') + ' /><span class="switch-slider"></span></label>' +
                      '<button type="button" class="pm-mini-icon-btn" data-ord-move="-1" data-ord-key="' + U.escapeHTML(key) + '" aria-label="Move ' + U.escapeHTML(def ? def.label : key) + ' up" ' + (idx === 0 ? 'disabled' : '') + '>' + U.icon('arrow-up') + '</button>' +
                      '<button type="button" class="pm-mini-icon-btn" data-ord-move="1" data-ord-key="' + U.escapeHTML(key) + '" aria-label="Move ' + U.escapeHTML(def ? def.label : key) + ' down" ' + (idx === orderedKeys.length - 1 ? 'disabled' : '') + '>' + U.icon('arrow-down') + '</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSocialLinksEditor(state) {
    var U = App.Utils;
    var SL = App.SocialLinks;
    var items = (state.publicProfile.socialLinks || []).map(function (raw) {
      return SL.hydrateSavedLink(raw);
    });
    var videoCount = items.filter(function (i) { return i.linkType === 'youtube_video'; }).length;
    var repoCount = items.filter(function (i) { return i.linkType === 'github_repo'; }).length;

    return (
      '<div class="pm-editor-body">' +
        '<div class="flex-between flex-wrap" style="gap:10px;">' +
          '<div class="text-muted">' +
            items.length + ' connected link' + (items.length === 1 ? '' : 's') +
            ' • Videos: <span class="tabular-nums fw-600">' + videoCount + '/' + SL.MAX_VIDEOS + '</span>' +
            ' • GitHub Repos: <span class="tabular-nums fw-600">' + repoCount + '/' + SL.MAX_GITHUB_REPOS + '</span>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="pm-add-item-btn">' + U.icon('plus') + ' Add Link</button>' +
        '</div>' +
        (items.length
          ? '<div class="pm-cards-grid">' +
              items.map(function (item, idx) {
                var isGh = item.linkType === 'github_profile' || item.linkType === 'github_repo';
                var gh = item.githubData;
                var previewStrip = '';

                if (item.linkType === 'youtube_video' && item.thumbnailUrl) {
                  previewStrip =
                    '<div class="pm-link-editor-media">' +
                      '<img src="' + U.escapeHTML(item.thumbnailUrl) + '" alt="' + U.escapeHTML(item.label) + '" class="pm-link-prev-thumb" loading="lazy" />' +
                      '<div class="text-muted" style="font-size:12px;word-break:break-all;">' + U.escapeHTML(item.url) + '</div>' +
                    '</div>';
                } else if (isGh) {
                  if (gh && gh.status === 'ok' && item.linkType === 'github_profile') {
                    previewStrip =
                      '<div class="pm-link-editor-media">' +
                        (gh.avatarUrl ? '<img src="' + U.escapeHTML(gh.avatarUrl) + '" alt="' + U.escapeHTML(gh.login || item.label) + '" style="width:40px;height:40px;border-radius:6px;object-fit:cover;border:1px solid var(--border-strong);" />' : '') +
                        '<div style="min-width:0;">' +
                          (gh.bio ? '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(gh.bio) + '</div>' : '') +
                          '<div class="text-muted" style="font-size:12px;">' + SL.formatCompactNumber(gh.publicRepos) + ' repos • ' + SL.formatCompactNumber(gh.followers) + ' followers</div>' +
                        '</div>' +
                      '</div>';
                  } else if (gh && gh.status === 'ok' && item.linkType === 'github_repo') {
                    previewStrip =
                      '<div class="pm-link-editor-media">' +
                        '<div style="min-width:0;">' +
                          (gh.description ? '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(gh.description) + '</div>' : '') +
                          '<div class="text-muted" style="font-size:12px;">' + (gh.language ? U.escapeHTML(gh.language) + ' • ' : '') + '★ ' + SL.formatCompactNumber(gh.stars) + ' • ' + SL.formatCompactNumber(gh.forks) + ' forks</div>' +
                        '</div>' +
                      '</div>';
                  } else if (gh && gh.status === 'not_found') {
                    previewStrip = '<div class="text-sm" style="color:var(--coral);">Not found or private on GitHub</div>';
                  } else if (gh && (gh.status === 'rate_limited' || gh.status === 'error')) {
                    previewStrip = '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(gh.error) + '</div>';
                  } else {
                    previewStrip = '<div class="text-muted" style="font-size:12px;">Basic GitHub card — click Refresh to fetch live stats.</div>';
                  }
                } else {
                  previewStrip = '<div class="text-muted" style="font-size:12px;word-break:break-all;">' + U.escapeHTML(item.url) + '</div>';
                }

                return (
                  '<article class="pm-item-card">' +
                    '<div>' +
                      '<div class="pm-item-top">' +
                        '<div style="min-width:0;">' +
                          '<div class="flex-row flex-wrap">' +
                            '<span class="pm-item-title">' + U.escapeHTML(item.label || item.platform) + '</span>' +
                            '<span class="badge badge-neutral">' + U.escapeHTML(item.typeLabel || item.platform) + '</span>' +
                          '</div>' +
                          (item.channelHandle ? '<div class="pm-item-sub">' + U.escapeHTML(item.channelHandle) + '</div>' : '') +
                        '</div>' +
                      '</div>' +
                      '<div class="mt-2">' + previewStrip + '</div>' +
                    '</div>' +
                    '<div class="pm-item-actions" style="padding-top:8px;border-top:1px solid var(--border-default);">' +
                      (isGh
                        ? '<button type="button" class="btn btn-cyan btn-xs" data-item-refresh="' + U.escapeHTML(item.id) + '" aria-label="Refresh GitHub data for ' + U.escapeHTML(item.label || item.url) + '">' + U.icon('refresh-cw') + ' Refresh</button>'
                        : '') +
                      '<button type="button" class="pm-mini-icon-btn" data-item-move="-1" data-item-id="' + U.escapeHTML(item.id) + '" aria-label="Move up" ' + (idx === 0 ? 'disabled' : '') + '>' + U.icon('arrow-up') + '</button>' +
                      '<button type="button" class="pm-mini-icon-btn" data-item-move="1" data-item-id="' + U.escapeHTML(item.id) + '" aria-label="Move down" ' + (idx === items.length - 1 ? 'disabled' : '') + '>' + U.icon('arrow-down') + '</button>' +
                      '<button type="button" class="btn btn-violet btn-xs" data-item-edit="' + U.escapeHTML(item.id) + '">' + U.icon('edit') + ' Edit</button>' +
                      '<button type="button" class="btn btn-coral btn-xs" data-item-del="' + U.escapeHTML(item.id) + '" aria-label="Delete ' + U.escapeHTML(item.label || item.platform) + '">' + U.icon('trash') + '</button>' +
                    '</div>' +
                  '</article>'
                );
              }).join('') +
            '</div>'
          : U.renderEmptyState({
              icon: 'globe',
              title: 'No external links added',
              subtitle: 'Paste a YouTube video, YouTube channel, GitHub profile/repo, LinkedIn, or website URL.',
              actionLabel: 'Add Link',
              actionId: 'pm-empty-add-btn'
            })) +
      '</div>'
    );
  }

  function renderActiveEditorBody(state) {
    var U = App.Utils;
    if (activeSection === 'identity') return renderIdentityEditor(state);
    if (activeSection === 'availability') return renderAvailabilityEditor(state);
    if (activeSection === 'skills') return renderSkillsEditor(state);
    if (activeSection === 'credentials') return renderCredentialsEditor(state);
    if (activeSection === 'testimonials') return renderTestimonialsEditor(state);
    if (activeSection === 'appearance') return renderAppearanceEditor(state);

    if (activeSection === 'services') {
      return renderCollectionEditor('services', state, {
        countLabel: 'services offered',
        addLabel: 'Add Service',
        emptyIcon: 'briefcase',
        emptyTitle: 'No services added yet',
        emptySub: 'Add fixed-price packages, hourly coaching, or custom quotation offerings.',
        supportsOrder: true,
        supportsFeature: true,
        getTitle: function (s) { return s.title; },
        getSub: function (s) { return s.category + ' • ' + App.PublicProfileRenderer.formatServicePrice(s) + (s.durationLabel ? ' • ' + s.durationLabel : ''); },
        getBadge: function (s) { return s.pricingModel === 'quote' ? '<span class="badge badge-cyan">Quote-Based</span>' : ''; }
      });
    }
    if (activeSection === 'experience') {
      return renderCollectionEditor('experience', state, {
        countLabel: 'experience entries',
        addLabel: 'Add Experience',
        emptyIcon: 'briefcase',
        emptyTitle: 'No work experience added',
        emptySub: 'Add relevant roles or past client engagements to build trust.',
        supportsOrder: true,
        supportsFeature: false,
        getTitle: function (e) { return e.role; },
        getSub: function (e) { return e.organization + ' • ' + (e.startDate || '') + ' to ' + (e.current ? 'Present' : (e.endDate || '—')); }
      });
    }
    if (activeSection === 'education') {
      return renderCollectionEditor('education', state, {
        countLabel: 'education records',
        addLabel: 'Add Education',
        emptyIcon: 'graduation-cap',
        emptyTitle: 'No education entries added',
        emptySub: 'Education is optional—add degrees or diplomas relevant to your services.',
        supportsOrder: true,
        supportsFeature: false,
        getTitle: function (ed) { return ed.degree + (ed.field ? ' in ' + ed.field : ''); },
        getSub: function (ed) { return ed.institution + (ed.endYear ? ' (' + ed.endYear + ')' : ''); }
      });
    }
    if (activeSection === 'portfolio') {
      return renderCollectionEditor('portfolio', state, {
        countLabel: 'portfolio projects',
        addLabel: 'Add Project',
        emptyIcon: 'layers',
        emptyTitle: 'No portfolio samples yet',
        emptySub: 'Add past projects, curriculum packs, or case studies with measurable outcomes.',
        supportsOrder: true,
        supportsFeature: true,
        getTitle: function (p) { return p.title; },
        getSub: function (p) { return p.category + (p.outcome ? ' • ' + p.outcome : ''); }
      });
    }
    if (activeSection === 'social') {
      return renderSocialLinksEditor(state);
    }
    if (activeSection === 'faqs') {
      return renderCollectionEditor('faqs', state, {
        countLabel: 'FAQs published',
        addLabel: 'Add FAQ',
        emptyIcon: 'help-circle',
        emptyTitle: 'No FAQs added yet',
        emptySub: 'Answer common questions about pricing, trial sessions, or deliverables.',
        supportsOrder: true,
        supportsFeature: false,
        getTitle: function (f) { return f.question; },
        getSub: function (f) { return f.answer; }
      });
    }
    return '';
  }

  function openSectionItemModal(sectionKey, itemId, onDone) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var pp = state.publicProfile;
    var listMap = {
      services: 'services',
      experience: 'experience',
      education: 'education',
      credentials: 'credentials',
      portfolio: 'portfolio',
      testimonials: 'externalTestimonials',
      social: 'socialLinks',
      faqs: 'faqs'
    };
    var listKey = listMap[sectionKey];
    var existing = itemId ? (pp[listKey] || []).find(function (x) { return x.id === itemId; }) : null;
    var isEdit = Boolean(existing);

    if (sectionKey === 'services') {
      var srv = existing || { title: '', category: 'Live Cohorts', shortDesc: '', detailedDesc: '', inclusions: [], deliveryMode: 'online', pricingModel: 'fixed', price: '', durationLabel: '', tags: [], imageDataUrl: '', featured: false };
      var tempImg = srv.imageDataUrl || '';
      U.openModal({
        title: isEdit ? 'Edit Service' : 'Add Service',
        large: true,
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field"><label class="form-label" for="ms-title">Service Name <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="ms-title" value="' + U.escapeHTML(srv.title) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="ms-cat">Category <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="ms-cat" value="' + U.escapeHTML(srv.category) + '" required /></div>' +
            '<div class="form-field full"><label class="form-label" for="ms-short">Short Description <span style="color:var(--coral);">*</span></label><textarea class="textarea" id="ms-short" style="min-height:72px;" required>' + U.escapeHTML(srv.shortDesc) + '</textarea></div>' +
            '<div class="form-field"><label class="form-label" for="ms-pmodel">Pricing Model</label>' +
              '<select class="select" id="ms-pmodel">' +
                '<option value="fixed" ' + (srv.pricingModel === 'fixed' ? 'selected' : '') + '>Fixed Price</option>' +
                '<option value="starting_at" ' + (srv.pricingModel === 'starting_at' ? 'selected' : '') + '>Starting At</option>' +
                '<option value="quote" ' + (srv.pricingModel === 'quote' ? 'selected' : '') + '>Quotation-Based (No fixed price)</option>' +
              '</select>' +
            '</div>' +
            '<div class="form-field" id="ms-price-wrap"><label class="form-label" for="ms-price">Price (INR)</label><input type="number" min="0" class="input" id="ms-price" value="' + U.escapeHTML(srv.price || '') + '" placeholder="e.g. 2499" /></div>' +
            '<div class="form-field"><label class="form-label" for="ms-delivery">Delivery Method</label>' +
              '<select class="select" id="ms-delivery">' +
                '<option value="online" ' + (srv.deliveryMode === 'online' ? 'selected' : '') + '>Online</option>' +
                '<option value="onsite" ' + (srv.deliveryMode === 'onsite' ? 'selected' : '') + '>Onsite</option>' +
                '<option value="both" ' + (srv.deliveryMode === 'both' ? 'selected' : '') + '>Online &amp; Onsite</option>' +
              '</select>' +
            '</div>' +
            '<div class="form-field"><label class="form-label" for="ms-duration">Duration / Delivery Time</label><input type="text" class="input" id="ms-duration" value="' + U.escapeHTML(srv.durationLabel || '') + '" placeholder="e.g. 60 mins / session" /></div>' +
            '<div class="form-field full"><label class="flex-row text-sm" style="cursor:pointer;"><input type="checkbox" id="ms-featured" ' + (srv.featured ? 'checked' : '') + ' /> <span>Mark as Featured Service</span></label></div>' +
            '<div class="form-field full">' +
              '<details class="pm-disclosure">' +
                '<summary><span>Optional Details (Inclusions, Tags &amp; Image)</span>' + U.icon('chevron-down') + '</summary>' +
                '<div class="pm-disclosure-body">' +
                  '<div class="form-field"><label class="form-label" for="ms-inc">What is Included (one item per line)</label><textarea class="textarea" id="ms-inc" style="min-height:72px;">' + U.escapeHTML((srv.inclusions || []).join('\n')) + '</textarea></div>' +
                  '<div class="form-field"><label class="form-label" for="ms-tags">Tags (comma-separated)</label><input type="text" class="input" id="ms-tags" value="' + U.escapeHTML((srv.tags || []).join(', ')) + '" /></div>' +
                  '<div class="form-field"><label class="form-label" for="ms-img">Service Thumbnail (Local Preview)</label><input type="file" id="ms-img" accept="image/*" class="input" style="padding:8px;" /></div>' +
                '</div>' +
              '</details>' +
            '</div>' +
            '<div class="form-error full" id="ms-err" hidden></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="ms-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save Service</button>',
        onMount: function () {
          var pModel = document.getElementById('ms-pmodel');
          var pWrap = document.getElementById('ms-price-wrap');
          function syncPriceField() { pWrap.style.display = pModel.value === 'quote' ? 'none' : 'flex'; }
          syncPriceField();
          pModel.addEventListener('change', syncPriceField);
          document.getElementById('ms-img').addEventListener('change', function (e) {
            U.readImageFileAsDataUrl(e.target.files[0], 700, function (url) { tempImg = url; });
          });
          document.getElementById('ms-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var model = pModel.value;
            var priceVal = Number(document.getElementById('ms-price').value);
            if (model !== 'quote' && (!priceVal || priceVal <= 0)) {
              var err = document.getElementById('ms-err');
              err.textContent = 'Enter a positive price, or switch Pricing Model to Quotation-Based.';
              err.hidden = false;
              return;
            }
            S.savePublicItem('services', {
              id: existing ? existing.id : null,
              title: document.getElementById('ms-title').value.trim(),
              category: document.getElementById('ms-cat').value.trim(),
              shortDesc: document.getElementById('ms-short').value.trim(),
              pricingModel: model,
              price: model === 'quote' ? null : priceVal,
              deliveryMode: document.getElementById('ms-delivery').value,
              durationLabel: document.getElementById('ms-duration').value.trim(),
              featured: document.getElementById('ms-featured').checked,
              inclusions: document.getElementById('ms-inc').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean),
              tags: document.getElementById('ms-tags').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
              imageDataUrl: tempImg
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('Service saved');
          });
        }
      });
      return;
    }

    if (sectionKey === 'experience') {
      var exp = existing || { organization: '', role: '', startDate: '', endDate: '', current: false, responsibilities: '', accomplishments: '' };
      U.openModal({
        title: isEdit ? 'Edit Experience' : 'Add Experience',
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field"><label class="form-label" for="mx-role">Job Title / Role <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mx-role" value="' + U.escapeHTML(exp.role) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="mx-org">Organization / Client <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mx-org" value="' + U.escapeHTML(exp.organization) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="mx-start">Start Date (YYYY-MM) <span style="color:var(--coral);">*</span></label><input type="month" class="input" id="mx-start" value="' + U.escapeHTML(exp.startDate) + '" required /></div>' +
            '<div class="form-field" id="mx-end-wrap"><label class="form-label" for="mx-end">End Date (YYYY-MM)</label><input type="month" class="input" id="mx-end" value="' + U.escapeHTML(exp.endDate) + '" /></div>' +
            '<div class="form-field full"><label class="flex-row text-sm" style="cursor:pointer;"><input type="checkbox" id="mx-curr" ' + (exp.current ? 'checked' : '') + ' /> <span>Currently working here</span></label></div>' +
            '<div class="form-field full"><label class="form-label" for="mx-resp">Responsibilities</label><textarea class="textarea" id="mx-resp" style="min-height:72px;">' + U.escapeHTML(exp.responsibilities) + '</textarea></div>' +
            '<div class="form-field full"><label class="form-label" for="mx-acc">Key Accomplishments</label><textarea class="textarea" id="mx-acc" style="min-height:72px;">' + U.escapeHTML(exp.accomplishments) + '</textarea></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="mx-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save Experience</button>',
        onMount: function () {
          var curr = document.getElementById('mx-curr');
          var endWrap = document.getElementById('mx-end-wrap');
          function syncEnd() { endWrap.style.opacity = curr.checked ? '0.45' : '1'; document.getElementById('mx-end').disabled = curr.checked; }
          syncEnd();
          curr.addEventListener('change', syncEnd);
          document.getElementById('mx-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            S.savePublicItem('experience', {
              id: existing ? existing.id : null,
              role: document.getElementById('mx-role').value.trim(),
              organization: document.getElementById('mx-org').value.trim(),
              startDate: document.getElementById('mx-start').value,
              endDate: curr.checked ? '' : document.getElementById('mx-end').value,
              current: curr.checked,
              responsibilities: document.getElementById('mx-resp').value.trim(),
              accomplishments: document.getElementById('mx-acc').value.trim()
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('Experience saved');
          });
        }
      });
      return;
    }

    if (sectionKey === 'education') {
      var ed = existing || { institution: '', degree: '', field: '', startYear: '', endYear: '', description: '', url: '' };
      U.openModal({
        title: isEdit ? 'Edit Education' : 'Add Education',
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field full"><label class="form-label" for="me-inst">Institution Name <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="me-inst" value="' + U.escapeHTML(ed.institution) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="me-deg">Degree / Qualification <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="me-deg" value="' + U.escapeHTML(ed.degree) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="me-field">Field of Study</label><input type="text" class="input" id="me-field" value="' + U.escapeHTML(ed.field) + '" /></div>' +
            '<div class="form-field"><label class="form-label" for="me-sy">Start Year</label><input type="text" class="input" id="me-sy" value="' + U.escapeHTML(ed.startYear) + '" placeholder="e.g. 2016" /></div>' +
            '<div class="form-field"><label class="form-label" for="me-ey">Graduation Year</label><input type="text" class="input" id="me-ey" value="' + U.escapeHTML(ed.endYear || ed.graduationYear || '') + '" placeholder="e.g. 2020" /></div>' +
            '<div class="form-field full"><label class="form-label" for="me-desc">Achievements / Description</label><textarea class="textarea" id="me-desc" style="min-height:70px;">' + U.escapeHTML(ed.description) + '</textarea></div>' +
            '<div class="form-field full"><label class="form-label" for="me-url">Institution / Record URL (Optional)</label><input type="url" class="input" id="me-url" value="' + U.escapeHTML(ed.url) + '" placeholder="https://..." /></div>' +
            '<div class="form-error full" id="me-err" hidden></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="me-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save Education</button>',
        onMount: function () {
          document.getElementById('me-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var urlVal = document.getElementById('me-url').value.trim();
            if (urlVal && !U.isValidHttpUrl(urlVal)) {
              var err = document.getElementById('me-err');
              err.textContent = 'Please enter a valid URL starting with https:// or http://';
              err.hidden = false;
              return;
            }
            S.savePublicItem('education', {
              id: existing ? existing.id : null,
              institution: document.getElementById('me-inst').value.trim(),
              degree: document.getElementById('me-deg').value.trim(),
              field: document.getElementById('me-field').value.trim(),
              startYear: document.getElementById('me-sy').value.trim(),
              endYear: document.getElementById('me-ey').value.trim(),
              description: document.getElementById('me-desc').value.trim(),
              url: urlVal
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('Education saved');
          });
        }
      });
      return;
    }

    if (sectionKey === 'credentials') {
      var cr = existing || { name: '', issuer: '', issueDate: '', expiryDate: '', credentialId: '', verificationUrl: '', docName: '', docPreviewUrl: '', verificationStatus: 'submitted' };
      var tempDocPreview = cr.docPreviewUrl || '';
      var tempDocName = cr.docName || '';
      var isPlatformVerified = cr.verificationStatus === 'verified';
      U.openModal({
        title: isEdit ? 'Edit Certification' : 'Add Certification',
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field full"><label class="form-label" for="mc-name">Certificate / Credential Name <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mc-name" value="' + U.escapeHTML(cr.name) + '" required /></div>' +
            '<div class="form-field full"><label class="form-label" for="mc-issuer">Issuing Organization <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mc-issuer" value="' + U.escapeHTML(cr.issuer) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="mc-issue">Issue Date</label><input type="month" class="input" id="mc-issue" value="' + U.escapeHTML(cr.issueDate) + '" /></div>' +
            '<div class="form-field"><label class="form-label" for="mc-exp">Expiration Date (Optional)</label><input type="month" class="input" id="mc-exp" value="' + U.escapeHTML(cr.expiryDate) + '" /></div>' +
            '<div class="form-field"><label class="form-label" for="mc-id">Credential ID</label><input type="text" class="input mono" id="mc-id" value="' + U.escapeHTML(cr.credentialId) + '" /></div>' +
            '<div class="form-field"><label class="form-label" for="mc-url">Verification URL</label><input type="url" class="input" id="mc-url" value="' + U.escapeHTML(cr.verificationUrl) + '" placeholder="https://..." /></div>' +
            '<div class="form-field full"><label class="form-label" for="mc-file">Certificate Document / Image (Simulated Preview)</label><input type="file" class="input" id="mc-file" style="padding:8px;" />' +
              '<span class="text-muted" style="font-size:12px;">' + (tempDocName ? 'Attached: ' + U.escapeHTML(tempDocName) : 'Prototype note: Uploading a file does not auto-verify the credential.') + '</span></div>' +
            (!isPlatformVerified
              ? '<div class="form-field full"><label class="form-label" for="mc-status">Submission State (Prototype Demo)</label>' +
                  '<select class="select" id="mc-status">' +
                    '<option value="submitted" ' + (cr.verificationStatus === 'submitted' ? 'selected' : '') + '>Submitted (Awaiting Review)</option>' +
                    '<option value="verification_pending" ' + (cr.verificationStatus === 'verification_pending' ? 'selected' : '') + '>Verification Pending</option>' +
                    '<option value="not_verified" ' + (cr.verificationStatus === 'not_verified' ? 'selected' : '') + '>Not Verified (Self-Listed)</option>' +
                  '</select>' +
                '</div>'
              : '<div class="form-field full"><span class="badge badge-lime">Platform Verified by VidyaEdge</span></div>') +
            '<div class="form-error full" id="mc-err" hidden></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="mc-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save Certification</button>',
        onMount: function () {
          document.getElementById('mc-file').addEventListener('change', function (e) {
            var f = e.target.files[0];
            if (f) tempDocName = f.name;
          });
          document.getElementById('mc-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var urlVal = document.getElementById('mc-url').value.trim();
            if (urlVal && !U.isValidHttpUrl(urlVal)) {
              var err = document.getElementById('mc-err');
              err.textContent = 'Verification URL must start with https:// or http://';
              err.hidden = false;
              return;
            }
            var statusVal = isPlatformVerified ? 'verified' : document.getElementById('mc-status').value;
            S.savePublicItem('credentials', {
              id: existing ? existing.id : null,
              name: document.getElementById('mc-name').value.trim(),
              issuer: document.getElementById('mc-issuer').value.trim(),
              issueDate: document.getElementById('mc-issue').value,
              expiryDate: document.getElementById('mc-exp').value,
              credentialId: document.getElementById('mc-id').value.trim(),
              verificationUrl: urlVal,
              docName: tempDocName,
              docPreviewUrl: tempDocPreview,
              verificationStatus: statusVal
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('Certification saved');
          });
        }
      });
      return;
    }

    if (sectionKey === 'portfolio') {
      var pt = existing || { title: '', category: '', shortDesc: '', role: '', tools: [], outcome: '', projectUrl: '', videoUrl: '', coverDataUrl: '', featured: false };
      var tempCover = pt.coverDataUrl || '';
      U.openModal({
        title: isEdit ? 'Edit Portfolio Project' : 'Add Project',
        large: true,
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field"><label class="form-label" for="mp-title">Project Title <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mp-title" value="' + U.escapeHTML(pt.title) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="mp-cat">Category <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mp-cat" value="' + U.escapeHTML(pt.category) + '" placeholder="e.g. Analytics Curriculum" required /></div>' +
            '<div class="form-field full"><label class="form-label" for="mp-desc">Short Description <span style="color:var(--coral);">*</span></label><textarea class="textarea" id="mp-desc" style="min-height:72px;" required>' + U.escapeHTML(pt.shortDesc) + '</textarea></div>' +
            '<div class="form-field"><label class="form-label" for="mp-role">Your Role</label><input type="text" class="input" id="mp-role" value="' + U.escapeHTML(pt.role) + '" placeholder="e.g. Lead Architect" /></div>' +
            '<div class="form-field"><label class="form-label" for="mp-tools">Tools / Technologies (comma-separated)</label><input type="text" class="input" id="mp-tools" value="' + U.escapeHTML((pt.tools || []).join(', ')) + '" /></div>' +
            '<div class="form-field full"><label class="form-label" for="mp-outcome">Outcome / Measurable Result</label><input type="text" class="input" id="mp-outcome" value="' + U.escapeHTML(pt.outcome) + '" placeholder="e.g. Improved mock scores by 28%" /></div>' +
            '<div class="form-field"><label class="form-label" for="mp-url">External Project URL</label><input type="url" class="input" id="mp-url" value="' + U.escapeHTML(pt.projectUrl) + '" placeholder="https://..." /></div>' +
            '<div class="form-field"><label class="form-label" for="mp-vid">Demo Video Link (Optional)</label><input type="url" class="input" id="mp-vid" value="' + U.escapeHTML(pt.videoUrl) + '" placeholder="https://youtube.com/..." /></div>' +
            '<div class="form-field full"><label class="form-label" for="mp-cover">Cover Thumbnail (Local Browser Preview)</label><input type="file" id="mp-cover" accept="image/*" class="input" style="padding:8px;" /></div>' +
            '<div class="form-field full"><label class="flex-row text-sm" style="cursor:pointer;"><input type="checkbox" id="mp-feat" ' + (pt.featured ? 'checked' : '') + ' /> <span>Feature this project on public profile</span></label></div>' +
            '<div class="form-error full" id="mp-err" hidden></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="mp-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save Project</button>',
        onMount: function () {
          document.getElementById('mp-cover').addEventListener('change', function (e) {
            U.readImageFileAsDataUrl(e.target.files[0], 700, function (url) { tempCover = url; });
          });
          document.getElementById('mp-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var pUrl = document.getElementById('mp-url').value.trim();
            var vUrl = document.getElementById('mp-vid').value.trim();
            if ((pUrl && !U.isValidHttpUrl(pUrl)) || (vUrl && !U.isValidHttpUrl(vUrl))) {
              var err = document.getElementById('mp-err');
              err.textContent = 'Project and video URLs must start with https:// or http://';
              err.hidden = false;
              return;
            }
            S.savePublicItem('portfolio', {
              id: existing ? existing.id : null,
              title: document.getElementById('mp-title').value.trim(),
              category: document.getElementById('mp-cat').value.trim(),
              shortDesc: document.getElementById('mp-desc').value.trim(),
              role: document.getElementById('mp-role').value.trim(),
              tools: document.getElementById('mp-tools').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
              outcome: document.getElementById('mp-outcome').value.trim(),
              projectUrl: pUrl,
              videoUrl: vUrl,
              coverDataUrl: tempCover,
              featured: document.getElementById('mp-feat').checked
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('Project saved');
          });
        }
      });
      return;
    }

    if (sectionKey === 'testimonials') {
      var et = existing || { authorName: '', authorRole: '', text: '', photoDataUrl: '', sourceUrl: '', authorized: false };
      var tempPhoto = et.photoDataUrl || '';
      U.openModal({
        title: isEdit ? 'Edit External Testimonial' : 'Add External Testimonial',
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field"><label class="form-label" for="mt-name">Client / Reference Name <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mt-name" value="' + U.escapeHTML(et.authorName) + '" required /></div>' +
            '<div class="form-field"><label class="form-label" for="mt-role">Designation / Organization</label><input type="text" class="input" id="mt-role" value="' + U.escapeHTML(et.authorRole) + '" /></div>' +
            '<div class="form-field full"><label class="form-label" for="mt-text">Testimonial Text <span style="color:var(--coral);">*</span></label><textarea class="textarea" id="mt-text" required>' + U.escapeHTML(et.text) + '</textarea></div>' +
            '<div class="form-field"><label class="form-label" for="mt-src">Source Link (Optional)</label><input type="url" class="input" id="mt-src" value="' + U.escapeHTML(et.sourceUrl) + '" placeholder="https://linkedin.com/..." /></div>' +
            '<div class="form-field"><label class="form-label" for="mt-photo">Photo (Optional Local Preview)</label><input type="file" id="mt-photo" accept="image/*" class="input" style="padding:8px;" /></div>' +
            '<div class="form-field full"><label class="flex-row text-sm" style="cursor:pointer;"><input type="checkbox" id="mt-auth" ' + (et.authorized ? 'checked' : '') + ' required /> <span>I confirm I have permission from this client/reference to publish this testimonial. <span style="color:var(--coral);">*</span></span></label></div>' +
            '<div class="form-error full" id="mt-err" hidden></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="mt-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save Testimonial</button>',
        onMount: function () {
          document.getElementById('mt-photo').addEventListener('change', function (e) {
            U.readImageFileAsDataUrl(e.target.files[0], 500, function (url) { tempPhoto = url; });
          });
          document.getElementById('mt-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var sUrl = document.getElementById('mt-src').value.trim();
            if (sUrl && !U.isValidHttpUrl(sUrl)) {
              var err = document.getElementById('mt-err');
              err.textContent = 'Source link must start with https:// or http://';
              err.hidden = false;
              return;
            }
            S.savePublicItem('externalTestimonials', {
              id: existing ? existing.id : null,
              authorName: document.getElementById('mt-name').value.trim(),
              authorRole: document.getElementById('mt-role').value.trim(),
              text: document.getElementById('mt-text').value.trim(),
              sourceUrl: sUrl,
              photoDataUrl: tempPhoto,
              authorized: document.getElementById('mt-auth').checked
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('External testimonial saved');
          });
        }
      });
      return;
    }

    if (sectionKey === 'social') {
      var SL = App.SocialLinks;
      var lk = existing ? SL.hydrateSavedLink(existing) : null;
      var currentDetected = lk ? SL.detectLink(lk.url) : null;
      var currentGhData = lk && lk.githubData ? lk.githubData : null;
      var titleTouched = Boolean(isEdit && lk && lk.label);
      var fetchSeq = 0;
      var debounceTimer = null;

      U.openModal({
        title: isEdit ? 'Edit Link' : 'Add Link',
        large: true,
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field full">' +
              '<label class="form-label" for="ml-url">Paste a URL <span style="color:var(--coral);">*</span></label>' +
              '<input type="text" class="input" id="ml-url" value="' + U.escapeHTML(lk ? lk.url : '') + '" placeholder="https://youtube.com/watch?v=... or github.com/user/repo or yourwebsite.com" autocomplete="off" required />' +
              '<span class="text-muted" style="font-size:12px;">Supports YouTube videos/channels, GitHub profiles/repos, LinkedIn, and websites (https:// added automatically if omitted).</span>' +
            '</div>' +
            '<div class="form-field full">' +
              '<label class="form-label" for="ml-title">Title (Editable before saving) <span style="color:var(--coral);">*</span></label>' +
              '<input type="text" class="input" id="ml-title" value="' + U.escapeHTML(lk ? lk.label : '') + '" placeholder="Auto-filled from detected link — customize as needed" required />' +
            '</div>' +
            '<div class="form-field full">' +
              '<div class="form-label">Live Preview</div>' +
              '<div id="ml-preview" class="pm-link-preview-box">' +
                '<div class="text-muted" style="font-size:13px;">Paste a URL above to detect its type and preview it.</div>' +
              '</div>' +
            '</div>' +
            '<div class="form-error full" id="ml-err" hidden></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="ml-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary" id="ml-save-btn">Save Link</button>',
        onMount: function () {
          var urlEl = document.getElementById('ml-url');
          var titleEl = document.getElementById('ml-title');
          var prevEl = document.getElementById('ml-preview');
          var errEl = document.getElementById('ml-err');
          var saveBtn = document.getElementById('ml-save-btn');

          function setError(msg) {
            if (msg) {
              errEl.textContent = msg;
              errEl.hidden = false;
            } else {
              errEl.textContent = '';
              errEl.hidden = true;
            }
          }

          function renderPreviewBox(det, ghData, isLoading) {
            if (!det || !det.ok) {
              prevEl.innerHTML = '<div class="text-muted" style="font-size:13px;">' + (urlEl.value.trim() ? U.escapeHTML(det ? det.error : 'Invalid URL') : 'Paste a URL above to detect its type and preview it.') + '</div>';
              return;
            }
            var customTitle = titleEl.value.trim() || det.defaultTitle;
            var badge = '<span class="badge badge-neutral">' + U.escapeHTML(det.typeLabel) + '</span>';

            if (det.linkType === 'youtube_video') {
              prevEl.innerHTML =
                '<div class="pm-link-prev-row">' +
                  '<img class="pm-link-prev-thumb" src="' + U.escapeHTML(det.thumbnailUrl) + '" alt="' + U.escapeHTML(customTitle) + '" />' +
                  '<div style="min-width:0;flex:1;">' +
                    '<div class="flex-row flex-wrap">' + badge + '</div>' +
                    '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                    '<div class="text-muted" style="font-size:12px;word-break:break-all;">' + U.escapeHTML(det.url) + '</div>' +
                  '</div>' +
                '</div>';
              return;
            }

            if (det.linkType === 'youtube_channel') {
              prevEl.innerHTML =
                '<div class="pm-link-prev-row">' +
                  '<span class="pm-link-brand-icon is-yt">' + U.icon('youtube') + '</span>' +
                  '<div style="min-width:0;flex:1;">' +
                    '<div class="flex-row flex-wrap">' + badge + '</div>' +
                    '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                    '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(det.channelHandle) + ' • Visit channel</div>' +
                  '</div>' +
                '</div>';
              return;
            }

            if (det.linkType === 'github_profile' || det.linkType === 'github_repo') {
              if (isLoading) {
                prevEl.innerHTML =
                  '<div class="pm-link-prev-row">' +
                    '<span class="pm-link-brand-icon is-gh">' + U.icon('github') + '</span>' +
                    '<div style="min-width:0;flex:1;">' +
                      '<div class="flex-row flex-wrap">' + badge + '<span class="badge badge-cyan">Fetching GitHub...</span></div>' +
                      '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                      '<div class="text-muted" style="font-size:12px;">Loading profile/repository metadata from api.github.com...</div>' +
                    '</div>' +
                  '</div>';
                return;
              }
              if (ghData && ghData.status === 'not_found') {
                prevEl.innerHTML =
                  '<div class="pm-link-prev-row">' +
                    '<span class="pm-link-brand-icon is-gh">' + U.icon('github') + '</span>' +
                    '<div style="min-width:0;flex:1;">' +
                      '<div class="flex-row flex-wrap">' + badge + '<span class="badge badge-coral">Not found or private</span></div>' +
                      '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                      '<div class="text-muted" style="font-size:12px;">GitHub returned 404 (Not found or private). Check the URL or save as a basic card.</div>' +
                    '</div>' +
                  '</div>';
                return;
              }
              if (ghData && (ghData.status === 'rate_limited' || ghData.status === 'error')) {
                prevEl.innerHTML =
                  '<div class="pm-link-prev-row">' +
                    '<span class="pm-link-brand-icon is-gh">' + U.icon('github') + '</span>' +
                    '<div style="min-width:0;flex:1;">' +
                      '<div class="flex-row flex-wrap">' + badge + '<span class="badge badge-yellow">Basic Card Fallback</span></div>' +
                      '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                      '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(ghData.error) + '</div>' +
                    '</div>' +
                  '</div>';
                return;
              }
              if (ghData && ghData.status === 'ok' && det.linkType === 'github_profile') {
                prevEl.innerHTML =
                  '<div class="pm-link-prev-row">' +
                    (ghData.avatarUrl
                      ? '<img src="' + U.escapeHTML(ghData.avatarUrl) + '" alt="' + U.escapeHTML(ghData.login) + '" style="width:48px;height:48px;border-radius:8px;object-fit:cover;border:1px solid var(--border-strong);" />'
                      : '<span class="pm-link-brand-icon is-gh">' + U.icon('github') + '</span>') +
                    '<div style="min-width:0;flex:1;">' +
                      '<div class="flex-row flex-wrap">' + badge + '<span class="text-muted" style="font-size:12px;">@' + U.escapeHTML(ghData.login) + '</span></div>' +
                      '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                      (ghData.bio ? '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(ghData.bio) + '</div>' : '') +
                      '<div class="text-muted mt-2" style="font-size:12px;">' + SL.formatCompactNumber(ghData.publicRepos) + ' repos • ' + SL.formatCompactNumber(ghData.followers) + ' followers</div>' +
                    '</div>' +
                  '</div>';
                return;
              }
              if (ghData && ghData.status === 'ok' && det.linkType === 'github_repo') {
                prevEl.innerHTML =
                  '<div class="pm-link-prev-row">' +
                    '<span class="pm-link-brand-icon is-gh">' + U.icon('github') + '</span>' +
                    '<div style="min-width:0;flex:1;">' +
                      '<div class="flex-row flex-wrap">' + badge + (ghData.language ? '<span class="badge badge-cyan">' + U.escapeHTML(ghData.language) + '</span>' : '') + '</div>' +
                      '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                      (ghData.description ? '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(ghData.description) + '</div>' : '') +
                      '<div class="text-muted mt-2" style="font-size:12px;">★ ' + SL.formatCompactNumber(ghData.stars) + ' stars • ' + SL.formatCompactNumber(ghData.forks) + ' forks</div>' +
                    '</div>' +
                  '</div>';
                return;
              }
              prevEl.innerHTML =
                '<div class="pm-link-prev-row">' +
                  '<span class="pm-link-brand-icon is-gh">' + U.icon('github') + '</span>' +
                  '<div style="min-width:0;flex:1;">' +
                    '<div class="flex-row flex-wrap">' + badge + '</div>' +
                    '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                    '<div class="text-muted" style="font-size:12px;word-break:break-all;">' + U.escapeHTML(det.url) + '</div>' +
                  '</div>' +
                '</div>';
              return;
            }

            // LinkedIn / Website / Branded card
            var brandIcon = det.linkType === 'linkedin' ? 'linkedin' : 'globe';
            var brandCls = det.linkType === 'linkedin' ? 'is-li' : 'is-web';
            prevEl.innerHTML =
              '<div class="pm-link-prev-row">' +
                '<span class="pm-link-brand-icon ' + brandCls + '">' + U.icon(brandIcon) + '</span>' +
                '<div style="min-width:0;flex:1;">' +
                  '<div class="flex-row flex-wrap">' + badge + '</div>' +
                  '<div class="fw-700 mt-2">' + U.escapeHTML(customTitle) + '</div>' +
                  '<div class="text-muted" style="font-size:12px;word-break:break-all;">' + U.escapeHTML(det.url) + '</div>' +
                '</div>' +
              '</div>';
          }

          function runDetection(fetchRemote) {
            var raw = urlEl.value;
            var det = SL.detectLink(raw);
            currentDetected = det;
            if (!det.ok) {
              currentGhData = null;
              setError(raw.trim() ? det.error : '');
              renderPreviewBox(det, null, false);
              return;
            }

            var listCheck = SL.validateAgainstList(det, pp.socialLinks, existing ? existing.id : null);
            if (!listCheck.ok) {
              setError(listCheck.error);
            } else {
              setError('');
            }

            if (!titleTouched || !titleEl.value.trim()) {
              titleEl.value = det.defaultTitle;
            }

            if (!fetchRemote) {
              renderPreviewBox(det, currentGhData, false);
              return;
            }

            var seq = ++fetchSeq;
            if (det.linkType === 'github_profile' || det.linkType === 'github_repo') {
              currentGhData = null;
              renderPreviewBox(det, null, true);
              SL.fetchGitHubData(det).then(function (ghRes) {
                if (seq !== fetchSeq) return;
                currentGhData = ghRes;
                if (ghRes && ghRes.status === 'ok' && !titleTouched) {
                  titleEl.value = det.linkType === 'github_profile' ? (ghRes.name || det.defaultTitle) : (ghRes.fullName || det.defaultTitle);
                }
                renderPreviewBox(det, currentGhData, false);
              });
            } else if (det.linkType === 'youtube_video') {
              renderPreviewBox(det, null, false);
              SL.fetchYouTubeTitle(det.videoId).then(function (ytTitle) {
                if (seq !== fetchSeq || !ytTitle) return;
                if (!titleTouched) titleEl.value = ytTitle;
                renderPreviewBox(det, null, false);
              });
            } else {
              currentGhData = null;
              renderPreviewBox(det, null, false);
            }
          }

          if (currentDetected && currentDetected.ok) {
            renderPreviewBox(currentDetected, currentGhData, false);
          }

          titleEl.addEventListener('input', function () {
            titleTouched = Boolean(titleEl.value.trim());
            if (currentDetected && currentDetected.ok) {
              renderPreviewBox(currentDetected, currentGhData, false);
            }
          });

          urlEl.addEventListener('input', function () {
            clearTimeout(debounceTimer);
            runDetection(false);
            debounceTimer = setTimeout(function () {
              runDetection(true);
            }, 350);
          });

          urlEl.addEventListener('paste', function () {
            clearTimeout(debounceTimer);
            setTimeout(function () { runDetection(true); }, 20);
          });

          document.getElementById('ml-cancel').addEventListener('click', U.closeModal);

          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var det = SL.detectLink(urlEl.value);
            if (!det.ok) {
              setError(det.error);
              return;
            }
            var listCheck = SL.validateAgainstList(det, pp.socialLinks, existing ? existing.id : null);
            if (!listCheck.ok) {
              setError(listCheck.error);
              return;
            }
            var finalTitle = titleEl.value.trim() || det.defaultTitle;

            var persistLink = function (ghData) {
              S.savePublicItem('socialLinks', {
                id: existing ? existing.id : null,
                url: det.url,
                label: finalTitle,
                platform: det.platform,
                linkType: det.linkType,
                typeLabel: det.typeLabel,
                canonicalKey: det.canonicalKey,
                videoId: det.videoId || '',
                thumbnailUrl: det.thumbnailUrl || '',
                embedBaseUrl: det.embedBaseUrl || '',
                channelHandle: det.channelHandle || '',
                githubOwner: det.githubOwner || '',
                githubRepo: det.githubRepo || '',
                displayHost: det.displayHost || '',
                githubData: ghData || null
              }, { skipRouteRerender: true });
              U.closeModal();
              onDone('Link saved');
            };

            if ((det.linkType === 'github_profile' || det.linkType === 'github_repo') && !currentGhData) {
              saveBtn.disabled = true;
              saveBtn.textContent = 'Checking GitHub...';
              SL.fetchGitHubData(det).then(function (ghRes) {
                persistLink(ghRes);
              });
            } else {
              persistLink(currentGhData);
            }
          });
        }
      });
      return;
    }

    if (sectionKey === 'faqs') {
      var fq = existing || { question: '', answer: '' };
      U.openModal({
        title: isEdit ? 'Edit FAQ' : 'Add FAQ',
        bodyHTML:
          '<form id="pm-item-form" class="form-grid">' +
            '<div class="form-field full"><label class="form-label" for="mf-q">Question <span style="color:var(--coral);">*</span></label><input type="text" class="input" id="mf-q" value="' + U.escapeHTML(fq.question) + '" placeholder="e.g. Do you offer online consultations?" required /></div>' +
            '<div class="form-field full"><label class="form-label" for="mf-a">Answer <span style="color:var(--coral);">*</span></label><textarea class="textarea" id="mf-a" required>' + U.escapeHTML(fq.answer) + '</textarea></div>' +
          '</form>',
        footerHTML: '<button type="button" class="btn btn-secondary" id="mf-cancel">Cancel</button><button type="submit" form="pm-item-form" class="btn btn-primary">Save FAQ</button>',
        onMount: function () {
          document.getElementById('mf-cancel').addEventListener('click', U.closeModal);
          document.getElementById('pm-item-form').addEventListener('submit', function (e) {
            e.preventDefault();
            S.savePublicItem('faqs', {
              id: existing ? existing.id : null,
              question: document.getElementById('mf-q').value.trim(),
              answer: document.getElementById('mf-a').value.trim()
            }, { skipRouteRerender: true });
            U.closeModal();
            onDone('FAQ saved');
          });
        }
      });
    }
  }

  function openPublishModal(container) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();
    var missing = validateForPublish(state);

    if (missing.length) {
      U.openModal({
        title: 'Complete Essential Details Before Publishing',
        bodyHTML:
          '<p>Before simulating publication, please complete these essential fields so customers have a clear overview:</p>' +
          '<ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;">' +
            missing.map(function (m) {
              return '<li><button type="button" class="btn btn-ghost btn-xs" data-jump-req="' + U.escapeHTML(m.section) + '" style="color:var(--accent);padding:2px 6px;">' + U.escapeHTML(m.label) + ' →</button></li>';
            }).join('') +
          '</ul>',
        footerHTML: '<button type="button" class="btn btn-primary" id="pub-req-ok">Got it</button>',
        onMount: function () {
          document.getElementById('pub-req-ok').addEventListener('click', U.closeModal);
          document.querySelectorAll('[data-jump-req]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              activeSection = btn.getAttribute('data-jump-req');
              U.closeModal();
              render(container);
            });
          });
        }
      });
      return;
    }

    U.openModal({
      title: 'Publish Public Profile (Prototype Simulation)',
      bodyHTML:
        '<div style="display:flex;flex-direction:column;gap:12px;">' +
          '<p style="margin:0;">You are about to mark <strong>' + U.escapeHTML(state.publicProfile.identity.displayName) + '</strong> as <strong>Published</strong> in this local browser prototype.</p>' +
          '<div class="pm-writing-hint">Note: No changes are pushed to a live marketplace server. All edits remain stored locally in your browser.</div>' +
        '</div>',
      footerHTML: '<button type="button" class="btn btn-secondary" id="pub-cancel">Continue Editing</button><button type="button" class="btn btn-primary" id="pub-confirm">Confirm Publish</button>',
      onMount: function () {
        document.getElementById('pub-cancel').addEventListener('click', U.closeModal);
        document.getElementById('pub-confirm').addEventListener('click', function () {
          S.publishPublicProfile({ skipRouteRerender: true });
          U.closeModal();
          announceStatus('Published locally');
          U.toast('Public profile published (simulated local state)', 'success');
          render(container);
        });
      }
    });
  }

  function wireEditorEvents(container) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();

    // Header actions
    var copyBtn = document.getElementById('pm-copy-slug');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        U.copyToClipboard('https://vidyaedge.in/educators/' + state.publicProfile.slug, 'Profile URL copied');
      });
    }

    var toggleCustomerBtn = document.getElementById('pm-toggle-customer');
    if (toggleCustomerBtn) {
      toggleCustomerBtn.addEventListener('click', function () {
        customerPreviewMode = !customerPreviewMode;
        if (customerPreviewMode) previewSourceMode = 'draft';
        render(container);
      });
    }

    var publishBtn = document.getElementById('pm-publish-btn');
    if (publishBtn) {
      publishBtn.addEventListener('click', function () { openPublishModal(container); });
    }

    // Preview device & source mode switchers
    container.querySelectorAll('[data-prev-dev]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        previewDevice = btn.getAttribute('data-prev-dev');
        render(container);
      });
    });

    container.querySelectorAll('[data-prev-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        previewSourceMode = btn.getAttribute('data-prev-src');
        render(container);
      });
    });

    // Customer Mode Back button
    var backBtn = document.getElementById('pm-back-to-editor');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        customerPreviewMode = false;
        render(container);
      });
    }

    if (customerPreviewMode) {
      renderCustomerPreview();
      return;
    }

    // Profile strength quick-jump suggestions
    container.querySelectorAll('[data-jump-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSection = btn.getAttribute('data-jump-sec');
        render(container);
      });
    });

    // Left section nav clicks
    container.querySelectorAll('[data-nav-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeSection = btn.getAttribute('data-nav-sec');
        kbGrabbedKey = null;
        render(container);
      });
    });

    // Left section nav: Mouse & Touch Pointer Drag-and-Drop + Keyboard Reordering
    var navEl = container.querySelector('.pm-section-nav');
    if (navEl) {
      var dragState = null;

      function clearDropIndicators() {
        navEl.querySelectorAll('.pm-section-row').forEach(function (r) {
          r.classList.remove('drop-before', 'drop-after', 'is-dragging');
        });
      }

      function computeDropTarget(clientX, clientY, dragKey) {
        var rows = Array.prototype.slice.call(navEl.querySelectorAll('.pm-section-row[data-draggable-sec="true"]'));
        if (!rows.length) return null;
        var isHorizontal = window.innerWidth <= 1024;
        var best = null;
        var bestDist = Infinity;

        rows.forEach(function (row) {
          var rect = row.getBoundingClientRect();
          var mid = isHorizontal ? (rect.left + rect.width / 2) : (rect.top + rect.height / 2);
          var pos = isHorizontal ? clientX : clientY;
          var dist = Math.abs(pos - mid);
          if (dist < bestDist) {
            bestDist = dist;
            best = {
              row: row,
              key: row.getAttribute('data-sec-key'),
              insertBefore: pos < mid
            };
          }
        });

        if (!best || best.key === dragKey) return null;
        return best;
      }

      navEl.querySelectorAll('.pm-drag-handle').forEach(function (handle) {
        handle.addEventListener('pointerdown', function (e) {
          if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
          e.preventDefault();
          e.stopPropagation();
          kbGrabbedKey = null;

          var row = handle.closest('.pm-section-row[data-draggable-sec="true"]');
          if (!row) return;
          var dragKey = row.getAttribute('data-sec-key');
          row.classList.add('is-dragging');

          dragState = {
            dragKey: dragKey,
            targetKey: null,
            insertBefore: true
          };

          var onMove = function (ev) {
            if (!dragState) return;
            clearDropIndicators();
            row.classList.add('is-dragging');
            var hit = computeDropTarget(ev.clientX, ev.clientY, dragState.dragKey);
            if (hit) {
              dragState.targetKey = hit.key;
              dragState.insertBefore = hit.insertBefore;
              hit.row.classList.add(hit.insertBefore ? 'drop-before' : 'drop-after');
            } else {
              dragState.targetKey = null;
            }
          };

          var onEnd = function () {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onEnd);
            document.removeEventListener('pointercancel', onEnd);
            clearDropIndicators();
            if (dragState && dragState.targetKey) {
              var moved = S.reorderPublicSection(
                dragState.dragKey,
                dragState.targetKey,
                dragState.insertBefore,
                { skipRouteRerender: true }
              );
              if (moved) {
                announceStatus('Section order updated in draft');
                render(container);
              }
            }
            dragState = null;
          };

          document.addEventListener('pointermove', onMove);
          document.addEventListener('pointerup', onEnd);
          document.addEventListener('pointercancel', onEnd);
        });

        handle.addEventListener('keydown', function (e) {
          var key = handle.getAttribute('data-handle-key');
          if (!key) return;
          var secDef = SECTION_DEFS.find(function (d) { return d.publicKey === key; });
          var secLabel = secDef ? secDef.label : key;

          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            if (kbGrabbedKey === key) {
              kbGrabbedKey = null;
              announceStatus('Dropped ' + secLabel);
            } else {
              kbGrabbedKey = key;
              announceStatus('Grabbed ' + secLabel + '. Use Up and Down arrow keys to move, Space or Enter to drop.');
            }
            render(container);
            var h = container.querySelector('.pm-drag-handle[data-handle-key="' + key + '"]');
            if (h) h.focus();
            return;
          }

          if (kbGrabbedKey === key && e.key === 'Escape') {
            e.preventDefault();
            kbGrabbedKey = null;
            announceStatus('Cancelled reordering ' + secLabel);
            render(container);
            var hEsc = container.querySelector('.pm-drag-handle[data-handle-key="' + key + '"]');
            if (hEsc) hEsc.focus();
            return;
          }

          if (kbGrabbedKey === key && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault();
            var dir = (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 1;
            if (S.movePublicSectionOrder(key, dir, { skipRouteRerender: true }, { movableOnly: true })) {
              var newPos = S.getOrderedMovableSectionKeys().indexOf(key) + 1;
              announceStatus('Moved ' + secLabel + ' to position ' + newPos);
              render(container);
              var hNext = container.querySelector('.pm-drag-handle[data-handle-key="' + key + '"]');
              if (hNext) hNext.focus();
            }
          }
        });
      });
    }

    // Section header visibility & reorder
    var secVis = document.getElementById('pm-sec-vis-toggle');
    if (secVis) {
      secVis.addEventListener('change', function () {
        S.togglePublicSectionVisibility(secVis.getAttribute('data-sec-vis'), { skipRouteRerender: true });
        announceStatus('Section visibility updated');
        render(container);
      });
    }

    container.querySelectorAll('[data-sec-move]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = Number(btn.getAttribute('data-sec-move'));
        var key = btn.getAttribute('data-sec-key');
        if (S.movePublicSectionOrder(key, dir, { skipRouteRerender: true }, { movableOnly: true })) {
          announceStatus('Section order updated in draft');
          render(container);
        }
      });
    });

    // Section-specific bindings
    if (activeSection === 'identity') {
      var patchIdentityLive = function (patch, commitNow) {
        if (commitNow) {
          S.updatePublicIdentity(patch, { skipRouteRerender: true });
          announceStatus('Saved locally');
          var statusBadge = document.getElementById('pm-publish-badge');
          if (statusBadge) { statusBadge.className = 'badge badge-yellow'; statusBadge.textContent = 'Draft Changes'; }
        } else {
          Object.assign(state.publicProfile.identity, patch);
          announceStatus('Editing...');
        }
      };

      var bindText = function (elId, field, transform) {
        var el = document.getElementById(elId);
        if (!el) return;
        el.addEventListener('input', function () {
          var val = transform ? transform(el.value) : el.value;
          var p = {}; p[field] = val;
          patchIdentityLive(p, false);
        });
        el.addEventListener('change', function () {
          var val = transform ? transform(el.value) : el.value;
          var p = {}; p[field] = val;
          patchIdentityLive(p, true);
        });
      };

      bindText('id-display-name', 'displayName', function (v) { return v; });
      bindText('id-category', 'primaryCategory', function (v) { return v; });
      bindText('id-headline', 'headline', function (v) { return v; });
      bindText('id-short-intro', 'shortIntro', function (v) { return v; });
      bindText('id-location', 'location', function (v) { return v; });
      bindText('id-mode', 'serviceMode', function (v) { return v; });
      bindText('id-about', 'about', function (v) { return v; });
      bindText('id-languages', 'languages', function (v) { return v.split(',').map(function (x) { return x.trim(); }).filter(Boolean); });
      bindText('id-years', 'experienceYears', function (v) { return Number(v) || 0; });

      container.querySelectorAll('[data-headline-ex]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var text = HEADLINE_EXAMPLES[Number(btn.getAttribute('data-headline-ex'))] || '';
          var inp = document.getElementById('id-headline');
          if (inp) inp.value = text;
          patchIdentityLive({ headline: text }, true);
        });
      });

      var avFile = document.getElementById('pm-avatar-file');
      if (avFile) {
        avFile.addEventListener('change', function (e) {
          U.readImageFileAsDataUrl(e.target.files[0], 700, function (url) {
            S.updatePublicAppearance({ avatarDataUrl: url }, { skipRouteRerender: true });
            announceStatus('Saved locally');
            render(container);
          });
        });
      }
      var avReset = document.getElementById('pm-avatar-reset');
      if (avReset) {
        avReset.addEventListener('click', function () {
          S.updatePublicAppearance({ avatarDataUrl: '' }, { skipRouteRerender: true });
          announceStatus('Saved locally');
          render(container);
        });
      }
      var covFile = document.getElementById('pm-cover-file');
      if (covFile) {
        covFile.addEventListener('change', function (e) {
          U.readImageFileAsDataUrl(e.target.files[0], 900, function (url) {
            S.updatePublicAppearance({ coverDataUrl: url }, { skipRouteRerender: true });
            announceStatus('Saved locally');
            render(container);
          });
        });
      }
      var covReset = document.getElementById('pm-cover-reset');
      if (covReset) {
        covReset.addEventListener('click', function () {
          S.updatePublicAppearance({ coverDataUrl: '' }, { skipRouteRerender: true });
          announceStatus('Saved locally');
          render(container);
        });
      }
    } else if (activeSection === 'availability') {
      var bindAv = function (elId, field, isCheck) {
        var el = document.getElementById(elId);
        if (!el) return;
        el.addEventListener(isCheck ? 'change' : 'input', function () {
          var val = isCheck ? el.checked : el.value;
          var p = {}; p[field] = val;
          if (isCheck) {
            S.updatePublicAvailabilityPrefs(p, { skipRouteRerender: true });
            announceStatus('Saved locally');
          } else {
            Object.assign(state.publicProfile.availabilityPrefs, p);
          }
        });
        if (!isCheck) {
          el.addEventListener('change', function () {
            var p = {}; p[field] = el.value;
            S.updatePublicAvailabilityPrefs(p, { skipRouteRerender: true });
            announceStatus('Saved locally');
          });
        }
      };
      bindAv('av-accepting', 'acceptingClients', true);
      bindAv('av-status', 'statusLabel', false);
      bindAv('av-response', 'responseTime', false);
      bindAv('av-mode', 'preferredMode', false);
      bindAv('av-areas', 'serviceAreas', false);
      bindAv('av-lead', 'leadTime', false);
      bindAv('av-hours', 'workingHours', false);
    } else if (activeSection === 'skills') {
      var skForm = document.getElementById('pm-skill-add-form');
      if (skForm) {
        skForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var nameVal = document.getElementById('sk-name').value.trim();
          if (!nameVal) return;
          S.savePublicItem('skills', {
            name: nameVal,
            category: document.getElementById('sk-cat').value.trim(),
            primary: document.getElementById('sk-primary').checked
          }, { skipRouteRerender: true });
          announceStatus('Skill added');
          render(container);
        });
      }
      container.querySelectorAll('[data-sk-primary]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.togglePublicItemFlag('skills', btn.getAttribute('data-sk-primary'), 'primary', { skipRouteRerender: true });
          announceStatus('Skill updated');
          render(container);
        });
      });
      container.querySelectorAll('[data-sk-move]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.movePublicItem('skills', btn.getAttribute('data-sk-id'), Number(btn.getAttribute('data-sk-move')), { skipRouteRerender: true });
          announceStatus('Skill reordered');
          render(container);
        });
      });
      container.querySelectorAll('[data-sk-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.deletePublicItem('skills', btn.getAttribute('data-sk-del'), { skipRouteRerender: true });
          announceStatus('Skill removed');
          render(container);
        });
      });
    } else if (activeSection === 'appearance') {
      container.querySelectorAll('[data-accent-pick]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.updatePublicAppearance({ accentPreset: btn.getAttribute('data-accent-pick') }, { skipRouteRerender: true });
          announceStatus('Theme updated');
          render(container);
        });
      });
      container.querySelectorAll('[data-cover-pick]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.updatePublicAppearance({ coverPreset: btn.getAttribute('data-cover-pick'), coverDataUrl: '' }, { skipRouteRerender: true });
          announceStatus('Cover updated');
          render(container);
        });
      });
      container.querySelectorAll('[data-ord-vis]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          S.togglePublicSectionVisibility(chk.getAttribute('data-ord-vis'), { skipRouteRerender: true });
          announceStatus('Section visibility updated');
          render(container);
        });
      });
      container.querySelectorAll('[data-ord-move]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.movePublicSectionOrder(btn.getAttribute('data-ord-key'), Number(btn.getAttribute('data-ord-move')), { skipRouteRerender: true });
          announceStatus('Section order updated');
          render(container);
        });
      });
    } else {
      var listKeyMap = {
        services: 'services',
        experience: 'experience',
        education: 'education',
        credentials: 'credentials',
        portfolio: 'portfolio',
        testimonials: 'externalTestimonials',
        social: 'socialLinks',
        faqs: 'faqs'
      };
      var listKey = listKeyMap[activeSection];
      var addButtons = [
        document.getElementById('pm-add-item-btn'),
        document.getElementById('pm-empty-add-btn')
      ].filter(Boolean);
      addButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          openSectionItemModal(activeSection, null, function (msg) {
            announceStatus(msg);
            U.toast(msg, 'success');
            render(container);
          });
        });
      });
      container.querySelectorAll('[data-item-refresh]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-item-refresh');
          var rawItem = (state.publicProfile.socialLinks || []).find(function (x) { return x.id === id; });
          if (!rawItem) return;
          var SL = App.SocialLinks;
          var det = SL.detectLink(rawItem.url);
          if (!det.ok || (det.linkType !== 'github_profile' && det.linkType !== 'github_repo')) return;
          btn.disabled = true;
          announceStatus('Refreshing GitHub metadata...');
          SL.fetchGitHubData(det).then(function (ghRes) {
            S.savePublicItem('socialLinks', Object.assign({}, rawItem, {
              githubData: ghRes
            }), { skipRouteRerender: true });
            if (ghRes && ghRes.status === 'ok') {
              U.toast('GitHub card refreshed', 'success');
              announceStatus('GitHub metadata refreshed');
            } else if (ghRes && ghRes.status === 'not_found') {
              U.toast('Not found or private on GitHub', 'warning');
              announceStatus('Not found or private');
            } else {
              U.toast((ghRes && ghRes.error) || 'Could not refresh GitHub data', 'warning');
              announceStatus('GitHub refresh failed — basic card kept');
            }
            render(container);
          });
        });
      });
      container.querySelectorAll('[data-item-edit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openSectionItemModal(activeSection, btn.getAttribute('data-item-edit'), function (msg) {
            announceStatus(msg);
            U.toast(msg, 'success');
            render(container);
          });
        });
      });
      container.querySelectorAll('[data-item-feature]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.togglePublicItemFlag(listKey, btn.getAttribute('data-item-feature'), 'featured', { skipRouteRerender: true });
          announceStatus('Featured status updated');
          render(container);
        });
      });
      container.querySelectorAll('[data-item-move]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          S.movePublicItem(listKey, btn.getAttribute('data-item-id'), Number(btn.getAttribute('data-item-move')), { skipRouteRerender: true });
          announceStatus('Order updated');
          render(container);
        });
      });
      container.querySelectorAll('[data-item-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-item-del');
          var item = (state.publicProfile[listKey] || []).find(function (x) { return x.id === id; });
          var title = item ? (item.title || item.name || item.role || item.degree || item.authorName || item.label || item.platform || item.question || 'this item') : 'this item';
          confirmDelete('Entry', title, function () {
            S.deletePublicItem(listKey, id, { skipRouteRerender: true });
            announceStatus('Entry removed');
            U.toast('Entry removed', 'info');
            render(container);
          });
        });
      });
    }
  }

  function render(container) {
    var U = App.Utils;
    var state = App.Store.getState();
    var pp = state.publicProfile;
    var strength = computeProfileStrength(state);
    var activeDef = getSectionDef(activeSection);
    var isPublished = pp.publishStatus === 'published';

    var headerCardHTML =
      '<div class="pm-header-card">' +
        '<div class="pm-header-top-row">' +
          '<div>' +
            '<div class="pm-header-title-row">' +
              '<h2 class="pm-header-title">Your Public Profile</h2>' +
              '<span id="pm-publish-badge" class="badge ' + (isPublished ? 'badge-lime' : 'badge-yellow') + '">' +
                (isPublished ? U.icon('check-circle') + ' Published (Simulated)' : U.icon('clock') + ' Draft Changes') +
              '</span>' +
            '</div>' +
            '<p class="pm-header-desc">Build and customize the marketplace profile learners and clients see.</p>' +
          '</div>' +
          '<div class="pm-header-actions">' +
            '<span class="pm-save-indicator" id="pm-save-status">' + U.escapeHTML(saveStateLabel) + '</span>' +
            '<span class="sr-only" id="pm-aria-live" aria-live="polite"></span>' +
            '<button type="button" class="btn btn-cyan btn-sm" id="pm-toggle-customer">' +
              U.icon(customerPreviewMode ? 'edit' : 'eye') + ' ' + (customerPreviewMode ? 'Back to Editor' : 'View as Customer') +
            '</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="pm-publish-btn">Publish Profile</button>' +
          '</div>' +
        '</div>' +
        '<div class="pm-header-bottom-row">' +
          '<div class="pm-slug-row">' +
            '<span class="pm-slug-chip">' + U.icon('globe') + ' vidyaedge.in/educators/' + U.escapeHTML(pp.slug) + '</span>' +
            '<button type="button" class="btn btn-secondary btn-xs" id="pm-copy-slug">' + U.icon('copy') + ' Copy Link</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (customerPreviewMode) {
      container.innerHTML =
        '<div class="pm-shell">' +
          headerCardHTML +
          '<div class="pm-customer-mode-banner">' +
            '<div>' +
              '<div class="fw-700">' + (previewSourceMode === 'published' ? 'Published Public Profile' : 'Customer-Facing Draft Preview') + '</div>' +
              '<div class="text-muted" style="font-size:13px;">' +
                (previewSourceMode === 'published'
                  ? 'Showing the last published order and content. Draft edits appear here only after Publish Profile.'
                  : 'Showing your live draft order. Hidden sections and empty optional modules are excluded.') +
              '</div>' +
            '</div>' +
            '<div class="flex-row flex-wrap">' +
              '<div class="segmented" role="group" aria-label="Preview version">' +
                '<button type="button" class="segmented-btn ' + (previewSourceMode === 'draft' ? 'active' : '') + '" data-prev-src="draft">Draft Preview</button>' +
                '<button type="button" class="segmented-btn ' + (previewSourceMode === 'published' ? 'active' : '') + '" data-prev-src="published">Published Live</button>' +
              '</div>' +
              '<div class="segmented" role="group" aria-label="Preview viewport">' +
                '<button type="button" class="segmented-btn ' + (previewDevice === 'desktop' ? 'active' : '') + '" data-prev-dev="desktop">' + U.icon('monitor') + ' Desktop</button>' +
                '<button type="button" class="segmented-btn ' + (previewDevice === 'mobile' ? 'active' : '') + '" data-prev-dev="mobile">' + U.icon('smartphone') + ' Mobile</button>' +
              '</div>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="pm-back-to-editor">' + U.icon('chevron-left') + ' Back to Editor</button>' +
            '</div>' +
          '</div>' +
          '<div class="pm-customer-mode-stage">' +
            '<div class="pm-preview-viewport ' + (previewDevice === 'mobile' ? 'mobile-frame' : 'desktop-frame') + '" id="pm-preview-render-root"></div>' +
          '</div>' +
        '</div>';
      U.hydrateIcons(container);
      wireEditorEvents(container);
      return;
    }

    var strengthCardHTML =
      '<div class="pm-strength-card">' +
        '<div>' +
          '<div class="pm-strength-top">' +
            '<span class="fw-700 text-sm">Profile Strength: <span class="tabular-nums">' + strength.pct + '%</span></span>' +
            '<span class="text-muted" style="font-size:12px;">' + strength.completed + ' / ' + strength.total + ' highlights</span>' +
          '</div>' +
          '<div class="progress-track mt-2"><div class="progress-fill lime" style="width:' + strength.pct + '%"></div></div>' +
        '</div>' +
        (strength.suggestions.length
          ? '<div class="pm-strength-suggestions">' +
              '<span class="text-muted" style="font-size:12px;">Next:</span>' +
              strength.suggestions.map(function (sg) {
                return '<button type="button" class="pm-suggestion-chip" data-jump-sec="' + U.escapeHTML(sg.jump) + '">+ ' + U.escapeHTML(sg.action) + '</button>';
              }).join('') +
            '</div>'
          : '<span class="badge badge-lime" style="width:fit-content;">' + U.icon('check-circle') + ' Complete Showcase</span>') +
      '</div>';

    var movableDefs = App.Store.getOrderedMovableSectionKeys().map(function (pk) {
      return SECTION_DEFS.find(function (d) { return d.publicKey === pk; });
    }).filter(Boolean);
    var orderedSidebarDefs = [getSectionDef('identity')].concat(movableDefs, [getSectionDef('appearance')]);

    var navHTML =
      '<nav class="pm-section-nav" aria-label="Profile sections">' +
        '<div class="pm-nav-heading">Profile Sections</div>' +
        orderedSidebarDefs.map(function (sec) {
          var isAct = activeSection === sec.key;
          var isDraggable = Boolean(sec.publicKey);
          var isVis = sec.publicKey ? (pp.sectionMeta[sec.publicKey] && pp.sectionMeta[sec.publicKey].visible) : true;
          var count = getSectionCountBadge(sec.key, state);
          var done = isSectionComplete(sec.key, state);
          var dotCls = !isVis ? 'hidden-sec' : (done ? 'done' : '');
          var isKb = isDraggable && kbGrabbedKey === sec.publicKey;
          return (
            '<div class="pm-section-row ' + (isAct ? 'active' : '') + (isDraggable ? '' : ' is-fixed') + (isKb ? ' is-kb-grabbed' : '') + '"' +
              (isDraggable ? ' data-draggable-sec="true" data-sec-key="' + U.escapeHTML(sec.publicKey) + '"' : ' data-fixed-sec="' + (sec.key === 'identity' ? 'top' : 'bottom') + '"') + '>' +
              (isDraggable
                ? '<span class="pm-drag-handle" role="button" tabindex="0" data-handle-key="' + U.escapeHTML(sec.publicKey) + '" aria-label="Reorder ' + U.escapeHTML(sec.label) + '" aria-pressed="' + (isKb ? 'true' : 'false') + '" title="Drag or press Space to reorder">' + U.icon('grip-vertical') + '</span>'
                : '') +
              '<button type="button" class="pm-section-btn" data-nav-sec="' + sec.key + '" aria-current="' + (isAct ? 'page' : 'false') + '">' +
                '<span class="pm-section-btn-left">' +
                  U.icon(sec.icon) +
                  '<span class="pm-section-btn-label">' + U.escapeHTML(sec.label) + '</span>' +
                '</span>' +
                '<span class="pm-section-btn-meta">' +
                  (count !== null ? '<span>' + count + '</span>' : '') +
                  '<span class="pm-status-dot ' + dotCls + '" title="' + (!isVis ? 'Hidden publicly' : (done ? 'Ready' : 'Optional')) + '"></span>' +
                '</span>' +
              '</button>' +
            '</div>'
          );
        }).join('') +
      '</nav>';

    var editorHTML =
      '<div class="pm-editor-pane">' +
        '<section class="pm-editor-card">' +
          renderSectionHeaderHTML(activeDef, state) +
          renderActiveEditorBody(state) +
        '</section>' +
      '</div>';

    container.innerHTML =
      '<div class="pm-shell">' +
        '<div class="pm-top-band">' +
          headerCardHTML +
          strengthCardHTML +
        '</div>' +
        '<div class="pm-workspace-grid">' +
          navHTML +
          editorHTML +
        '</div>' +
      '</div>';

    U.hydrateIcons(container);
    wireEditorEvents(container);
  }

  App.Views = App.Views || {};
  App.Views['profile-management'] = { render: render };
})(window.App = window.App || {});
