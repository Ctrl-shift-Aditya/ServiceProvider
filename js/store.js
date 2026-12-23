(function (App) {
  'use strict';

  var STORAGE_KEY = 'vidyaedge_portal_v3';
  var LEGACY_KEYS = ['servepro_partner_state_v1', 'vidyaedge_portal_v2'];
  var listeners = [];
  var state = loadState();

  function clonePublicProfileData(pp) {
    var copy = JSON.parse(JSON.stringify(pp));
    delete copy.publishedSnapshot;
    return copy;
  }

  function normalizeSectionMeta(savedMeta, seedMeta) {
    var merged = {};
    var existingKeys = [];
    if (savedMeta && typeof savedMeta === 'object') {
      Object.keys(savedMeta).forEach(function (k) {
        if (seedMeta[k]) {
          merged[k] = {
            visible: savedMeta[k].visible !== undefined ? Boolean(savedMeta[k].visible) : seedMeta[k].visible,
            order: typeof savedMeta[k].order === 'number' ? savedMeta[k].order : seedMeta[k].order
          };
          existingKeys.push(k);
        }
      });
    }
    existingKeys.sort(function (a, b) {
      return (merged[a].order || 0) - (merged[b].order || 0);
    });
    var orderedSeedKeys = Object.keys(seedMeta).sort(function (a, b) {
      return (seedMeta[a].order || 0) - (seedMeta[b].order || 0);
    });
    orderedSeedKeys.forEach(function (k) {
      if (!merged[k]) {
        merged[k] = { visible: seedMeta[k].visible, order: existingKeys.length };
        existingKeys.push(k);
      }
    });
    existingKeys.forEach(function (k, idx) {
      merged[k].order = idx;
    });
    return merged;
  }

  function ensurePublicProfileState(parsed) {
    var seed = App.MockData.createPublicProfileSeed();
    if (!parsed.publicProfile || typeof parsed.publicProfile !== 'object') {
      parsed.publicProfile = seed;
      parsed.publicProfile.publishedSnapshot = clonePublicProfileData(seed);
      return parsed;
    }
    var pp = parsed.publicProfile;
    pp.appearance = Object.assign({}, seed.appearance, pp.appearance || {});
    pp.identity = Object.assign({}, seed.identity, pp.identity || {});
    pp.availabilityPrefs = Object.assign({}, seed.availabilityPrefs, pp.availabilityPrefs || {});
    pp.sectionMeta = normalizeSectionMeta(pp.sectionMeta, seed.sectionMeta);
    ['services', 'experience', 'education', 'credentials', 'portfolio', 'externalTestimonials', 'socialLinks', 'skills', 'faqs'].forEach(function (k) {
      if (!Array.isArray(pp[k])) pp[k] = seed[k];
    });
    if (!pp.slug) pp.slug = seed.slug;
    if (!pp.publishStatus) pp.publishStatus = 'published';
    if (!pp.publishedSnapshot || typeof pp.publishedSnapshot !== 'object') {
      pp.publishedSnapshot = clonePublicProfileData(pp.publishStatus === 'published' ? pp : seed);
    } else {
      pp.publishedSnapshot.sectionMeta = normalizeSectionMeta(pp.publishedSnapshot.sectionMeta, seed.sectionMeta);
    }
    return parsed;
  }

  function loadState() {
    try {
      LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === 3 && Array.isArray(parsed.sessions)) {
          return ensurePublicProfileState(parsed);
        }
      }
    } catch (e) {
      // Fallback to fresh EdTech seed
    }
    var fresh = ensurePublicProfileState(App.MockData.createSeedState());
    saveState(fresh);
    return fresh;
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function commit(meta) {
    saveState(state);
    listeners.forEach(function (fn) {
      try { fn(state, meta || {}); } catch (e) { /* continue notifying */ }
    });
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (l) { return l !== fn; });
    };
  }

  function getState() {
    return state;
  }

  function resetDemoData() {
    state = ensurePublicProfileState(App.MockData.createSeedState());
    commit();
  }

  // Derived Selectors
  function getCounts() {
    var pendingSessions = state.sessions.filter(function (s) { return s.status === 'pending'; }).length;
    var unreadMessages = state.conversations.reduce(function (sum, c) { return sum + (c.unreadCount || 0); }, 0);
    var unreadNotifications = state.notifications.filter(function (n) { return !n.read; }).length;
    return {
      pendingSessions: pendingSessions,
      unreadMessages: unreadMessages,
      unreadNotifications: unreadNotifications
    };
  }

  function getFinancialSummary() {
    var settledTuition = state.transactions
      .filter(function (t) { return t.status === 'settled'; })
      .reduce(function (s, t) { return s + Number(t.net || 0); }, 0);

    var withdrawn = state.payouts
      .filter(function (p) { return p.status === 'settled' || p.status === 'processing'; })
      .reduce(function (s, p) { return s + Number(p.amount || 0); }, 0);

    var availableForPayout = Math.max(0, settledTuition - withdrawn);

    var refundWindow = state.sessions
      .filter(function (s) { return s.status === 'upcoming' || s.status === 'link_sent' || s.status === 'live'; })
      .reduce(function (sum, s) { return sum + Number(s.netPayout || 0); }, 0);

    var monthPrefix = App.MockData.offsetDateISO(0).slice(0, 7);
    var thisMonthTuition = state.transactions
      .filter(function (t) { return (t.date || '').slice(0, 7) === monthPrefix; })
      .reduce(function (sum, t) { return sum + Number(t.net || 0); }, 0);

    var totalCommission = state.transactions
      .reduce(function (sum, t) { return sum + Number(t.commission || 0); }, 0);

    return {
      availableForPayout: availableForPayout,
      refundWindow: refundWindow,
      thisMonthTuition: thisMonthTuition,
      totalCommission: totalCommission
    };
  }

  function getRatingSummary() {
    var total = state.reviews.length;
    var dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    var sum = 0;
    state.reviews.forEach(function (r) {
      var star = Math.max(1, Math.min(5, Math.round(r.rating)));
      dist[star] += 1;
      sum += star;
    });
    var avg = total ? (sum / total).toFixed(1) : '0.0';
    return { avg: avg, total: total, dist: dist };
  }

  function getTodaySummary() {
    var today = App.MockData.offsetDateISO(0);
    var todayClasses = state.sessions.filter(function (s) { return s.date === today && s.status !== 'cancelled'; });
    var activeStudents = state.courses
      .filter(function (c) { return c.active; })
      .reduce(function (sum, c) { return sum + Number(c.seatsFilled || 0); }, 0);
    var liveTodayCount = todayClasses.filter(function (s) {
      return s.status === 'upcoming' || s.status === 'link_sent' || s.status === 'live';
    }).length;
    var pendingCount = state.sessions.filter(function (s) { return s.status === 'pending'; }).length;
    var fin = getFinancialSummary();

    return {
      today: today,
      todayClasses: todayClasses.sort(function (a, b) { return a.startTime.localeCompare(b.startTime); }),
      monthlyTuition: fin.thisMonthTuition,
      activeStudents: activeStudents,
      liveTodayCount: liveTodayCount,
      pendingCount: pendingCount
    };
  }

  // Shell Mutations
  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    commit();
  }

  function setTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    commit();
  }

  function toggleOnline() {
    state.isOnline = !state.isOnline;
    commit();
  }

  function toggleSidebarCollapsed() {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    commit();
  }

  function markNotificationRead(id) {
    state.notifications.forEach(function (n) {
      if (n.id === id) n.read = true;
    });
    commit();
  }

  function markAllNotificationsRead() {
    state.notifications.forEach(function (n) { n.read = true; });
    commit();
  }

  // Session & Enrolment Mutations
  function getSession(sessionId) {
    return state.sessions.find(function (s) { return s.id === sessionId; }) || null;
  }

  function updateSessionStatus(sessionId, nextStatus) {
    var ses = getSession(sessionId);
    if (!ses) return false;
    var prevStatus = ses.status;
    ses.status = nextStatus;

    if (nextStatus === 'completed' && prevStatus !== 'completed') {
      ses.recordingUploaded = true;
      ses.lessonPlan.forEach(function (l) { l.done = true; });
      var existsTxn = state.transactions.some(function (t) { return t.sessionId === ses.id; });
      if (!existsTxn) {
        state.transactions.unshift({
          id: 'TXN-' + Math.floor(8130 + Math.random() * 800),
          sessionId: ses.id,
          date: App.MockData.offsetDateISO(0),
          studentName: ses.studentName,
          courseTitle: ses.courseTitle,
          gross: ses.totalAmount,
          commission: ses.commissionAmount,
          net: ses.netPayout,
          status: 'settled'
        });
      }
      state.notifications.unshift({
        id: App.Utils.uid('not'),
        title: 'Session Completed #' + ses.id,
        body: 'Recording & notes uploaded. Net tuition ' + App.Utils.formatINR(ses.netPayout) + ' settled.',
        route: '#tuition',
        read: false,
        timestamp: new Date().toISOString()
      });
    } else if (nextStatus === 'upcoming' && prevStatus === 'pending') {
      state.notifications.unshift({
        id: App.Utils.uid('not'),
        title: 'Enrolment Approved #' + ses.id,
        body: ses.studentName + ' confirmed for ' + App.Utils.formatShortDate(ses.date) + ' at ' + App.Utils.formatTime12(ses.startTime),
        route: '#sessions?id=' + ses.id,
        read: false,
        timestamp: new Date().toISOString()
      });
    }
    commit();
    return true;
  }

  function assignSessionFaculty(sessionId, facultyId) {
    var ses = getSession(sessionId);
    if (!ses) return;
    ses.facultyId = facultyId;
    commit();
  }

  function rescheduleSession(sessionId, date, startTime) {
    var ses = getSession(sessionId);
    if (!ses) return;
    ses.date = date;
    ses.startTime = startTime;
    commit();
  }

  function toggleSessionLessonStep(sessionId, idx) {
    var ses = getSession(sessionId);
    if (!ses || !ses.lessonPlan[idx]) return;
    ses.lessonPlan[idx].done = !ses.lessonPlan[idx].done;
    commit();
  }

  function toggleSessionAttendance(sessionId, idx) {
    var ses = getSession(sessionId);
    if (!ses || !ses.attendanceRoster[idx]) return;
    ses.attendanceRoster[idx].present = !ses.attendanceRoster[idx].present;
    commit();
  }

  function updateSessionNotes(sessionId, notes) {
    var ses = getSession(sessionId);
    if (!ses) return;
    ses.notes = notes;
    commit();
  }

  function addManualSession(payload) {
    var crs = state.courses.find(function (c) { return c.id === payload.courseId; });
    var base = crs ? crs.price : Number(payload.baseFee || 1499);
    var gstAmount = Math.round(base * state.config.gstRate);
    var totalAmount = base + gstAmount;
    var commissionAmount = payload.isManual ? 0 : Math.round(totalAmount * state.config.commissionRate);
    var netPayout = totalAmount - commissionAmount;
    var maxNum = state.sessions.reduce(function (m, s) {
      var n = parseInt(String(s.id).replace(/\D/g, ''), 10) || 2000;
      return Math.max(m, n);
    }, 2050);

    var newId = 'VE-' + (maxNum + 1);
    var created = {
      id: newId,
      studentName: payload.studentName,
      studentPhone: payload.studentPhone || '+91 98230 00000',
      studentEmail: payload.studentEmail || 'learner@example.in',
      courseId: crs ? crs.id : 'manual',
      courseTitle: crs ? crs.title : (payload.courseTitle || 'Special Doubt Clinic'),
      batchCode: payload.batchCode || 'EXTRA-01',
      category: crs ? crs.category : '1-on-1 Tutoring',
      mode: payload.mode || 'Live 1-on-1',
      learningGoal: payload.learningGoal || 'Scheduled by educator for targeted concept revision.',
      meetingLink: 'https://meet.vidyaedge.in/room/' + newId.toLowerCase(),
      addons: [],
      date: payload.date,
      startTime: payload.startTime,
      durationMins: crs ? crs.durationMins : state.defaultSessionMins,
      facultyId: payload.facultyId || (state.faculty[0] ? state.faculty[0].id : ''),
      status: 'upcoming',
      baseFee: base,
      gstAmount: gstAmount,
      totalAmount: totalAmount,
      commissionAmount: commissionAmount,
      netPayout: netPayout,
      recordingUploaded: false,
      attendanceRoster: [{ name: payload.studentName, present: false }],
      lessonPlan: crs
        ? crs.syllabus.slice(0, 3).map(function (label) { return { label: label, done: false }; })
        : [{ label: 'Live concept walkthrough & doubt clearing', done: false }],
      notes: payload.notes || '',
      isManual: true,
      createdAt: new Date().toISOString()
    };

    state.sessions.unshift(created);
    commit();
    return created;
  }

  // Timetable & Availability Mutations
  function addCalendarBlock(block) {
    var item = {
      id: App.Utils.uid('blk'),
      title: block.title || 'Prep / Grading Block',
      date: block.date,
      startTime: block.startTime,
      endTime: block.endTime
    };
    state.calendarBlocks.push(item);
    commit();
    return item;
  }

  function removeCalendarBlock(id) {
    state.calendarBlocks = state.calendarBlocks.filter(function (b) { return b.id !== id; });
    commit();
  }

  function updateDayAvailability(dayKey, patch) {
    if (!state.availability[dayKey]) return;
    Object.assign(state.availability[dayKey], patch);
    commit();
  }

  function setDefaultSessionMins(mins) {
    state.defaultSessionMins = Number(mins) || 60;
    commit();
  }

  // Courses & Programmes Mutations
  function saveCourse(courseData) {
    if (courseData.id) {
      var existing = state.courses.find(function (c) { return c.id === courseData.id; });
      if (existing) {
        Object.assign(existing, courseData);
        commit();
        return existing;
      }
    }
    var grads = ['grad-1', 'grad-2', 'grad-3', 'grad-4', 'grad-5'];
    var created = Object.assign({
      id: App.Utils.uid('crs'),
      active: true,
      enrolmentsCount: 0,
      seatsFilled: 0,
      seatCapacity: 25,
      gradient: grads[state.courses.length % grads.length],
      syllabus: [],
      addons: []
    }, courseData);
    state.courses.unshift(created);
    commit();
    return created;
  }

  function toggleCourseActive(id) {
    var crs = state.courses.find(function (c) { return c.id === id; });
    if (!crs) return;
    crs.active = !crs.active;
    commit();
  }

  function deleteCourse(id) {
    state.courses = state.courses.filter(function (c) { return c.id !== id; });
    commit();
  }

  // Tuition & Payouts Mutations
  function requestPayout(accountId, amount) {
    var fin = getFinancialSummary();
    var num = Math.round(Number(amount || 0));
    if (num <= 0 || num > fin.availableForPayout) return null;
    var acc = state.payoutAccounts.find(function (a) { return a.id === accountId; }) || state.payoutAccounts[0];
    var rec = {
      id: 'PAY-' + Math.floor(6610 + Math.random() * 500),
      date: App.MockData.offsetDateISO(0),
      accountLabel: acc ? acc.label : 'Primary Bank Account',
      amount: num,
      status: 'processing',
      utr: 'PENDING-' + Math.floor(100000 + Math.random() * 899999)
    };
    state.payouts.unshift(rec);
    state.notifications.unshift({
      id: App.Utils.uid('not'),
      title: 'Tuition Payout Initiated — ' + App.Utils.formatINR(num),
      body: 'Transfer to ' + rec.accountLabel + ' is now processing.',
      route: '#tuition',
      read: false,
      timestamp: new Date().toISOString()
    });
    commit();
    return rec;
  }

  // Inbox Mutations
  function markConversationRead(convId) {
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    if (!conv || conv.unreadCount === 0) return;
    conv.unreadCount = 0;
    conv.messages.forEach(function (m) { m.read = true; });
    commit();
  }

  function sendChatMessage(convId, text) {
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    if (!conv || !text.trim()) return;
    conv.messages.push({
      id: App.Utils.uid('m'),
      sender: 'educator',
      text: text.trim(),
      timestamp: new Date().toISOString(),
      read: true
    });
    commit();
  }

  function receiveSimulatedReply(convId, text) {
    var conv = state.conversations.find(function (c) { return c.id === convId; });
    if (!conv) return;
    conv.messages.push({
      id: App.Utils.uid('m'),
      sender: 'student',
      text: text,
      timestamp: new Date().toISOString(),
      read: true
    });
    commit();
  }

  // Reviews Mutations
  function replyToReview(reviewId, replyText) {
    var rev = state.reviews.find(function (r) { return r.id === reviewId; });
    if (!rev) return;
    rev.reply = String(replyText || '').trim();
    commit();
  }

  // Faculty Mutations
  function addFacultyMember(member) {
    var created = {
      id: App.Utils.uid('fac'),
      name: member.name,
      role: member.role || 'Subject Mentor',
      specialisation: member.specialisation || 'STEM & Test Prep',
      phone: member.phone || '+91 98230 00000',
      status: 'available',
      rating: 4.8
    };
    state.faculty.push(created);
    commit();
    return created;
  }

  function updateFacultyStatus(facultyId, status) {
    var member = state.faculty.find(function (m) { return m.id === facultyId; });
    if (!member) return;
    member.status = status;
    commit();
  }

  // Settings & Credentials Mutations
  function updateProfile(patch) {
    Object.assign(state.profile, patch);
    if (patch.ownerName) {
      state.profile.initials = App.Utils.getInitials(patch.ownerName);
    }
    commit();
  }

  function simulateKycUpload(kycId, docRef) {
    var item = state.kyc.find(function (k) { return k.id === kycId; });
    if (!item) return;
    item.status = 'under_review';
    item.docRef = docRef || ('DEMO-' + Math.floor(10000 + Math.random() * 89999));
    item.updatedAt = App.MockData.offsetDateISO(0);
    state.profile.profileCompletion = Math.min(100, (state.profile.profileCompletion || 94) + 6);
    commit();
  }

  function setDefaultPayoutAccount(accId) {
    state.payoutAccounts.forEach(function (a) { a.isDefault = a.id === accId; });
    commit();
  }

  function addPayoutAccount(acc) {
    var item = {
      id: App.Utils.uid('acc'),
      type: acc.type,
      label: acc.label,
      detail: acc.detail || (acc.type === 'upi' ? 'Verified UPI VPA' : 'Verified Bank Account'),
      isDefault: false
    };
    state.payoutAccounts.push(item);
    commit();
    return item;
  }

  function updatePreferences(patch) {
    Object.assign(state.preferences, patch);
    commit();
  }

  // Public Profile Management Mutations
  function markPublicProfileDraft() {
    state.publicProfile.publishStatus = 'draft';
    state.publicProfile.lastSavedAt = new Date().toISOString();
  }

  function updatePublicIdentity(patch, meta) {
    Object.assign(state.publicProfile.identity, patch);
    if (patch.displayName) {
      state.profile.businessName = patch.displayName;
    }
    if (patch.about !== undefined) {
      state.profile.bio = patch.about;
    }
    if (Array.isArray(patch.languages)) {
      state.profile.languages = patch.languages;
    }
    if (patch.experienceYears !== undefined) {
      state.profile.experienceYears = Number(patch.experienceYears) || 0;
    }
    if (patch.location !== undefined) {
      state.profile.location = patch.location;
    }
    markPublicProfileDraft();
    commit(meta);
  }

  function updatePublicAppearance(patch, meta) {
    Object.assign(state.publicProfile.appearance, patch);
    markPublicProfileDraft();
    commit(meta);
  }

  function updatePublicAvailabilityPrefs(patch, meta) {
    Object.assign(state.publicProfile.availabilityPrefs, patch);
    if (typeof patch.acceptingClients === 'boolean') {
      state.isOnline = patch.acceptingClients;
    }
    markPublicProfileDraft();
    commit(meta);
  }

  function togglePublicSectionVisibility(sectionKey, meta) {
    var sec = state.publicProfile.sectionMeta[sectionKey];
    if (!sec) return;
    sec.visible = !sec.visible;
    markPublicProfileDraft();
    commit(meta);
  }

  function getOrderedPublicSectionKeys(optionalSectionMeta) {
    var meta = optionalSectionMeta || state.publicProfile.sectionMeta;
    return Object.keys(meta).sort(function (a, b) {
      return (meta[a].order || 0) - (meta[b].order || 0);
    });
  }

  function getOrderedMovableSectionKeys(optionalSectionMeta) {
    return getOrderedPublicSectionKeys(optionalSectionMeta).filter(function (k) {
      return k !== 'about';
    });
  }

  function reorderPublicSection(dragKey, targetKey, insertBefore, meta) {
    var sectionMeta = state.publicProfile.sectionMeta;
    if (!sectionMeta[dragKey] || !sectionMeta[targetKey] || dragKey === targetKey) return false;
    var keys = getOrderedPublicSectionKeys();
    var movable = getOrderedMovableSectionKeys();
    var isFirstMovableTarget = insertBefore && movable[0] === targetKey;

    keys = keys.filter(function (k) { return k !== dragKey; });
    if (isFirstMovableTarget) {
      keys.unshift(dragKey);
    } else {
      var targetIdx = keys.indexOf(targetKey);
      if (targetIdx === -1) return false;
      var insertIdx = insertBefore ? targetIdx : targetIdx + 1;
      keys.splice(insertIdx, 0, dragKey);
    }

    keys.forEach(function (k, i) {
      sectionMeta[k].order = i;
    });
    markPublicProfileDraft();
    commit(meta);
    return true;
  }

  function movePublicSectionOrder(sectionKey, direction, meta, opts) {
    if (opts && opts.movableOnly) {
      var movable = getOrderedMovableSectionKeys();
      var mIdx = movable.indexOf(sectionKey);
      var mTarget = mIdx + direction;
      if (mIdx === -1 || mTarget < 0 || mTarget >= movable.length) return false;
      var targetKey = movable[mTarget];
      return reorderPublicSection(sectionKey, targetKey, direction < 0, meta);
    }
    var keys = getOrderedPublicSectionKeys();
    var idx = keys.indexOf(sectionKey);
    var targetIdx = idx + direction;
    if (idx === -1 || targetIdx < 0 || targetIdx >= keys.length) return false;
    var tmp = keys[idx];
    keys[idx] = keys[targetIdx];
    keys[targetIdx] = tmp;
    keys.forEach(function (k, i) {
      state.publicProfile.sectionMeta[k].order = i;
    });
    markPublicProfileDraft();
    commit(meta);
    return true;
  }

  function savePublicItem(listKey, itemData, meta) {
    var list = state.publicProfile[listKey];
    if (!Array.isArray(list)) return null;
    if (itemData.id) {
      var existing = list.find(function (it) { return it.id === itemData.id; });
      if (existing) {
        Object.assign(existing, itemData);
        markPublicProfileDraft();
        commit(meta);
        return existing;
      }
    }
    var created = Object.assign({ id: App.Utils.uid(listKey.slice(0, 4)) }, itemData);
    list.push(created);
    markPublicProfileDraft();
    commit(meta);
    return created;
  }

  function deletePublicItem(listKey, itemId, meta) {
    var list = state.publicProfile[listKey];
    if (!Array.isArray(list)) return;
    state.publicProfile[listKey] = list.filter(function (it) { return it.id !== itemId; });
    markPublicProfileDraft();
    commit(meta);
  }

  function movePublicItem(listKey, itemId, direction, meta) {
    var list = state.publicProfile[listKey];
    if (!Array.isArray(list)) return false;
    var idx = list.findIndex(function (it) { return it.id === itemId; });
    var targetIdx = idx + direction;
    if (idx === -1 || targetIdx < 0 || targetIdx >= list.length) return false;
    var tmp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = tmp;
    markPublicProfileDraft();
    commit(meta);
    return true;
  }

  function togglePublicItemFlag(listKey, itemId, flagName, meta) {
    var list = state.publicProfile[listKey];
    if (!Array.isArray(list)) return;
    var item = list.find(function (it) { return it.id === itemId; });
    if (!item) return;
    item[flagName] = !item[flagName];
    markPublicProfileDraft();
    commit(meta);
  }

  function publishPublicProfile(meta) {
    state.publicProfile.publishStatus = 'published';
    state.publicProfile.lastPublishedAt = new Date().toISOString();
    state.publicProfile.lastSavedAt = state.publicProfile.lastPublishedAt;
    state.publicProfile.publishedSnapshot = clonePublicProfileData(state.publicProfile);
    commit(meta);
  }

  function getPublishedPublicProfile() {
    return state.publicProfile.publishedSnapshot || state.publicProfile;
  }

  App.Store = {
    getState: getState,
    subscribe: subscribe,
    resetDemoData: resetDemoData,
    getCounts: getCounts,
    getFinancialSummary: getFinancialSummary,
    getRatingSummary: getRatingSummary,
    getTodaySummary: getTodaySummary,
    toggleTheme: toggleTheme,
    setTheme: setTheme,
    toggleOnline: toggleOnline,
    toggleSidebarCollapsed: toggleSidebarCollapsed,
    markNotificationRead: markNotificationRead,
    markAllNotificationsRead: markAllNotificationsRead,
    getSession: getSession,
    updateSessionStatus: updateSessionStatus,
    assignSessionFaculty: assignSessionFaculty,
    rescheduleSession: rescheduleSession,
    toggleSessionLessonStep: toggleSessionLessonStep,
    toggleSessionAttendance: toggleSessionAttendance,
    updateSessionNotes: updateSessionNotes,
    addManualSession: addManualSession,
    addCalendarBlock: addCalendarBlock,
    removeCalendarBlock: removeCalendarBlock,
    updateDayAvailability: updateDayAvailability,
    setDefaultSessionMins: setDefaultSessionMins,
    saveCourse: saveCourse,
    toggleCourseActive: toggleCourseActive,
    deleteCourse: deleteCourse,
    requestPayout: requestPayout,
    markConversationRead: markConversationRead,
    sendChatMessage: sendChatMessage,
    receiveSimulatedReply: receiveSimulatedReply,
    replyToReview: replyToReview,
    addFacultyMember: addFacultyMember,
    updateFacultyStatus: updateFacultyStatus,
    updateProfile: updateProfile,
    simulateKycUpload: simulateKycUpload,
    setDefaultPayoutAccount: setDefaultPayoutAccount,
    addPayoutAccount: addPayoutAccount,
    updatePreferences: updatePreferences,
    updatePublicIdentity: updatePublicIdentity,
    updatePublicAppearance: updatePublicAppearance,
    updatePublicAvailabilityPrefs: updatePublicAvailabilityPrefs,
    togglePublicSectionVisibility: togglePublicSectionVisibility,
    getOrderedPublicSectionKeys: getOrderedPublicSectionKeys,
    getOrderedMovableSectionKeys: getOrderedMovableSectionKeys,
    reorderPublicSection: reorderPublicSection,
    movePublicSectionOrder: movePublicSectionOrder,
    savePublicItem: savePublicItem,
    deletePublicItem: deletePublicItem,
    movePublicItem: movePublicItem,
    togglePublicItemFlag: togglePublicItemFlag,
    publishPublicProfile: publishPublicProfile,
    getPublishedPublicProfile: getPublishedPublicProfile
  };
})(window.App = window.App || {});
