(function (App) {
  'use strict';

  var activeConvId = null;
  var threadQuery = '';

  var SIMULATED_REPLIES = [
    'Thank you Dr. Ananya! Just downloaded the slides and practice worksheet.',
    'Got it, Ma\'am! Looking forward to the live class—joining 5 minutes early.',
    'Thanks for the quick update! That clarifies the assignment deadline.',
    'Appreciate the feedback! Will revise the mock test solutions tonight.'
  ];

  function render(container, params) {
    var U = App.Utils;
    var S = App.Store;
    var state = S.getState();

    if (params && params.chat) {
      activeConvId = params.chat;
    }
    if (!activeConvId && state.conversations.length) {
      activeConvId = state.conversations[0].id;
    }

    var activeConv = state.conversations.find(function (c) { return c.id === activeConvId; }) || state.conversations[0];
    if (activeConv && activeConv.unreadCount > 0) {
      setTimeout(function () { S.markConversationRead(activeConv.id); }, 0);
    }

    var filteredThreads = state.conversations.filter(function (c) {
      if (!threadQuery.trim()) return true;
      var q = threadQuery.trim().toLowerCase();
      return c.senderName.toLowerCase().indexOf(q) !== -1 || c.batchTag.toLowerCase().indexOf(q) !== -1;
    });

    var linkedSes = activeConv ? S.getSession(activeConv.sessionId) : null;
    var quickChips = [
      'Class recording & slides are now uploaded',
      'Reminder: Assignment due tomorrow at 8 PM',
      'Joining link is live—see you in 5 mins!',
      'Great improvement on your mock test!'
    ];

    container.innerHTML =
      '<div class="chat-layout">' +
        '<aside class="chat-sidebar">' +
          '<div style="padding:12px;border-bottom:1px solid var(--border-default);">' +
            '<input type="search" id="chat-search-input" class="input" placeholder="Search student, parent, or batch..." value="' + U.escapeHTML(threadQuery) + '" />' +
          '</div>' +
          '<div class="chat-list">' +
            (filteredThreads.length
              ? filteredThreads.map(function (c) {
                  var lastMsg = c.messages[c.messages.length - 1];
                  var isSel = activeConv && c.id === activeConv.id;
                  return (
                    '<button type="button" class="chat-thread-item ' + (isSel ? 'active' : '') + '" data-conv-id="' + U.escapeHTML(c.id) + '">' +
                      '<span class="avatar avatar-md">' + U.escapeHTML(c.initials) + '</span>' +
                      '<div style="flex:1;min-width:0;">' +
                        '<div class="flex-between">' +
                          '<span class="fw-600">' + U.escapeHTML(c.senderName) + '</span>' +
                          '<span class="text-muted" style="font-size:13px;">' + (lastMsg ? U.relativeTime(lastMsg.timestamp) : '') + '</span>' +
                        '</div>' +
                        '<div class="flex-between mt-2">' +
                          '<span class="badge badge-accent" style="font-size:13px;">' + U.escapeHTML(c.batchTag) + '</span>' +
                          (c.unreadCount > 0 ? '<span class="nav-badge">' + c.unreadCount + '</span>' : '') +
                        '</div>' +
                        '<div class="text-muted mt-2" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
                          U.escapeHTML(lastMsg ? lastMsg.text : '') +
                        '</div>' +
                      '</div>' +
                    '</button>'
                  );
                }).join('')
              : U.renderEmptyState({ icon: 'message-square', title: 'No conversations', subtitle: 'No student or parent threads match your search.' })) +
          '</div>' +
        '</aside>' +

        '<section class="chat-main">' +
          (activeConv
            ? '<div class="chat-header">' +
                '<div class="flex-row">' +
                  '<span class="avatar avatar-sm">' + U.escapeHTML(activeConv.initials) + '</span>' +
                  '<div>' +
                    '<div class="fw-700">' + U.escapeHTML(activeConv.senderName) + '</div>' +
                    '<div class="flex-row text-muted">' +
                      '<span class="badge badge-neutral" style="font-size:13px;">' + U.escapeHTML(activeConv.batchTag) + '</span>' +
                      (linkedSes ? U.statusBadgeHTML(linkedSes.status) : '') +
                    '</div>' +
                  '</div>' +
                '</div>' +
                (linkedSes ? '<button type="button" class="btn btn-cyan btn-sm" id="chat-view-ses-btn">View Session Details</button>' : '') +
              '</div>' +
              '<div class="chat-messages" id="chat-scroll-box">' +
                '<div class="chat-date-divider">Course &amp; Mentorship Thread</div>' +
                activeConv.messages.map(function (m) {
                  var isMe = m.sender === 'educator';
                  var timeStr = new Date(m.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                  return (
                    '<div class="chat-bubble-wrap ' + (isMe ? 'me' : 'them') + '">' +
                      '<div class="chat-bubble">' + U.escapeHTML(m.text) + '</div>' +
                      '<div class="chat-meta">' + timeStr + (isMe ? ' • Read' : '') + '</div>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
              '<div class="quick-replies">' +
                quickChips.map(function (chip) {
                  return '<button type="button" class="quick-reply-chip" data-quick-reply="' + U.escapeHTML(chip) + '">' + U.escapeHTML(chip) + '</button>';
                }).join('') +
              '</div>' +
              '<form class="chat-composer" id="chat-send-form">' +
                '<button type="button" class="icon-btn" id="chat-attach-btn" title="Attach lecture slides or worksheet">' + U.icon('paperclip') + '</button>' +
                '<input type="text" class="input" id="chat-msg-input" placeholder="Message ' + U.escapeHTML(activeConv.senderName) + '..." autocomplete="off" />' +
                '<button type="submit" class="btn btn-primary btn-sm">' + U.icon('send') + ' Send</button>' +
              '</form>'
            : U.renderEmptyState({ icon: 'message-square', title: 'Select a conversation', subtitle: 'Choose a student or parent thread from the left panel.' })) +
        '</section>' +
      '</div>';

    var scrollBox = document.getElementById('chat-scroll-box');
    if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

    document.getElementById('chat-search-input').addEventListener('input', function (e) {
      threadQuery = e.target.value;
      render(container);
      var inp = document.getElementById('chat-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    container.querySelectorAll('[data-conv-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeConvId = btn.getAttribute('data-conv-id');
        S.markConversationRead(activeConvId);
        render(container);
      });
    });

    var viewSesBtn = document.getElementById('chat-view-ses-btn');
    if (viewSesBtn && linkedSes) {
      viewSesBtn.addEventListener('click', function () {
        App.Views.sessions.openSessionDrawer(linkedSes.id);
      });
    }

    function sendText(txt) {
      if (!activeConv || !txt.trim()) return;
      var targetId = activeConv.id;
      S.sendChatMessage(targetId, txt);
      setTimeout(function () {
        var reply = SIMULATED_REPLIES[Math.floor(Math.random() * SIMULATED_REPLIES.length)];
        S.receiveSimulatedReply(targetId, reply);
      }, 1500);
    }

    container.querySelectorAll('[data-quick-reply]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        sendText(chip.getAttribute('data-quick-reply'));
      });
    });

    var attachBtn = document.getElementById('chat-attach-btn');
    if (attachBtn) {
      attachBtn.addEventListener('click', function () {
        sendText('[Study Material] Lecture_Notes_&_Practice_Sheet.pdf');
        U.toast('Study material sent to learner', 'info');
      });
    }

    var form = document.getElementById('chat-send-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = document.getElementById('chat-msg-input');
        if (!inp.value.trim()) return;
        sendText(inp.value);
      });
    }
  }

  App.Views = App.Views || {};
  App.Views.inbox = { render: render };
  App.Views.messages = App.Views.inbox;
})(window.App = window.App || {});
