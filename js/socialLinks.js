(function (App) {
  'use strict';

  var MAX_VIDEOS = 12;
  var MAX_GITHUB_REPOS = 6;

  var YOUTUBE_HOSTS = {
    'youtube.com': true,
    'www.youtube.com': true,
    'm.youtube.com': true,
    'music.youtube.com': true,
    'youtu.be': true,
    'www.youtu.be': true
  };

  var GITHUB_HOSTS = {
    'github.com': true,
    'www.github.com': true
  };

  var LINKEDIN_HOSTS = {
    'linkedin.com': true,
    'www.linkedin.com': true
  };

  var GITHUB_RESERVED_PATHS = {
    features: true, pricing: true, enterprise: true, explore: true,
    topics: true, trending: true, collections: true, events: true,
    sponsors: true, login: true, signup: true, join: true,
    settings: true, notifications: true, issues: true, pulls: true,
    marketplace: true, about: true, security: true, team: true,
    'customer-stories': true, readme: true, orgs: true, search: true
  };

  var TRACKING_PARAMS = {
    si: true, pp: true, feature: true, ab_channel: true,
    fbclid: true, gclid: true, yclid: true, mc_cid: true,
    mc_eid: true, igshid: true, ref_src: true, ref_url: true,
    _hsenc: true, _hsmi: true
  };

  var VALID_VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
  var VALID_GH_USER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
  var VALID_GH_REPO_RE = /^[A-Za-z0-9._-]+$/;

  var ytApiCallbacks = [];
  var ytApiState = 'idle'; // 'idle' | 'loading' | 'ready' | 'failed'

  function stripTrackingParams(urlObj) {
    var keys = [];
    urlObj.searchParams.forEach(function (_v, k) { keys.push(k); });
    keys.forEach(function (k) {
      var kl = k.toLowerCase();
      if (kl.indexOf('utm_') === 0 || TRACKING_PARAMS[kl]) {
        urlObj.searchParams.delete(k);
      }
    });
  }

  function parseSafeUrl(rawInput) {
    var raw = String(rawInput || '').trim();
    if (!raw) return { ok: false, error: 'Please paste a URL.' };
    if (/[<>]/.test(raw) || /<iframe/i.test(raw)) {
      return { ok: false, error: 'HTML or iframe embed code is not allowed. Paste a regular URL instead.' };
    }
    var schemeMatch = raw.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
    if (schemeMatch) {
      var scheme = schemeMatch[1].toLowerCase();
      if (scheme !== 'http' && scheme !== 'https') {
        return { ok: false, error: 'Only http:// and https:// URLs are allowed.' };
      }
    } else {
      raw = 'https://' + raw;
    }

    var parsed;
    try {
      parsed = new URL(raw);
    } catch (e) {
      return { ok: false, error: 'Enter a valid URL (e.g. https://youtube.com/watch?v=...).' };
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Only http:// and https:// URLs are allowed.' };
    }

    var host = (parsed.hostname || '').toLowerCase();
    if (!host || host.indexOf('.') === -1 || host.charAt(0) === '.' || host.charAt(host.length - 1) === '.') {
      return { ok: false, error: 'Enter a valid domain name.' };
    }

    return { ok: true, urlObj: parsed, host: host };
  }

  function detectLink(rawInput) {
    var res = parseSafeUrl(rawInput);
    if (!res.ok) return res;

    var u = res.urlObj;
    var host = res.host;
    var segments = u.pathname.split('/').filter(Boolean);

    // 1. YouTube Hosts (exact match)
    if (YOUTUBE_HOSTS[host]) {
      var videoId = '';
      if (host === 'youtu.be' || host === 'www.youtu.be') {
        if (segments[0] && VALID_VIDEO_ID_RE.test(segments[0])) {
          videoId = segments[0];
        }
      } else {
        var first = (segments[0] || '').toLowerCase();
        if (first === 'watch') {
          var vParam = u.searchParams.get('v') || '';
          if (VALID_VIDEO_ID_RE.test(vParam)) videoId = vParam;
        } else if (first === 'shorts' || first === 'live' || first === 'embed') {
          if (segments[1] && VALID_VIDEO_ID_RE.test(segments[1])) {
            videoId = segments[1];
          }
        }
      }

      if (videoId) {
        var cleanVideoUrl = 'https://www.youtube.com/watch?v=' + videoId;
        return {
          ok: true,
          linkType: 'youtube_video',
          typeLabel: 'YouTube Video',
          platform: 'YouTube',
          url: cleanVideoUrl,
          canonicalKey: 'yt_video:' + videoId,
          videoId: videoId,
          thumbnailUrl: 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg',
          embedBaseUrl: 'https://www.youtube-nocookie.com/embed/' + videoId,
          defaultTitle: 'YouTube Video (' + videoId + ')'
        };
      }

      // YouTube Channel (@handle, /channel/, /c/, /user/)
      var chanFirst = segments[0] || '';
      var chanLower = chanFirst.toLowerCase();
      var handle = '';
      var chanCleanPath = '';
      if (chanFirst.indexOf('@') === 0 && chanFirst.length > 1) {
        handle = chanFirst;
        chanCleanPath = '/' + chanFirst;
      } else if ((chanLower === 'channel' || chanLower === 'c' || chanLower === 'user') && segments[1]) {
        handle = chanLower === 'channel' ? segments[1] : '@' + segments[1];
        chanCleanPath = '/' + chanLower + '/' + segments[1];
      }

      if (chanCleanPath) {
        return {
          ok: true,
          linkType: 'youtube_channel',
          typeLabel: 'YouTube Channel',
          platform: 'YouTube',
          url: 'https://www.youtube.com' + chanCleanPath,
          canonicalKey: 'yt_channel:' + chanCleanPath.toLowerCase(),
          channelHandle: handle,
          defaultTitle: handle + ' on YouTube'
        };
      }

      // Root youtube.com or other YouTube page -> branded card
      stripTrackingParams(u);
      return {
        ok: true,
        linkType: 'website',
        typeLabel: 'Branded Card',
        platform: 'YouTube',
        url: u.toString(),
        canonicalKey: 'url:' + (host.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search).toLowerCase(),
        defaultTitle: 'YouTube'
      };
    }

    // 2. GitHub Hosts (exact match; *.github.io falls through to branded website card)
    if (GITHUB_HOSTS[host]) {
      if (segments.length === 1 && !GITHUB_RESERVED_PATHS[segments[0].toLowerCase()] && VALID_GH_USER_RE.test(segments[0])) {
        var owner = segments[0];
        return {
          ok: true,
          linkType: 'github_profile',
          typeLabel: 'GitHub Profile',
          platform: 'GitHub',
          url: 'https://github.com/' + owner,
          canonicalKey: 'gh_user:' + owner.toLowerCase(),
          githubOwner: owner,
          defaultTitle: owner + ' (GitHub)'
        };
      }
      if (segments.length >= 2 && !GITHUB_RESERVED_PATHS[segments[0].toLowerCase()] && VALID_GH_USER_RE.test(segments[0])) {
        var repoOwner = segments[0];
        var repoName = segments[1].replace(/\.git$/i, '');
        if (repoName && VALID_GH_REPO_RE.test(repoName)) {
          return {
            ok: true,
            linkType: 'github_repo',
            typeLabel: 'GitHub Repository',
            platform: 'GitHub',
            url: 'https://github.com/' + repoOwner + '/' + repoName,
            canonicalKey: 'gh_repo:' + repoOwner.toLowerCase() + '/' + repoName.toLowerCase(),
            githubOwner: repoOwner,
            githubRepo: repoName,
            defaultTitle: repoOwner + '/' + repoName
          };
        }
      }
      stripTrackingParams(u);
      return {
        ok: true,
        linkType: 'website',
        typeLabel: 'Branded Card',
        platform: 'GitHub',
        url: u.toString(),
        canonicalKey: 'url:' + (host.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search).toLowerCase(),
        defaultTitle: 'GitHub'
      };
    }

    // 3. LinkedIn / GitHub Pages / Website / Other Branded Card
    stripTrackingParams(u);
    var cleanUrl = u.toString();
    var cleanHost = host.replace(/^www\./, '');
    var isLinkedIn = Boolean(LINKEDIN_HOSTS[host]);
    var isGhPages = /\.github\.io$/i.test(host);
    var platform = isLinkedIn ? 'LinkedIn' : (isGhPages ? 'GitHub Pages' : 'Website');

    return {
      ok: true,
      linkType: isLinkedIn ? 'linkedin' : 'website',
      typeLabel: isLinkedIn ? 'LinkedIn' : (isGhPages ? 'GitHub Pages' : 'Website'),
      platform: platform,
      url: cleanUrl,
      canonicalKey: 'url:' + (cleanHost + u.pathname.replace(/\/+$/, '') + u.search).toLowerCase(),
      displayHost: cleanHost,
      defaultTitle: isLinkedIn ? 'LinkedIn Profile' : cleanHost
    };
  }

  function hydrateSavedLink(item) {
    if (!item || !item.url) return item;
    var detected = detectLink(item.url);
    if (!detected.ok) return item;
    var title = (item.label && item.label.trim()) ? item.label.trim() : (item.platform || detected.defaultTitle);
    return Object.assign({}, detected, item, {
      linkType: item.linkType || detected.linkType,
      typeLabel: item.typeLabel || detected.typeLabel,
      platform: item.platform || detected.platform,
      canonicalKey: item.canonicalKey || detected.canonicalKey,
      url: detected.url,
      label: title
    });
  }

  function getCanonicalKey(item) {
    if (item && item.canonicalKey) return item.canonicalKey;
    if (item && item.url) {
      var d = detectLink(item.url);
      if (d.ok) return d.canonicalKey;
    }
    return '';
  }

  function validateAgainstList(detected, list, editingId) {
    var items = list || [];
    var dup = items.find(function (it) {
      if (editingId && it.id === editingId) return false;
      return getCanonicalKey(it) === detected.canonicalKey;
    });
    if (dup) {
      if (detected.linkType === 'youtube_video') {
        return { ok: false, error: 'This YouTube video is already in your links (duplicate video ID detected).' };
      }
      return { ok: false, error: 'This link is already added to your profile.' };
    }

    if (detected.linkType === 'youtube_video') {
      var vidCount = items.filter(function (it) {
        if (editingId && it.id === editingId) return false;
        var h = hydrateSavedLink(it);
        return h.linkType === 'youtube_video';
      }).length;
      if (vidCount >= MAX_VIDEOS) {
        return { ok: false, error: 'Maximum of ' + MAX_VIDEOS + ' YouTube videos reached. Delete an existing video to add another.' };
      }
    }

    if (detected.linkType === 'github_repo') {
      var repoCount = items.filter(function (it) {
        if (editingId && it.id === editingId) return false;
        var h = hydrateSavedLink(it);
        return h.linkType === 'github_repo';
      }).length;
      if (repoCount >= MAX_GITHUB_REPOS) {
        return { ok: false, error: 'Maximum of ' + MAX_GITHUB_REPOS + ' GitHub repositories reached. Delete an existing repo to add another.' };
      }
    }

    return { ok: true };
  }

  function fetchGitHubData(detected) {
    var endpoint = '';
    if (detected.linkType === 'github_profile' && detected.githubOwner) {
      endpoint = 'https://api.github.com/users/' + encodeURIComponent(detected.githubOwner);
    } else if (detected.linkType === 'github_repo' && detected.githubOwner && detected.githubRepo) {
      endpoint = 'https://api.github.com/repos/' + encodeURIComponent(detected.githubOwner) + '/' + encodeURIComponent(detected.githubRepo);
    } else {
      return Promise.resolve(null);
    }

    return fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json' }
    }).then(function (resp) {
      if (resp.status === 404) {
        return { status: 'not_found', error: 'Not found or private', fetchedAt: new Date().toISOString() };
      }
      if (resp.status === 403 || resp.status === 429) {
        return { status: 'rate_limited', error: 'GitHub rate limit reached. Saved basic card — use Refresh later.', fetchedAt: new Date().toISOString() };
      }
      if (!resp.ok) {
        return { status: 'error', error: 'GitHub returned HTTP ' + resp.status + '. Saved basic card.', fetchedAt: new Date().toISOString() };
      }
      return resp.json().then(function (data) {
        if (detected.linkType === 'github_profile') {
          return {
            status: 'ok',
            login: data.login || detected.githubOwner,
            name: data.name || data.login || detected.githubOwner,
            avatarUrl: data.avatar_url || '',
            bio: data.bio || '',
            publicRepos: Number(data.public_repos || 0),
            followers: Number(data.followers || 0),
            fetchedAt: new Date().toISOString()
          };
        }
        return {
          status: 'ok',
          fullName: data.full_name || (detected.githubOwner + '/' + detected.githubRepo),
          name: data.name || detected.githubRepo,
          description: data.description || '',
          language: data.language || '',
          stars: Number(data.stargazers_count || 0),
          forks: Number(data.forks_count || 0),
          fetchedAt: new Date().toISOString()
        };
      });
    }).catch(function () {
      return { status: 'error', error: 'Network error reaching GitHub. Saved basic card — use Refresh later.', fetchedAt: new Date().toISOString() };
    });
  }

  function fetchYouTubeTitle(videoId) {
    if (!VALID_VIDEO_ID_RE.test(videoId || '')) return Promise.resolve('');
    var oembed = 'https://www.youtube.com/oembed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + videoId) + '&format=json';
    return fetch(oembed).then(function (r) {
      if (!r.ok) return '';
      return r.json().then(function (d) { return (d && d.title) ? String(d.title) : ''; });
    }).catch(function () {
      return '';
    });
  }

  function loadYouTubeAPI(callback) {
    if (window.YT && typeof window.YT.Player === 'function') {
      ytApiState = 'ready';
      callback(true);
      return;
    }
    if (ytApiState === 'failed') {
      callback(false);
      return;
    }
    ytApiCallbacks.push(callback);
    if (ytApiState === 'loading') return;

    ytApiState = 'loading';
    var prevReady = window.onYouTubeIframeAPIReady;
    var timer = setTimeout(function () {
      if (ytApiState !== 'ready') {
        ytApiState = 'failed';
        var cbs = ytApiCallbacks.slice();
        ytApiCallbacks = [];
        cbs.forEach(function (fn) { try { fn(false); } catch (e) { /* ignore */ } });
      }
    }, 8000);

    window.onYouTubeIframeAPIReady = function () {
      clearTimeout(timer);
      if (typeof prevReady === 'function') {
        try { prevReady(); } catch (e) { /* ignore */ }
      }
      ytApiState = 'ready';
      var cbs = ytApiCallbacks.slice();
      ytApiCallbacks = [];
      cbs.forEach(function (fn) { try { fn(true); } catch (e) { /* ignore */ } });
    };

    var existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existingScript) {
      var tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = function () {
        clearTimeout(timer);
        ytApiState = 'failed';
        var cbs = ytApiCallbacks.slice();
        ytApiCallbacks = [];
        cbs.forEach(function (fn) { try { fn(false); } catch (e) { /* ignore */ } });
      };
      document.head.appendChild(tag);
    }
  }

  function formatCompactNumber(num) {
    var n = Number(num || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  App.SocialLinks = {
    MAX_VIDEOS: MAX_VIDEOS,
    MAX_GITHUB_REPOS: MAX_GITHUB_REPOS,
    VALID_VIDEO_ID_RE: VALID_VIDEO_ID_RE,
    detectLink: detectLink,
    hydrateSavedLink: hydrateSavedLink,
    getCanonicalKey: getCanonicalKey,
    validateAgainstList: validateAgainstList,
    fetchGitHubData: fetchGitHubData,
    fetchYouTubeTitle: fetchYouTubeTitle,
    loadYouTubeAPI: loadYouTubeAPI,
    formatCompactNumber: formatCompactNumber
  };
})(window.App = window.App || {});
