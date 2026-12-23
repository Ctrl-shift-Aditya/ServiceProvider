(function (App) {
  'use strict';

  function formatMonthYear(ym) {
    if (!ym) return '';
    var parts = String(ym).split('-');
    if (parts.length !== 2) return ym;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    if (isNaN(d.getTime())) return ym;
    return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  }

  function formatServicePrice(srv) {
    var U = App.Utils;
    if (srv.pricingModel === 'quote') return 'Custom Quote';
    var num = Number(srv.price || 0);
    if (!num) return 'Contact for Pricing';
    if (srv.pricingModel === 'starting_at') return 'From ' + U.formatINR(num);
    return U.formatINR(num);
  }

  function formatDeliveryLabel(mode) {
    if (mode === 'online') return 'Online';
    if (mode === 'onsite') return 'Onsite';
    return 'Online & Onsite';
  }

  function formatServiceModeLabel(mode) {
    if (mode === 'online') return 'Online Remote';
    if (mode === 'onsite') return 'Onsite / In-Person';
    return 'Hybrid (Online & Onsite)';
  }

  function credentialBadgeHTML(status) {
    var U = App.Utils;
    var map = {
      verified:             { label: 'Verified Credential', cls: 'badge-lime', icon: 'check-circle' },
      verification_pending: { label: 'Verification Pending', cls: 'badge-yellow', icon: 'clock' },
      submitted:            { label: 'Submitted (Unverified)', cls: 'badge-cyan', icon: 'paperclip' },
      not_verified:         { label: 'Not Verified', cls: 'badge-neutral', icon: 'shield' }
    };
    var meta = map[status] || map.not_verified;
    return '<span class="badge ' + meta.cls + '">' + U.icon(meta.icon) + ' ' + U.escapeHTML(meta.label) + '</span>';
  }

  function renderSectionBlock(key, state, pp) {
    var U = App.Utils;
    var id = pp.identity;

    if (key === 'services') {
      if (!pp.services || !pp.services.length) return '';
      var ordered = pp.services.slice().sort(function (a, b) {
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
      return (
        '<section class="pub-section" id="pub-sec-services">' +
          '<div class="pub-section-head">' +
            '<h3 class="pub-section-title">Services Offered</h3>' +
            '<span class="pub-section-note">' + ordered.length + ' offering' + (ordered.length === 1 ? '' : 's') + '</span>' +
          '</div>' +
          '<div class="pub-cards-grid">' +
            ordered.map(function (srv) {
              return (
                '<article class="pub-service-card ' + (srv.featured ? 'is-featured' : '') + '">' +
                  '<div>' +
                    (srv.imageDataUrl ? '<img class="pub-service-img mb-2" src="' + U.escapeHTML(srv.imageDataUrl) + '" alt="' + U.escapeHTML(srv.title) + '" style="margin-bottom:10px;" />' : '') +
                    '<div class="flex-between flex-wrap" style="gap:6px;">' +
                      '<span class="badge badge-neutral">' + U.escapeHTML(srv.category || 'Service') + '</span>' +
                      (srv.featured ? '<span class="badge badge-orange">' + U.icon('star') + ' Featured</span>' : '') +
                    '</div>' +
                    '<h4 class="fw-700 mt-2" style="font-size:15px;">' + U.escapeHTML(srv.title) + '</h4>' +
                    '<p class="text-muted mt-2" style="font-size:13px;">' + U.escapeHTML(srv.shortDesc) + '</p>' +
                    (srv.inclusions && srv.inclusions.length
                      ? '<ul class="pub-inclusions mt-2">' +
                          srv.inclusions.slice(0, 3).map(function (inc) { return '<li>' + U.escapeHTML(inc) + '</li>'; }).join('') +
                        '</ul>'
                      : '') +
                  '</div>' +
                  '<div style="padding-top:10px;border-top:1px solid var(--border-default);">' +
                    '<div class="flex-between flex-wrap" style="gap:6px;">' +
                      '<span class="pub-price-tag">' + U.escapeHTML(formatServicePrice(srv)) + '</span>' +
                      '<span class="text-muted" style="font-size:12px;">' + U.escapeHTML(formatDeliveryLabel(srv.deliveryMode)) + (srv.durationLabel ? ' • ' + U.escapeHTML(srv.durationLabel) : '') + '</span>' +
                    '</div>' +
                    (srv.tags && srv.tags.length
                      ? '<div class="pub-skills-wrap mt-2">' + srv.tags.slice(0, 4).map(function (t) { return '<span class="badge badge-neutral" style="font-size:12px;">' + U.escapeHTML(t) + '</span>'; }).join('') + '</div>'
                      : '') +
                  '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'about') {
      if (!id.about || !id.about.trim()) return '';
      var paras = id.about.trim().split(/\n+/).filter(Boolean);
      return (
        '<section class="pub-section" id="pub-sec-about">' +
          '<div class="pub-section-head"><h3 class="pub-section-title">About</h3></div>' +
          '<div style="display:flex;flex-direction:column;gap:10px;font-size:14px;color:var(--text-secondary);line-height:1.65;">' +
            paras.map(function (p) { return '<p style="margin:0;">' + U.escapeHTML(p) + '</p>'; }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'skills') {
      if (!pp.skills || !pp.skills.length) return '';
      var sortedSkills = pp.skills.slice().sort(function (a, b) {
        return (b.primary ? 1 : 0) - (a.primary ? 1 : 0);
      });
      return (
        '<section class="pub-section" id="pub-sec-skills">' +
          '<div class="pub-section-head">' +
            '<h3 class="pub-section-title">Skills &amp; Areas of Expertise</h3>' +
            '<span class="pub-section-note">Highlighted tags indicate core strengths</span>' +
          '</div>' +
          '<div class="pub-skills-wrap">' +
            sortedSkills.map(function (sk) {
              return '<span class="pub-skill-chip ' + (sk.primary ? 'is-primary' : '') + '">' +
                (sk.primary ? '★ ' : '') + U.escapeHTML(sk.name) +
                (sk.category ? ' <span class="text-muted" style="font-size:11px;">(' + U.escapeHTML(sk.category) + ')</span>' : '') +
              '</span>';
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'portfolio') {
      if (!pp.portfolio || !pp.portfolio.length) return '';
      var sortedPort = pp.portfolio.slice().sort(function (a, b) {
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
      return (
        '<section class="pub-section" id="pub-sec-portfolio">' +
          '<div class="pub-section-head">' +
            '<h3 class="pub-section-title">Portfolio &amp; Work Samples</h3>' +
            '<span class="pub-section-note">' + sortedPort.length + ' showcase' + (sortedPort.length === 1 ? '' : 's') + '</span>' +
          '</div>' +
          '<div class="pub-cards-grid">' +
            sortedPort.map(function (item) {
              return (
                '<article class="pub-portfolio-card">' +
                  '<div class="pub-portfolio-thumb">' +
                    (item.coverDataUrl
                      ? '<img src="' + U.escapeHTML(item.coverDataUrl) + '" alt="' + U.escapeHTML(item.title) + '" />'
                      : '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;">' + U.icon('layers') + '<span>' + U.escapeHTML(item.category || 'Project Sample') + '</span></div>') +
                  '</div>' +
                  '<div class="pub-portfolio-body">' +
                    '<div class="flex-between flex-wrap" style="gap:6px;">' +
                      '<span class="badge badge-neutral" style="font-size:12px;">' + U.escapeHTML(item.category || 'Work Sample') + '</span>' +
                      (item.featured ? '<span class="badge badge-orange" style="font-size:12px;">Featured</span>' : '') +
                    '</div>' +
                    '<h4 class="fw-700" style="font-size:15px;">' + U.escapeHTML(item.title) + '</h4>' +
                    '<p class="text-muted" style="font-size:13px;margin:0;">' + U.escapeHTML(item.shortDesc) + '</p>' +
                    (item.outcome ? '<div class="text-sm" style="color:var(--lime);font-weight:600;font-size:12px;">Outcome: ' + U.escapeHTML(item.outcome) + '</div>' : '') +
                    (item.tools && item.tools.length
                      ? '<div class="pub-skills-wrap">' + item.tools.slice(0, 4).map(function (t) { return '<span class="badge badge-neutral" style="font-size:11px;">' + U.escapeHTML(t) + '</span>'; }).join('') + '</div>'
                      : '') +
                    '<div class="mt-2">' +
                      '<button type="button" class="btn btn-secondary btn-xs" data-pub-view-port="' + U.escapeHTML(item.id) + '">Inspect Sample</button>' +
                    '</div>' +
                  '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'experience') {
      if (!pp.experience || !pp.experience.length) return '';
      return (
        '<section class="pub-section" id="pub-sec-experience">' +
          '<div class="pub-section-head"><h3 class="pub-section-title">Professional Experience</h3></div>' +
          '<div class="pub-timeline">' +
            pp.experience.map(function (exp) {
              var span = formatMonthYear(exp.startDate) + ' — ' + (exp.current ? 'Present' : (formatMonthYear(exp.endDate) || '—'));
              return (
                '<article class="pub-timeline-entry">' +
                  '<div class="flex-between flex-wrap" style="gap:6px;">' +
                    '<div class="fw-700" style="font-size:15px;">' + U.escapeHTML(exp.role) + '</div>' +
                    '<span class="text-muted" style="font-size:12px;">' + U.escapeHTML(span) + '</span>' +
                  '</div>' +
                  '<div class="fw-600 text-sm" style="color:var(--text-secondary);">' + U.escapeHTML(exp.organization) + '</div>' +
                  (exp.responsibilities ? '<p class="text-muted mt-2" style="font-size:13px;margin-bottom:0;">' + U.escapeHTML(exp.responsibilities) + '</p>' : '') +
                  (exp.accomplishments ? '<div class="mt-2" style="font-size:13px;color:var(--text-primary);"><strong>Key impact:</strong> ' + U.escapeHTML(exp.accomplishments) + '</div>' : '') +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'education') {
      if (!pp.education || !pp.education.length) return '';
      return (
        '<section class="pub-section" id="pub-sec-education">' +
          '<div class="pub-section-head"><h3 class="pub-section-title">Education</h3></div>' +
          '<div class="pub-cards-grid">' +
            pp.education.map(function (ed) {
              var yrs = (ed.startYear || '') + (ed.startYear && (ed.endYear || ed.graduationYear) ? ' – ' : '') + (ed.endYear || ed.graduationYear || '');
              return (
                '<article class="pub-review-card">' +
                  '<div class="flex-between flex-wrap" style="gap:6px;">' +
                    '<div class="fw-700" style="font-size:14px;">' + U.escapeHTML(ed.degree + (ed.field ? ' in ' + ed.field : '')) + '</div>' +
                    (yrs ? '<span class="text-muted" style="font-size:12px;">' + U.escapeHTML(yrs) + '</span>' : '') +
                  '</div>' +
                  '<div class="text-sm fw-600 mt-2" style="color:var(--text-secondary);">' + U.escapeHTML(ed.institution) + '</div>' +
                  (ed.description ? '<p class="text-muted mt-2" style="font-size:13px;margin-bottom:0;">' + U.escapeHTML(ed.description) + '</p>' : '') +
                  (ed.url && U.isValidHttpUrl(ed.url)
                    ? '<div class="mt-2"><a href="' + U.escapeHTML(ed.url) + '" target="_blank" rel="noopener noreferrer" class="text-sm" style="color:var(--cyan);">View Institution ' + U.icon('external-link') + '</a></div>'
                    : '') +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'credentials') {
      if (!pp.credentials || !pp.credentials.length) return '';
      return (
        '<section class="pub-section" id="pub-sec-credentials">' +
          '<div class="pub-section-head">' +
            '<h3 class="pub-section-title">Certifications &amp; Credentials</h3>' +
            '<span class="pub-section-note">Verification status is controlled by VidyaEdge</span>' +
          '</div>' +
          '<div class="pub-cards-grid">' +
            pp.credentials.map(function (cr) {
              return (
                '<article class="pub-review-card">' +
                  '<div class="flex-between flex-wrap" style="gap:6px;">' +
                    credentialBadgeHTML(cr.verificationStatus) +
                    (cr.issueDate ? '<span class="text-muted" style="font-size:12px;">Issued ' + U.escapeHTML(formatMonthYear(cr.issueDate)) + '</span>' : '') +
                  '</div>' +
                  '<div class="fw-700 mt-2" style="font-size:14px;">' + U.escapeHTML(cr.name) + '</div>' +
                  '<div class="text-muted" style="font-size:13px;">' + U.escapeHTML(cr.issuer) + '</div>' +
                  (cr.credentialId ? '<div class="text-muted mt-2" style="font-size:12px;">Credential ID: <span class="mono">' + U.escapeHTML(cr.credentialId) + '</span></div>' : '') +
                  (cr.verificationUrl && U.isValidHttpUrl(cr.verificationUrl)
                    ? '<div class="mt-2"><a href="' + U.escapeHTML(cr.verificationUrl) + '" target="_blank" rel="noopener noreferrer" class="text-sm" style="color:var(--cyan);">Verify Externally ' + U.icon('external-link') + '</a></div>'
                    : '') +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'testimonials') {
      var mktReviews = state.reviews || [];
      var extTests = pp.externalTestimonials || [];
      if (!mktReviews.length && !extTests.length) return '';
      var ratingSummary = App.Store.getRatingSummary();
      return (
        '<section class="pub-section" id="pub-sec-testimonials">' +
          '<div class="pub-section-head">' +
            '<h3 class="pub-section-title">Reviews &amp; Testimonials</h3>' +
            (mktReviews.length ? '<span class="pub-section-note">' + U.escapeHTML(ratingSummary.avg) + ' ★ across ' + ratingSummary.total + ' verified marketplace bookings</span>' : '') +
          '</div>' +
          '<div class="pub-social-proof-split">' +
            (mktReviews.length
              ? '<div>' +
                  '<div class="pub-proof-group-title">' + U.icon('check-circle') + ' Verified Marketplace Reviews <span class="badge badge-lime" style="font-size:11px;">Platform Verified Bookings</span></div>' +
                  '<div style="display:flex;flex-direction:column;gap:10px;">' +
                    mktReviews.slice(0, 3).map(function (rev) {
                      return (
                        '<article class="pub-review-card">' +
                          '<div class="flex-between flex-wrap" style="gap:6px;">' +
                            '<div class="flex-row" style="gap:8px;">' +
                              '<span class="fw-700 text-sm">' + U.escapeHTML(rev.studentName) + '</span>' +
                              '<span class="badge badge-lime" style="font-size:11px;">Verified Booking</span>' +
                              (rev.outcomeBadge ? '<span class="outcome-badge" style="font-size:11px;padding:2px 8px;">' + U.escapeHTML(rev.outcomeBadge) + '</span>' : '') +
                            '</div>' +
                            '<div>' + U.renderStars(rev.rating) + '</div>' +
                          '</div>' +
                          '<div class="text-muted" style="font-size:12px;margin-top:3px;">' + U.escapeHTML(rev.courseTitle) + ' • ' + U.formatDate(rev.date) + '</div>' +
                          '<p class="mt-2" style="font-size:13px;margin-bottom:0;">' + U.escapeHTML(rev.comment) + '</p>' +
                          (rev.reply ? '<div class="mt-2" style="padding:8px 10px;border-left:2px solid var(--pub-accent);background:var(--bg-surface);font-size:12px;"><strong>Provider Reply:</strong> ' + U.escapeHTML(rev.reply) + '</div>' : '') +
                        '</article>'
                      );
                    }).join('') +
                  '</div>' +
                '</div>'
              : '') +
            (extTests.length
              ? '<div>' +
                  '<div class="pub-proof-group-title">External Testimonials <span class="badge badge-neutral" style="font-size:11px;">Provider-Submitted (Unverified)</span></div>' +
                  '<div style="display:flex;flex-direction:column;gap:10px;">' +
                    extTests.map(function (et) {
                      return (
                        '<article class="pub-review-card">' +
                          '<div class="flex-between flex-wrap" style="gap:8px;">' +
                            '<div class="flex-row">' +
                              (et.photoDataUrl
                                ? '<img src="' + U.escapeHTML(et.photoDataUrl) + '" alt="' + U.escapeHTML(et.authorName) + '" style="width:36px;height:36px;border-radius:6px;object-fit:cover;" />'
                                : '<span class="avatar avatar-sm">' + U.escapeHTML(U.getInitials(et.authorName)) + '</span>') +
                              '<div><div class="fw-700 text-sm">' + U.escapeHTML(et.authorName) + '</div>' +
                              (et.authorRole ? '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(et.authorRole) + '</div>' : '') +
                              '</div>' +
                            '</div>' +
                            '<span class="badge badge-neutral" style="font-size:11px;">Provider-Submitted</span>' +
                          '</div>' +
                          '<p class="mt-2" style="font-size:13px;margin-bottom:0;">"' + U.escapeHTML(et.text) + '"</p>' +
                          (et.sourceUrl && U.isValidHttpUrl(et.sourceUrl)
                            ? '<div class="mt-2"><a href="' + U.escapeHTML(et.sourceUrl) + '" target="_blank" rel="noopener noreferrer" class="text-sm" style="color:var(--cyan);">View Reference Source ' + U.icon('external-link') + '</a></div>'
                            : '') +
                        '</article>'
                      );
                    }).join('') +
                  '</div>' +
                '</div>'
              : '') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'availability') {
      var av = pp.availabilityPrefs;
      if (!av) return '';
      return (
        '<section class="pub-section" id="pub-sec-availability">' +
          '<div class="pub-section-head"><h3 class="pub-section-title">Availability &amp; Working Preferences</h3></div>' +
          '<div class="pub-cards-grid">' +
            '<div class="pub-review-card"><div class="text-muted" style="font-size:12px;">Intake Status</div><div class="fw-700 mt-2" style="font-size:14px;">' + U.escapeHTML(av.acceptingClients ? (av.statusLabel || 'Accepting Clients') : 'Currently Paused') + '</div></div>' +
            (av.responseTime ? '<div class="pub-review-card"><div class="text-muted" style="font-size:12px;">Typical Response Time</div><div class="fw-700 mt-2" style="font-size:14px;">' + U.escapeHTML(av.responseTime) + '</div></div>' : '') +
            (av.serviceAreas ? '<div class="pub-review-card"><div class="text-muted" style="font-size:12px;">Service Areas &amp; Mode</div><div class="fw-700 mt-2" style="font-size:14px;">' + U.escapeHTML(av.serviceAreas) + '</div></div>' : '') +
            (av.workingHours ? '<div class="pub-review-card"><div class="text-muted" style="font-size:12px;">Working Hours</div><div class="fw-700 mt-2" style="font-size:14px;">' + U.escapeHTML(av.workingHours) + '</div></div>' : '') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'faqs') {
      if (!pp.faqs || !pp.faqs.length) return '';
      return (
        '<section class="pub-section" id="pub-sec-faqs">' +
          '<div class="pub-section-head"><h3 class="pub-section-title">Frequently Asked Questions</h3></div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            pp.faqs.map(function (fq) {
              return (
                '<details class="pub-faq-item">' +
                  '<summary><span>' + U.escapeHTML(fq.question) + '</span>' + U.icon('chevron-down') + '</summary>' +
                  '<div class="pub-faq-answer">' + U.escapeHTML(fq.answer) + '</div>' +
                '</details>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    if (key === 'social') {
      var validLinks = (pp.socialLinks || []).filter(function (lnk) { return U.isValidHttpUrl(lnk.url); });
      if (!validLinks.length) return '';
      return (
        '<section class="pub-section" id="pub-sec-social">' +
          '<div class="pub-section-head"><h3 class="pub-section-title">Social Profiles &amp; External Links</h3></div>' +
          '<div class="pub-social-links">' +
            validLinks.map(function (lnk) {
              var displayLabel = lnk.label && lnk.label.trim() ? lnk.label : lnk.platform;
              return (
                '<a href="' + U.escapeHTML(lnk.url) + '" target="_blank" rel="noopener noreferrer" class="pub-social-link">' +
                  U.icon('globe') +
                  '<span>' + U.escapeHTML(displayLabel) + '</span>' +
                  '<span class="text-muted" style="font-size:11px;">(' + U.escapeHTML(lnk.platform) + ')</span>' +
                  U.icon('external-link') +
                '</a>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    return '';
  }

  function renderSimilarProvidersHTML() {
    var U = App.Utils;
    var peers = App.MockData.SIMILAR_PROVIDERS || [];
    if (!peers.length) return '';
    return (
      '<section class="pub-similar-wrap" aria-label="Similar service providers">' +
        '<div class="pub-section-head">' +
          '<h3 class="pub-section-title">Similar Service Providers</h3>' +
          '<span class="badge badge-neutral" style="font-size:11px;">Marketplace-Managed Discovery</span>' +
        '</div>' +
        '<div class="pub-cards-grid">' +
          peers.map(function (p) {
            return (
              '<article class="pub-review-card" style="background:var(--bg-surface);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">' +
                '<div>' +
                  '<div class="flex-row">' +
                    '<span class="avatar avatar-sm">' + U.escapeHTML(p.initials) + '</span>' +
                    '<div>' +
                      '<div class="fw-700 text-sm">' + U.escapeHTML(p.name) + '</div>' +
                      '<div class="text-muted" style="font-size:12px;">' + U.escapeHTML(p.specialty) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<p class="text-muted mt-2" style="font-size:12px;margin-bottom:0;">' + U.escapeHTML(p.summary) + '</p>' +
                '</div>' +
                '<div class="flex-between flex-wrap" style="padding-top:8px;border-top:1px solid var(--border-default);gap:6px;">' +
                  '<span style="font-size:12px;font-weight:600;">★ ' + p.rating + ' (' + p.reviewCount + ') • From ' + U.formatINR(p.startingPrice) + '</span>' +
                  '<button type="button" class="btn btn-secondary btn-xs" data-pub-peer="' + U.escapeHTML(p.id) + '">View Profile</button>' +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>' +
      '</section>'
    );
  }

  function render(container, state, options) {
    var U = App.Utils;
    var isPublishedView = options && options.mode === 'published';
    var pp = isPublishedView ? App.Store.getPublishedPublicProfile() : state.publicProfile;
    var id = pp.identity;
    var app = pp.appearance;
    var hasPlatformVerifiedKyc = (state.kyc || []).some(function (k) { return k.status === 'verified'; });
    var orderedKeys = App.Store.getOrderedPublicSectionKeys(pp.sectionMeta);
    var ratingSummary = App.Store.getRatingSummary();
    var initials = U.getInitials(id.displayName || state.profile.ownerName);

    var coverStyle = app.coverDataUrl
      ? ' style="background-image:url(\'' + U.escapeHTML(app.coverDataUrl).replace(/'/g, '%27') + '\');"'
      : '';
    var coverClass = 'pub-cover ' + (!app.coverDataUrl ? U.escapeHTML(app.coverPreset || 'cover-grid-amber') : '');

    var sectionsHTML = orderedKeys.map(function (k) {
      var meta = pp.sectionMeta[k];
      if (!meta || !meta.visible) return '';
      return renderSectionBlock(k, state, pp);
    }).join('');

    container.innerHTML =
      '<div class="pub-profile" data-pub-accent="' + U.escapeHTML(app.accentPreset || 'orange') + '">' +
        '<div class="' + coverClass + '"' + coverStyle + ' aria-hidden="true"></div>' +
        '<div class="pub-hero-body">' +
          '<div class="pub-hero-top">' +
            '<div class="pub-avatar-wrap">' +
              (app.avatarDataUrl
                ? '<img src="' + U.escapeHTML(app.avatarDataUrl) + '" alt="' + U.escapeHTML(id.displayName || 'Provider avatar') + '" />'
                : '<span aria-label="' + U.escapeHTML(id.displayName || 'Provider') + '">' + U.escapeHTML(initials) + '</span>') +
            '</div>' +
            '<div class="pub-cta-row">' +
              '<button type="button" class="pub-btn-primary" id="pub-inquire-btn">' + U.icon('message-square') + ' Request Consultation</button>' +
              (pp.sectionMeta.services && pp.sectionMeta.services.visible && pp.services.length
                ? '<button type="button" class="btn btn-secondary btn-sm" id="pub-jump-services">View Services</button>'
                : '') +
            '</div>' +
          '</div>' +
          '<div class="pub-identity-block">' +
            '<div class="pub-name-row">' +
              '<h2 class="pub-name">' + U.escapeHTML(id.displayName || 'Your Service Name') + '</h2>' +
              (hasPlatformVerifiedKyc ? '<span class="badge badge-lime">' + U.icon('check-circle') + ' Platform Verified</span>' : '') +
              (pp.availabilityPrefs && pp.availabilityPrefs.acceptingClients
                ? '<span class="badge badge-cyan">Accepting Clients</span>'
                : '<span class="badge badge-neutral">Bookings Paused</span>') +
            '</div>' +
            (id.headline ? '<div class="pub-headline">' + U.escapeHTML(id.headline) + '</div>' : '') +
            '<div class="pub-meta-row">' +
              (id.primaryCategory ? '<span class="pub-meta-item">' + U.icon('briefcase') + ' ' + U.escapeHTML(id.primaryCategory) + '</span>' : '') +
              (id.location ? '<span class="pub-meta-item">' + U.icon('map-pin') + ' ' + U.escapeHTML(id.location) + '</span>' : '') +
              '<span class="pub-meta-item">' + U.icon('globe') + ' ' + U.escapeHTML(formatServiceModeLabel(id.serviceMode)) + '</span>' +
              (id.experienceYears ? '<span class="pub-meta-item">' + U.icon('clock') + ' ' + U.escapeHTML(id.experienceYears) + '+ yrs experience</span>' : '') +
              (id.languages && id.languages.length ? '<span class="pub-meta-item">Languages: ' + U.escapeHTML(id.languages.join(', ')) + '</span>' : '') +
              (ratingSummary.total ? '<span class="pub-meta-item">★ ' + U.escapeHTML(ratingSummary.avg) + ' (' + ratingSummary.total + ' reviews)</span>' : '') +
            '</div>' +
            (id.shortIntro ? '<div class="pub-intro">' + U.escapeHTML(id.shortIntro) + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="pub-sections-wrap">' +
          (sectionsHTML || '<div class="text-muted" style="padding:16px 0;">Enable sections or add content in the editor to populate your public profile.</div>') +
        '</div>' +
        renderSimilarProvidersHTML() +
      '</div>';

    U.hydrateIcons(container);

    var inquireBtn = container.querySelector('#pub-inquire-btn');
    if (inquireBtn) {
      inquireBtn.addEventListener('click', function () {
        U.toast('Consumer Preview: Inquiry & trial booking modal would open here for learners.', 'info');
      });
    }

    var jumpBtn = container.querySelector('#pub-jump-services');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', function () {
        var target = container.querySelector('#pub-sec-services');
        if (target && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    container.querySelectorAll('[data-pub-view-port]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var portId = btn.getAttribute('data-pub-view-port');
        var item = pp.portfolio.find(function (p) { return p.id === portId; });
        if (!item) return;
        U.openModal({
          title: item.title,
          large: true,
          bodyHTML:
            '<div style="display:flex;flex-direction:column;gap:14px;">' +
              (item.coverDataUrl ? '<img src="' + U.escapeHTML(item.coverDataUrl) + '" alt="' + U.escapeHTML(item.title) + '" style="width:100%;max-height:260px;object-fit:cover;border-radius:8px;border:1px solid var(--border-default);" />' : '') +
              '<div class="flex-row flex-wrap">' +
                '<span class="badge badge-neutral">' + U.escapeHTML(item.category) + '</span>' +
                (item.role ? '<span class="badge badge-cyan">Role: ' + U.escapeHTML(item.role) + '</span>' : '') +
              '</div>' +
              '<p style="margin:0;">' + U.escapeHTML(item.shortDesc) + '</p>' +
              (item.outcome ? '<div style="padding:12px;border-radius:8px;background:var(--lime-soft);border:1px solid var(--lime-border);color:var(--lime);font-weight:600;">Measurable Outcome: ' + U.escapeHTML(item.outcome) + '</div>' : '') +
              (item.tools && item.tools.length ? '<div><div class="fw-600 text-sm mb-2">Tools &amp; Methods</div><div class="pub-skills-wrap">' + item.tools.map(function (t) { return '<span class="badge badge-neutral">' + U.escapeHTML(t) + '</span>'; }).join('') + '</div></div>' : '') +
              '<div class="flex-row flex-wrap">' +
                (item.projectUrl && U.isValidHttpUrl(item.projectUrl) ? '<a href="' + U.escapeHTML(item.projectUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open Project Link ' + U.icon('external-link') + '</a>' : '') +
                (item.videoUrl && U.isValidHttpUrl(item.videoUrl) ? '<a href="' + U.escapeHTML(item.videoUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-cyan btn-sm">Watch Demo Video ' + U.icon('play') + '</a>' : '') +
              '</div>' +
            '</div>',
          footerHTML: '<button type="button" class="btn btn-secondary" id="pub-port-close">Close</button>',
          onMount: function () {
            document.getElementById('pub-port-close').addEventListener('click', U.closeModal);
          }
        });
      });
    });

    container.querySelectorAll('[data-pub-peer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var peerId = btn.getAttribute('data-pub-peer');
        var peer = (App.MockData.SIMILAR_PROVIDERS || []).find(function (p) { return p.id === peerId; });
        if (!peer) return;
        U.openModal({
          title: peer.name + ' — Marketplace Peer Preview',
          bodyHTML:
            '<div style="display:flex;flex-direction:column;gap:12px;">' +
              '<div class="flex-row">' +
                '<span class="avatar avatar-md">' + U.escapeHTML(peer.initials) + '</span>' +
                '<div><div class="fw-700">' + U.escapeHTML(peer.name) + '</div><div class="text-muted">' + U.escapeHTML(peer.specialty) + '</div></div>' +
              '</div>' +
              '<div class="flex-row flex-wrap">' +
                '<span class="badge badge-lime">★ ' + peer.rating + ' (' + peer.reviewCount + ' reviews)</span>' +
                '<span class="badge badge-neutral">' + U.escapeHTML(peer.location) + '</span>' +
                '<span class="badge badge-cyan">From ' + U.formatINR(peer.startingPrice) + '</span>' +
              '</div>' +
              '<p style="margin:0;">' + U.escapeHTML(peer.summary) + '</p>' +
              '<div class="text-muted" style="font-size:13px;">Note: Similar Service Providers are recommended automatically by the VidyaEdge marketplace based on category and learner relevance.</div>' +
            '</div>',
          footerHTML: '<button type="button" class="btn btn-secondary" id="pub-peer-close">Close</button>',
          onMount: function () {
            document.getElementById('pub-peer-close').addEventListener('click', U.closeModal);
          }
        });
      });
    });
  }

  App.PublicProfileRenderer = {
    render: render,
    credentialBadgeHTML: credentialBadgeHTML,
    formatServicePrice: formatServicePrice
  };
})(window.App = window.App || {});
