// Hisaab Barabar: the screens (trips are saved online and opened by their link).
// Screens: home (your trips), new trip, trip home (expenses / balances / friends / history),
// add or edit expense, settle up. Money rules live in js/logic.js, online calls in js/api.js,
// what this phone remembers in js/storage.js.

(function () {
  'use strict';

  var L = window.HBLogic, S = window.HBStore, A = window.HBAuth, API = window.HBApi;
  var CLIENT_ID = (window.HB_CONFIG && window.HB_CONFIG.googleClientId) || '';   // empty = no sign-in

  // ---------- who is using the app ----------
  var session = CLIENT_ID ? A.getSession() : null;   // a signed-in Google user, or null
  var guest = false;                                   // chose "Skip for now" in this tab
  try { guest = sessionStorage.getItem('hb-guest') === '1'; } catch (e) { /* fine */ }

  // ---------- what this phone remembers ----------
  var trips = S.loadTrips();            // [{code, org, name, type, me}]
  var legacy = { groups: [] };          // trips made before going online (on this phone only)
  function loadLegacy() { S.setUser(session ? session.sub : null); legacy = S.load().data; }
  loadLegacy();
  function saveTrips() { if (!S.saveTrips(trips)) { toast('Could not save the trip list on this phone.'); } }
  function entry(code) {
    for (var i = 0; i < trips.length; i++) { if (trips[i].code === code) { return trips[i]; } }
    return null;
  }
  function forget(code) { trips = trips.filter(function (t) { return t.code !== code; }); saveTrips(); }

  var COLORS = ['#6C4DFF', '#FF5C8A', '#FFD23F', '#7DE0B5', '#5CC8FF', '#C9B8FF', '#FF9F43', '#9BE564'];
  var TYPES = {
    Trip:   { bg: '#6C4DFF', fg: '#FFFFFF', icon: 'M3 19l6-11 4 7 3-4 5 8z' },
    Party:  { bg: '#FF5C8A', fg: '#1F1A2E', icon: 'M12 3l2.2 6.2 6.3.4-4.9 4 1.7 6.4L12 16.4 6.7 20l1.7-6.4-4.9-4 6.3-.4z' },
    Office: { bg: '#FFD23F', fg: '#1F1A2E', icon: 'M5 20V5h9v15M14 9h5v11M8 8h3M8 12h3M8 16h3M3 20h18' },
    Home:   { bg: '#7DE0B5', fg: '#1F1A2E', icon: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6' },
    Other:  { bg: '#C9B8FF', fg: '#1F1A2E', icon: 'M5 12h.01M12 12h.01M19 12h.01' }
  };
  var CATS = { Stay: '#C9B8FF', Food: '#FF5C8A', Travel: '#5CC8FF', Fun: '#FFD23F', Other: '#7DE0B5' };

  // ---------- small helpers ----------
  var main = document.getElementById('main');
  var tabbar = document.getElementById('tabbar');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function member(group, id) {
    for (var i = 0; i < group.members.length; i++) { if (group.members[i].id === id) { return group.members[i]; } }
    return { id: id, name: 'Someone', color: '#C9B8FF' };
  }
  function avatar(m) {
    var fg = m.color === '#6C4DFF' ? '#FFFFFF' : '#1F1A2E';
    return '<span class="avatar" aria-hidden="true" style="background:' + m.color + ';color:' + fg + '">' +
      esc(m.name.charAt(0).toUpperCase()) + '</span>';
  }
  function icon(path, size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + path +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  var BACK = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return ''; }
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  }

  // ---------- the open trip (fetched from the online database) ----------
  var cur = { code: null, status: 'none', error: '', group: null, deleted: [], history: [], isOrg: false, raw: '' };
  var busy = false;

  function mapTrip(snap) {
    var g = {
      id: snap.trip.share_code, name: snap.trip.name, type: snap.trip.type,
      members: snap.friends.map(function (f) { return { id: f.id, name: f.name, color: f.colour }; }),
      expenses: []
    };
    var deleted = [];
    snap.expenses.forEach(function (e) {
      var x = { id: e.id, amount: e.amount_rupees, paidBy: e.paid_by, sharedWith: e.shared_with || [], desc: e.description,
        cat: e.category, createdAt: Date.parse(e.created_at) || 0, by: e.added_by_name || '', deletedAt: e.deleted_at };
      if (e.deleted_at) {
        if (Date.now() - Date.parse(e.deleted_at) < 30 * 24 * 3600 * 1000) { deleted.push(x); }
      } else { g.expenses.push(x); }
    });
    return { group: g, deleted: deleted, history: snap.history || [], isOrg: !!snap.is_organiser };
  }

  // Fetch the trip. quiet = a background refresh (no loading screen, no error screen).
  function loadTrip(code, quiet) {
    var en = entry(code);
    return API.call('get_trip', { p_code: code, p_organiser_code: en && en.org ? en.org : null }).then(function (snap) {
      if (cur.code !== code) { return; }
      var raw = JSON.stringify(snap);
      var changed = raw !== cur.raw;
      var m = mapTrip(snap);
      cur = { code: code, status: 'ready', error: '', group: m.group, deleted: m.deleted, history: m.history, isOrg: m.isOrg, raw: raw };
      var e2 = entry(code);
      if (!e2) { e2 = { code: code, org: null, name: m.group.name, type: m.group.type, me: null }; trips.unshift(e2); }
      e2.name = m.group.name; e2.type = m.group.type;
      saveTrips();
      if (changed || !quiet) { render(); }
    }, function (err) {
      if (cur.code !== code || quiet) { return; }
      cur.status = 'error'; cur.error = err.message; cur.offline = !!err.offline;
      render();
    });
  }

  // Run a change on the server, then refresh the trip.
  function act(fn, okMsg, done) {
    if (busy) { return; }
    busy = true;
    var code = cur.code;
    fn().then(function (res) {
      busy = false;
      if (okMsg) { toast(okMsg); }
      return loadTrip(code, true).then(function () { render(); if (done) { done(res); } });
    }, function (err) { busy = false; toast(err.message); render(); });
  }

  function meName() {
    var en = cur.code ? entry(cur.code) : null;
    if (en && en.me && cur.group) {
      for (var i = 0; i < cur.group.members.length; i++) { if (cur.group.members[i].id === en.me) { return cur.group.members[i].name; } }
    }
    return session ? session.first : null;
  }
  function tripLink(code) { return location.href.split('#')[0] + '#/t/' + code; }

  // ---------- screen state (kept while you move around) ----------
  var ui = { tab: 'expenses', open: null, confirm: null };
  var newForm = { name: '', type: 'Trip' };
  var expForm = null;

  // ---------- routing: the address bar shows which screen you are on ----------
  function parseRoute() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts.length === 0) { return { name: 'home' }; }
    if (parts[0] === 'new') { return { name: 'new' }; }
    if (parts[0] === 't' && parts[1]) {
      if (parts[2] === 'add') { return { name: 'add', code: parts[1], edit: parts[3] || null }; }
      if (parts[2] === 'settle') { return { name: 'settle', code: parts[1] }; }
      return { name: 'trip', code: parts[1] };
    }
    return { name: 'home' };
  }
  function go(hash) { if (location.hash === hash) { render(); } else { location.hash = hash; } }

  var lastKey = '';
  function render() {
    if (CLIENT_ID && !session && !guest) {
      tabbar.hidden = true;
      main.innerHTML = viewLogin();
      window.scrollTo(0, 0);
      startGoogleButton();
      return;
    }
    var r = parseRoute();
    var key = r.name + ':' + (r.code || '') + ':' + (r.edit || '');
    var needsTrip = !!r.code;
    if (needsTrip && cur.code !== r.code) {
      cur = { code: r.code, status: 'loading', error: '', group: null, deleted: [], history: [], isOrg: false, raw: '' };
      loadTrip(r.code, false);
    }
    if (key !== lastKey) {
      ui.open = null; ui.confirm = null; expForm = null;
      if (r.name === 'trip' && lastKey.indexOf('home:') === 0) { ui.tab = 'expenses'; }
      if (r.name === 'new') { newForm = { name: '', type: 'Trip' }; }
    }
    lastKey = key;
    tabbar.hidden = r.name !== 'home';
    var html = '';
    if (r.name === 'home') { html = viewHome(); }
    else if (r.name === 'new') { html = viewNew(); }
    else if (cur.status === 'loading') { html = viewLoading(); }
    else if (cur.status === 'error') { html = viewError(); }
    else {
      var g = cur.group;
      if (r.name === 'add' && !expForm) { expForm = freshExpForm(g, r.edit); }
      if (r.name === 'trip') { html = viewTrip(g); }
      else if (r.name === 'add') { html = viewAdd(g, r.edit); }
      else if (r.name === 'settle') { html = viewSettle(g); }
      html += viewConfirm(g);
    }
    main.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // ---------- screens ----------
  function viewLoading() {
    return '<section class="screen"><div class="empty-small" role="status"><p class="heading">Opening the trip…</p><p class="small">Getting the latest from the internet.</p></div></section>';
  }

  function viewError() {
    var known = entry(cur.code);
    return '<section class="screen">' + topbar('#/', 'Trip') +
      '<div class="empty-small"><p class="heading">' + (cur.offline ? 'No internet' : 'Cannot open this trip') + '</p>' +
      '<p class="small" id="trip-error">' + esc(cur.error) + '</p>' +
      (cur.offline ? '<button class="btn btn-primary press" type="button" data-action="retry">Try again</button>' : '') +
      (known && !cur.offline ? '<button class="btn btn-quiet press" type="button" data-action="forget-trip">Remove it from my phone</button>' : '') +
      '<a class="btn btn-yellow press" href="#/">Go to my trips</a></div></section>';
  }

  function viewHome() {
    var out = '<section class="screen">' + greeting();
    if (!API.ready()) {
      out += '<p class="error">Online saving is not set up, so trips cannot be saved yet.</p>';
    }
    if (trips.length === 0 && legacy.groups.length === 0) {
      out += '<div class="empty">' +
        '<div class="coins" aria-hidden="true"><span class="coin coin-1">₹</span><span class="coin coin-2">₹</span><span class="coin coin-3">₹</span></div>' +
        '<h2 class="heading rise">Start with one trip</h2>' +
        '<p class="rise">A trip, a flat, a party. Add expenses, see who owes what and settle up.</p>' +
        '<button class="btn btn-primary press rise" type="button" data-action="go" data-to="#/new">Create a trip</button>' +
        '<p class="small rise">Got a trip link from a friend? Just open it and you are in.</p></div>';
    } else {
      if (trips.length) {
        out += '<p class="small sub">Your trips</p><ul class="list">';
        trips.forEach(function (t) {
          var ty = TYPES[t.type] || TYPES.Other;
          out += '<li><a class="card row press" href="#/t/' + esc(t.code) + '">' +
            '<span class="tile" style="background:' + ty.bg + ';color:' + ty.fg + '">' + icon(ty.icon, 26) + '</span>' +
            '<span class="grow"><span class="row-title">' + esc(t.name) + '</span>' +
            '<span class="small">' + (t.org ? 'You organise this trip' : 'Opened from a link') + '</span></span></a></li>';
        });
        out += '</ul>';
      }
      if (legacy.groups.length) {
        out += '<p class="small sub">On this phone only</p><ul class="list">';
        legacy.groups.forEach(function (g) {
          var ty = TYPES[g.type] || TYPES.Other;
          out += '<li class="card"><div class="row"><span class="tile" style="background:' + ty.bg + ';color:' + ty.fg + '">' + icon(ty.icon, 26) + '</span>' +
            '<span class="grow"><span class="row-title">' + esc(g.name) + '</span>' +
            '<span class="small">' + esc(plural(g.members.length, 'friend')) + ' · ' + esc(plural(g.expenses.length, 'expense')) + ' · saved only here</span></span></div>' +
            '<div class="dlg-btns"><button type="button" class="btn btn-yellow btn-sm press" data-action="share-local" data-id="' + esc(g.id) + '">Share online</button>' +
            '<button type="button" class="btn btn-quiet btn-sm press" data-action="delete-local" data-id="' + esc(g.id) + '">Delete</button></div></li>';
        });
        out += '</ul>';
      }
      out += '<button class="btn btn-primary press wide" type="button" data-action="go" data-to="#/new">New trip</button>';
    }
    return out + '</section>';
  }

  function greeting() {
    var name = session ? ', ' + esc(session.first) : '';
    var btn = '';
    if (CLIENT_ID) {
      btn = session
        ? '<button class="btn btn-quiet btn-sm press" type="button" data-action="sign-out">Sign out</button>'
        : '<button class="btn btn-yellow btn-sm press" type="button" data-action="sign-in">Sign in</button>';
    }
    return '<header class="topbar"><h1 class="title grow">Namaste' + name + '!</h1>' + btn + '</header>';
  }

  function viewLogin() {
    return '<section class="screen login">' +
      '<div class="coins" aria-hidden="true"><span class="coin coin-1">₹</span><span class="coin coin-2">₹</span><span class="coin coin-3">₹</span></div>' +
      '<h1 class="title rise">Hisaab Barabar</h1>' +
      '<p class="small rise">Dosti pakki, kharcha apna apna.</p>' +
      '<p class="rise">Sign in with Google. No password and no code to type.</p>' +
      '<div id="g-btn" class="rise" aria-label="Sign in with Google"></div>' +
      '<p class="error" id="login-err" role="alert"></p>' +
      '<button class="link-btn muted" type="button" data-action="guest">Skip for now</button>' +
      '<p class="small">We only read your name and email from Google. We never post anything. Trips are saved online and open from their link.</p>' +
      '</section>';
  }

  function viewNew() {
    var out = '<section class="screen">' + topbar('#/', 'New trip') +
      '<form data-form="new-trip" novalidate>' +
      '<label class="label" for="g-name">Trip name</label>' +
      '<input class="input" id="g-name" data-field="name" type="text" maxlength="40" autocomplete="off" placeholder="Goa Trip" value="' + esc(newForm.name) + '">' +
      '<p class="error" id="g-name-err" role="alert"></p>' +
      '<div class="label">What is it for?</div><div class="chips" role="group" aria-label="What is it for?">';
    Object.keys(TYPES).forEach(function (k) {
      out += '<button type="button" class="chip press" data-action="pick-type" data-type="' + k + '" aria-pressed="' + (newForm.type === k) + '">' +
        icon(TYPES[k].icon, 18) + k + '</button>';
    });
    out += '</div><button class="btn btn-primary press wide" type="submit">Create trip</button>' +
      '<p class="small center">You can add friends in the next screen. Then share the link so they can add expenses too.</p></form></section>';
    return out;
  }

  function topbar(back, title, sub, right) {
    return '<header class="topbar"><a class="icon-btn press" href="' + back + '" aria-label="Back">' + BACK + '</a>' +
      '<div class="grow"><h1 class="title">' + esc(title) + '</h1>' + (sub ? '<span class="small">' + esc(sub) + '</span>' : '') + '</div>' +
      (right || '') + '</header>';
  }

  function viewTrip(g) {
    var total = L.totalSpent(g), n = g.members.length, en = entry(g.id);
    var right = '<button class="icon-btn press" type="button" data-action="ask-trip" aria-label="Remove or erase this trip">' +
      icon('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', 20) + '</button>';
    var out = '<section class="screen has-bar">' +
      topbar('#/', g.name, plural(n, 'friend') + ' · ' + plural(g.expenses.length, 'expense'), right);

    out += '<div class="hero"><p class="hero-label">Total spent</p><p class="hero-amount" id="total">' + esc(L.money(total)) + '</p>';
    if (n > 0 && total > 0) { out += '<p class="hero-sub">about ' + esc(L.money(Math.round(total / n))) + ' per person</p>'; }
    if (n >= 2 && g.expenses.length > 0) {
      out += '<a class="btn btn-yellow press" href="#/t/' + esc(g.id) + '/settle">Settle up</a>';
    }
    out += '</div>';
    out += '<button class="btn btn-quiet press wide" type="button" data-action="share" id="share-btn">' + icon('M4 12v7h16v-7M12 3v12M8 7l4-4 4 4', 18) + ' Share trip link</button>';

    if (n > 0 && en && !en.me) {
      out += '<div class="card who" id="who"><p class="row-title">Who are you?</p><p class="small">So the history says who added what.</p><div class="chips">';
      g.members.forEach(function (m) {
        out += '<button type="button" class="chip press" data-action="i-am" data-id="' + esc(m.id) + '">' + avatar(m) + esc(m.name) + '</button>';
      });
      out += '<button type="button" class="chip press" data-action="i-am" data-id="skip">Not listed</button></div></div>';
    }

    out += '<div class="seg" role="tablist" aria-label="Trip sections">';
    [['expenses', 'Expenses'], ['balances', 'Balances'], ['friends', 'Friends'], ['history', 'History']].forEach(function (t) {
      out += '<button type="button" role="tab" class="seg-btn" data-action="tab" data-tab="' + t[0] + '" aria-selected="' + (ui.tab === t[0]) + '">' + t[1] + '</button>';
    });
    out += '</div>';

    if (ui.tab === 'expenses') { out += tabExpenses(g); }
    else if (ui.tab === 'balances') { out += tabBalances(g); }
    else if (ui.tab === 'friends') { out += tabFriends(g); }
    else { out += tabHistory(g); }
    out += '</section>';

    out += '<div class="bar"><a class="btn btn-primary press wide" href="#/t/' + esc(g.id) + '/add">Add expense</a></div>';
    return out;
  }

  function tabExpenses(g) {
    if (g.expenses.length === 0) {
      return '<div class="empty-small"><p class="heading">No expenses yet</p><p class="small">' +
        (g.members.length < 2 ? 'Add your friends first (Friends tab), then add the first expense.' : 'Add the first one!') + '</p></div>';
    }
    var out = '<ul class="list">';
    g.expenses.slice().sort(function (a, b) { return b.createdAt - a.createdAt; }).forEach(function (e) {
      var payer = member(g, e.paidBy), open = ui.open === e.id;
      var parts = L.splitAmount(e.amount, L.sharersOf(g, e));
      var shareCount = Object.keys(parts).length;
      out += '<li class="card exp"><button type="button" class="row exp-head" data-action="open-exp" data-id="' + esc(e.id) + '" aria-expanded="' + open + '">' +
        '<span class="tile" style="background:' + (CATS[e.cat] || CATS.Other) + ';color:#1F1A2E">' + icon('M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', 22) + '</span>' +
        '<span class="grow"><span class="row-title">' + esc(e.desc) + '</span>' +
        '<span class="small">Paid by ' + esc(payer.name) + ' · split between ' + shareCount + '</span></span>' +
        '<span class="row-amount">' + esc(L.money(e.amount)) + '</span></button>';
      if (open) {
        out += '<div class="exp-more"><p class="small">Each person’s share' + (e.by ? ' · added by ' + esc(e.by) : '') + '</p><ul class="shares">';
        Object.keys(parts).forEach(function (id) {
          var m = member(g, id);
          out += '<li class="share">' + avatar(m) + '<span class="grow">' + esc(m.name) + '</span><strong>' + esc(L.money(parts[id])) + '</strong></li>';
        });
        out += '</ul><div class="dlg-btns"><a class="btn btn-yellow press" href="#/t/' + esc(g.id) + '/add/' + esc(e.id) + '">Edit</a>' +
          '<button type="button" class="btn btn-quiet press" data-action="ask-delete-exp" data-id="' + esc(e.id) + '">Delete</button></div></div>';
      }
      out += '</li>';
    });
    return out + '</ul>';
  }

  function tabBalances(g) {
    if (g.members.length === 0) {
      return '<div class="empty-small"><p class="heading">No friends yet</p><p class="small">Add friends in the Friends tab.</p></div>';
    }
    var b = L.balances(g);
    var out = '<ul class="list">';
    g.members.forEach(function (m) {
      var v = b[m.id], text, cls;
      if (v > 0) { text = 'gets back ' + L.money(v); cls = 'owed'; }
      else if (v < 0) { text = 'owes ' + L.money(-v); cls = 'owe'; }
      else { text = 'all settled'; cls = 'even'; }
      out += '<li class="card row" data-balance="' + esc(m.name) + '">' + avatar(m) + '<span class="grow row-title">' + esc(m.name) + '</span>' +
        '<span class="bal ' + cls + '">' + esc(text) + '</span></li>';
    });
    return out + '</ul><p class="small center">Green means money to receive. Red means money to pay.</p>';
  }

  function tabFriends(g) {
    var out = '<form data-form="add-friend" class="add-friend" novalidate>' +
      '<label class="label" for="f-name">Add a friend</label>' +
      '<div class="inline"><input class="input" id="f-name" type="text" maxlength="20" autocomplete="off" placeholder="Name, like Priya">' +
      '<button class="btn btn-yellow press" type="submit">Add</button></div>' +
      '<p class="error" id="f-name-err" role="alert"></p></form>';
    if (g.members.length === 0) {
      out += '<div class="empty-small"><p class="small">Nobody yet. Add the friends who are on this trip.</p></div>';
    } else {
      out += '<ul class="list">';
      g.members.forEach(function (m) {
        out += '<li class="card row" data-friend="' + esc(m.name) + '">' + avatar(m) + '<span class="grow row-title">' + esc(m.name) + '</span>' +
          '<button type="button" class="link-btn" data-action="remove-friend" data-id="' + esc(m.id) + '" aria-label="Remove ' + esc(m.name) + '">Remove</button></li>';
      });
      out += '</ul>';
    }
    return out + '<p class="small center" id="link-note">Anyone with the trip link can see this trip and add to it. The link is a long secret code that is hard to guess, but it is a key, not real privacy: only share it with people you trust.</p>';
  }

  function tabHistory(g) {
    var out = '';
    if (cur.deleted.length) {
      out += '<p class="small sub">Recently deleted (can be brought back for 30 days)</p><ul class="list">';
      cur.deleted.forEach(function (e) {
        out += '<li class="card row"><span class="grow"><span class="row-title">' + esc(e.desc) + '</span><span class="small">' + esc(L.money(e.amount)) + '</span></span>' +
          '<button type="button" class="btn btn-yellow btn-sm press" data-action="restore" data-id="' + esc(e.id) + '">Restore</button></li>';
      });
      out += '</ul>';
    }
    if (cur.history.length === 0) { return out + '<div class="empty-small"><p class="small">Nothing has happened yet.</p></div>'; }
    out += '<p class="small sub">What happened</p><ul class="list" id="history-list">';
    cur.history.forEach(function (h) {
      out += '<li class="card"><span class="row-title">' + esc(h.what_happened) + '</span><span class="small">' + esc(when(h.at)) + '</span></li>';
    });
    return out + '</ul>';
  }

  function freshExpForm(g, editId) {
    if (editId) {
      var e = g.expenses.filter(function (x) { return x.id === editId; })[0];
      if (e) { return { amount: String(e.amount), desc: e.desc, cat: e.cat, paidBy: e.paidBy, shared: e.sharedWith.slice(), editId: editId }; }
    }
    var en = entry(g.id), pay = g.members[0] ? g.members[0].id : null;
    if (en && en.me && g.members.some(function (m) { return m.id === en.me; })) { pay = en.me; }
    return { amount: '', desc: '', cat: 'Food', paidBy: pay, shared: g.members.map(function (m) { return m.id; }), editId: null };
  }

  function shareNote(g) {
    var p = L.parseAmount(expForm.amount);
    var ids = g.members.filter(function (m) { return expForm.shared.indexOf(m.id) !== -1; });
    if (!p.ok || ids.length === 0) { return ''; }
    var base = Math.floor(p.value / ids.length), extra = p.value - base * ids.length;
    if (extra === 0) { return L.money(p.value) + ' between ' + ids.length + ': ' + L.money(base) + ' each.'; }
    var firsts = ids.slice(0, extra).map(function (m) { return m.name; }).join(', ');
    return L.money(p.value) + ' between ' + ids.length + ': ' + L.money(base) + ' each, plus 1 extra rupee for ' + firsts + '.';
  }

  function viewAdd(g, editId) {
    if (g.members.length === 0) {
      return '<section class="screen">' + topbar('#/t/' + g.id, 'Add expense') +
        '<div class="empty-small"><p class="heading">Add friends first</p><p class="small">An expense needs people to split it between.</p>' +
        '<a class="btn btn-primary press" href="#/t/' + esc(g.id) + '">Back to the trip</a></div></section>';
    }
    if (editId && !expForm.editId) {
      return '<section class="screen">' + topbar('#/t/' + g.id, 'Edit expense') +
        '<div class="empty-small"><p class="heading">That expense is gone</p><a class="btn btn-primary press" href="#/t/' + esc(g.id) + '">Back to the trip</a></div></section>';
    }
    var f = expForm;
    var out = '<section class="screen">' + topbar('#/t/' + g.id, editId ? 'Edit expense' : 'Add expense') + '<form data-form="add-expense" novalidate>' +
      '<label class="label" for="e-amount">How much? (₹)</label>' +
      '<div class="amount-wrap"><span aria-hidden="true">₹</span><input class="input amount" id="e-amount" data-field="amount" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="' + esc(f.amount) + '"></div>' +
      '<p class="error" id="e-amount-err" role="alert"></p>' +
      '<label class="label" for="e-desc">What was it for?</label>' +
      '<input class="input" id="e-desc" data-field="desc" type="text" maxlength="40" autocomplete="off" placeholder="Hotel, dinner, cab..." value="' + esc(f.desc) + '">' +
      '<div class="chips" role="group" aria-label="Category">';
    Object.keys(CATS).forEach(function (c) {
      out += '<button type="button" class="chip press" data-action="pick-cat" data-cat="' + c + '" aria-pressed="' + (f.cat === c) + '">' + c + '</button>';
    });
    out += '</div><div class="label" id="paid-label">Who paid?</div><div class="chips" role="group" aria-labelledby="paid-label">';
    g.members.forEach(function (m) {
      out += '<button type="button" class="chip press" data-action="pick-payer" data-id="' + esc(m.id) + '" aria-pressed="' + (f.paidBy === m.id) + '">' + avatar(m) + esc(m.name) + '</button>';
    });
    out += '</div><div class="label" id="split-label">Split equally between (tap to include or leave out)</div><div class="chips" role="group" aria-labelledby="split-label">';
    g.members.forEach(function (m) {
      out += '<button type="button" class="chip press" data-action="toggle-share" data-id="' + esc(m.id) + '" aria-pressed="' + (f.shared.indexOf(m.id) !== -1) + '">' + avatar(m) + esc(m.name) + '</button>';
    });
    out += '</div><p class="small" id="share-note" aria-live="polite">' + esc(shareNote(g)) + '</p>' +
      '<p class="error" id="e-form-err" role="alert"></p>' +
      '<button class="btn btn-primary press wide" type="submit">' + (editId ? 'Save changes' : 'Save expense') + '</button></form></section>';
    return out;
  }

  function viewSettle(g) {
    var pays = L.settle(g);
    var out = '<section class="screen">' + topbar('#/t/' + g.id, 'Settle up', g.name);
    if (g.expenses.length === 0) {
      out += '<div class="empty-small"><p class="heading">Nothing to settle</p><p class="small">Add some expenses first.</p></div>';
    } else if (pays.length === 0) {
      out += '<div class="done" id="all-settled"><div class="confetti" aria-hidden="true">';
      for (var i = 0; i < 18; i++) { out += '<i style="left:' + (i * 5.5 + 2) + '%;animation-delay:' + ((i % 6) * 120) + 'ms;background:' + COLORS[i % COLORS.length] + '"></i>'; }
      out += '</div><h2 class="title">All settled!</h2><p>Hisaab barabar. Friendship intact.</p></div>';
    } else {
      out += '<p class="small sub">The fewest payments to settle everything (' + pays.length + ')</p><ul class="list" id="pay-list">';
      pays.forEach(function (p) {
        var a = member(g, p.from), b = member(g, p.to);
        out += '<li class="card row pay">' + avatar(a) + '<span class="grow"><span class="row-title">' + esc(a.name) + ' pays ' + esc(b.name) + '</span></span>' +
          '<span class="row-amount">' + esc(L.money(p.amount)) + '</span></li>';
      });
      out += '</ul><p class="small center">Pay each other by UPI or cash. Paying inside the app comes in a later update.</p>';
    }
    return out + '</section>';
  }

  function viewConfirm(g) {
    var c = ui.confirm;
    if (!c) { return ''; }
    var title, body, btns;
    if (c.type === 'trip') {
      title = 'Remove “' + g.name + '”?';
      if (cur.isOrg) {
        body = 'Remove it from this phone only, or erase it for everyone. Erasing deletes the trip, its expenses and its history for all friends, and cannot be undone.';
        btns = '<button type="button" class="btn btn-yellow press" data-action="confirm-no" id="dlg-keep">Keep it</button>' +
          '<button type="button" class="btn btn-quiet press" data-action="forget-trip">Remove from my phone</button>' +
          '<button type="button" class="btn btn-danger press" data-action="erase-trip">Erase for everyone</button>';
      } else {
        body = 'It disappears from this phone. Your friends keep it, and you can open the link again any time.';
        btns = '<button type="button" class="btn btn-yellow press" data-action="confirm-no" id="dlg-keep">Keep it</button>' +
          '<button type="button" class="btn btn-danger press" data-action="forget-trip">Remove from my phone</button>';
      }
    } else {
      var e = g.expenses.filter(function (x) { return x.id === c.id; })[0];
      title = 'Delete “' + (e ? e.desc : 'expense') + '”?';
      body = 'Everyone’s balance will change. You can bring it back from the History tab for 30 days.';
      btns = '<button type="button" class="btn btn-yellow press" data-action="confirm-no" id="dlg-keep">Keep it</button>' +
        '<button type="button" class="btn btn-danger press" data-action="confirm-yes">Delete expense</button>';
    }
    return '<div class="overlay"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">' +
      '<h2 class="heading" id="dlg-title">' + esc(title) + '</h2><p>' + esc(body) + '</p><div class="dlg-btns">' + btns + '</div></div></div>';
  }

  // ---------- Google sign-in ----------
  var gsiPromise = null;
  function loadGsi() {
    if (window.google && window.google.accounts && window.google.accounts.id) { return Promise.resolve(); }
    if (!gsiPromise) {
      gsiPromise = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
        s.onload = resolve;
        s.onerror = function () { gsiPromise = null; reject(new Error('could not load')); };
        document.head.appendChild(s);
      });
    }
    return gsiPromise;
  }
  function startGoogleButton() {
    loadGsi().then(function () {
      var box = document.getElementById('g-btn');
      if (!box) { return; }
      window.google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onCredential });
      window.google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: 280 });
    }).catch(function () {
      setErr('login-err', 'Could not reach Google. Check your internet, or skip for now.');
    });
  }
  function onCredential(resp) {
    var res = A.decodeCredential(resp && resp.credential, CLIENT_ID);
    if (!res.ok) { setErr('login-err', res.error); return; }
    session = res.user; guest = false;
    try { sessionStorage.removeItem('hb-guest'); } catch (e) { /* fine */ }
    A.setSession(session);
    loadLegacy();
    location.hash = '#/';
    render();
    toast('Signed in as ' + session.first);
  }

  // ---------- actions ----------
  function setErr(id, msg) { var el = document.getElementById(id); if (el) { el.textContent = msg || ''; } }

  // Move a trip made before going online (saved only on this phone) up to the internet.
  function shareLocal(id) {
    var lg = legacy.groups.filter(function (x) { return x.id === id; })[0];
    if (!lg || busy) { return; }
    busy = true; toast('Sharing “' + lg.name + '”…');
    var codes, idMap = {}, by = session ? session.first : null;
    API.call('create_trip', { p_name: lg.name, p_type: TYPES[lg.type] ? lg.type : 'Other', p_by_name: by }).then(function (res) {
      codes = res;
      var chain = Promise.resolve();
      lg.members.forEach(function (m, i) {
        chain = chain.then(function () {
          return API.call('add_friend', { p_code: codes.share_code, p_name: m.name, p_colour: m.color || COLORS[i % COLORS.length], p_by_name: by })
            .then(function (f) { idMap[m.id] = f.id; });
        });
      });
      lg.expenses.forEach(function (e) {
        chain = chain.then(function () {
          return API.call('add_expense', { p_code: codes.share_code, p_description: e.desc, p_category: e.cat || 'Other', p_amount: e.amount,
            p_paid_by: idMap[e.paidBy], p_shared: e.sharedWith.map(function (x) { return idMap[x]; }).filter(Boolean), p_by_name: by });
        });
      });
      return chain;
    }).then(function () {
      busy = false;
      trips.unshift({ code: codes.share_code, org: codes.organiser_code, name: lg.name, type: lg.type, me: null });
      saveTrips();
      legacy.groups = legacy.groups.filter(function (x) { return x.id !== id; });
      S.save(legacy);
      toast('Shared. Copy the link from the trip.');
      go('#/t/' + codes.share_code);
    }, function (err) {
      busy = false;
      if (codes) { // it was created but not finished: keep it so nothing is lost
        trips.unshift({ code: codes.share_code, org: codes.organiser_code, name: lg.name, type: lg.type, me: null });
        saveTrips();
      }
      toast('Could not finish sharing: ' + err.message);
      render();
    });
  }

  function shareLink() {
    var url = tripLink(cur.code), name = cur.group ? cur.group.name : 'our trip';
    if (navigator.share) {
      navigator.share({ title: 'Hisaab Barabar: ' + name, text: 'Join “' + name + '” on Hisaab Barabar', url: url }).catch(function () { /* cancelled */ });
      return;
    }
    var done = function () { toast('Trip link copied. Paste it in WhatsApp.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { toast('Copy this link: ' + url); });
    } else { toast('Copy this link: ' + url); }
  }

  main.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) { return; }
    var a = el.getAttribute('data-action'), g = cur.status === 'ready' ? cur.group : null;

    if (a === 'go') { go(el.getAttribute('data-to')); }
    else if (a === 'retry') { cur = { code: null, status: 'none' }; lastKey = ''; render(); }
    else if (a === 'guest') {
      guest = true; try { sessionStorage.setItem('hb-guest', '1'); } catch (e) { /* fine */ }
      session = null; loadLegacy(); location.hash = '#/'; render();
    }
    else if (a === 'sign-in') {
      guest = false; try { sessionStorage.removeItem('hb-guest'); } catch (e) { /* fine */ }
      render();
    }
    else if (a === 'sign-out') {
      A.clearSession(); session = null; guest = false;
      try { sessionStorage.removeItem('hb-guest'); } catch (e) { /* fine */ }
      if (window.google && window.google.accounts && window.google.accounts.id) { window.google.accounts.id.disableAutoSelect(); }
      loadLegacy(); location.hash = '#/'; render(); toast('Signed out');
    }
    else if (a === 'pick-type') { newForm.type = el.getAttribute('data-type'); render(); }
    else if (a === 'tab') { ui.tab = el.getAttribute('data-tab'); ui.open = null; render(); }
    else if (a === 'open-exp') { var id = el.getAttribute('data-id'); ui.open = ui.open === id ? null : id; render(); }
    else if (a === 'pick-cat') { expForm.cat = el.getAttribute('data-cat'); render(); }
    else if (a === 'pick-payer') { expForm.paidBy = el.getAttribute('data-id'); render(); }
    else if (a === 'toggle-share') {
      var sid = el.getAttribute('data-id'), at = expForm.shared.indexOf(sid);
      if (at === -1) { expForm.shared.push(sid); } else { expForm.shared.splice(at, 1); }
      render();
    }
    else if (a === 'share') { shareLink(); }
    else if (a === 'i-am') {
      var en = entry(cur.code); if (en) { en.me = el.getAttribute('data-id'); saveTrips(); render(); }
    }
    else if (a === 'share-local') { shareLocal(el.getAttribute('data-id')); }
    else if (a === 'delete-local') {
      legacy.groups = legacy.groups.filter(function (x) { return x.id !== el.getAttribute('data-id'); });
      S.save(legacy); render(); toast('Deleted from this phone');
    }
    else if (a === 'ask-trip') { ui.confirm = { type: 'trip' }; render(); focusDialog(); }
    else if (a === 'ask-delete-exp') { ui.confirm = { type: 'exp', id: el.getAttribute('data-id') }; render(); focusDialog(); }
    else if (a === 'confirm-no') { ui.confirm = null; render(); }
    else if (a === 'forget-trip') {
      var code = cur.code; ui.confirm = null; forget(code); cur = { code: null, status: 'none' };
      toast('Removed from this phone'); go('#/');
    }
    else if (a === 'erase-trip' && g) {
      var en2 = entry(cur.code);
      if (busy) { return; }
      busy = true;
      API.call('delete_trip', { p_code: cur.code, p_organiser_code: en2 ? en2.org : null }).then(function () {
        busy = false; var c2 = cur.code; ui.confirm = null; forget(c2); cur = { code: null, status: 'none' };
        toast('Trip erased for everyone'); go('#/');
      }, function (err) { busy = false; ui.confirm = null; render(); toast(err.message); });
    }
    else if (a === 'confirm-yes' && g) {
      var delId = ui.confirm.id; ui.confirm = null; ui.open = null;
      act(function () { return API.call('delete_expense', { p_code: g.id, p_expense_id: delId, p_by_name: meName() }); }, 'Expense deleted');
    }
    else if (a === 'restore' && g) {
      act(function () { return API.call('restore_expense', { p_code: g.id, p_expense_id: el.getAttribute('data-id'), p_by_name: meName() }); }, 'Expense restored');
    }
    else if (a === 'remove-friend' && g) {
      var mid = el.getAttribute('data-id'), m = member(g, mid), chk = L.canRemove(g, mid);
      if (!chk.ok) { toast(m.name + ' ' + chk.reason + ', so cannot be removed.'); return; }
      act(function () { return API.call('remove_friend', { p_code: g.id, p_friend_id: mid, p_by_name: meName() }); }, m.name + ' removed');
    }
  });

  function focusDialog() { var k = document.getElementById('dlg-keep'); if (k) { k.focus(); } }

  // typing: remember what is in the boxes so nothing is lost when the screen redraws
  main.addEventListener('input', function (ev) {
    var f = ev.target.getAttribute('data-field');
    if (!f) { return; }
    var r = parseRoute();
    if (r.name === 'new') { newForm[f] = ev.target.value; setErr('g-name-err', ''); }
    if (r.name === 'add' && expForm) {
      expForm[f] = ev.target.value;
      if (f === 'amount') { setErr('e-amount-err', ''); }
      var note = document.getElementById('share-note');
      if (cur.group && note) { note.textContent = shareNote(cur.group); }
    }
  });

  main.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = ev.target.getAttribute('data-form'), g = cur.status === 'ready' ? cur.group : null;

    if (form === 'new-trip') {
      var nm = L.cleanName(newForm.name, 40);
      if (!nm.ok) { setErr('g-name-err', nm.error); return; }
      if (busy) { return; }
      busy = true;
      API.call('create_trip', { p_name: nm.value, p_type: newForm.type, p_by_name: session ? session.first : null }).then(function (res) {
        busy = false;
        trips.unshift({ code: res.share_code, org: res.organiser_code, name: nm.value, type: newForm.type, me: null });
        saveTrips(); ui.tab = 'friends';
        toast('Trip created. Add your friends.'); go('#/t/' + res.share_code);
      }, function (err) { busy = false; setErr('g-name-err', err.message); });
    }
    else if (form === 'add-friend' && g) {
      var input = document.getElementById('f-name');
      if (g.members.length >= L.MAX_FRIENDS) { setErr('f-name-err', 'A trip can have up to ' + L.MAX_FRIENDS + ' friends.'); return; }
      var res = L.cleanName(input.value, 20, g.members.map(function (m) { return m.name; }));
      if (!res.ok) { setErr('f-name-err', res.error); return; }
      act(function () { return API.call('add_friend', { p_code: g.id, p_name: res.value, p_colour: COLORS[g.members.length % COLORS.length], p_by_name: meName() }); },
        null, function () { var again = document.getElementById('f-name'); if (again) { again.focus(); } });
    }
    else if (form === 'add-expense' && g) {
      var amt = L.parseAmount(expForm.amount);
      if (!amt.ok) { setErr('e-amount-err', amt.error); document.getElementById('e-amount').focus(); return; }
      if (!expForm.paidBy) { setErr('e-form-err', 'Pick who paid.'); return; }
      if (expForm.shared.length === 0) { setErr('e-form-err', 'Pick at least one person to split between.'); return; }
      var f = expForm, desc = f.desc.replace(/\s+/g, ' ').trim() || 'Expense';
      var args = { p_code: g.id, p_description: desc, p_category: f.cat, p_amount: amt.value, p_paid_by: f.paidBy, p_shared: f.shared.slice(), p_by_name: meName() };
      if (f.editId) { args.p_expense_id = f.editId; }
      if (busy) { return; }
      busy = true;
      API.call(f.editId ? 'update_expense' : 'add_expense', args).then(function () {
        busy = false; ui.tab = 'expenses';
        return loadTrip(g.id, true).then(function () { toast(f.editId ? 'Changes saved' : 'Expense saved'); go('#/t/' + g.id); });
      }, function (err) { busy = false; setErr('e-form-err', err.message); });
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.confirm) { ui.confirm = null; render(); }
  });

  window.addEventListener('hashchange', render);

  // Keep the trip fresh when friends add things: every 20 seconds, and when you come back to the tab.
  function refresh() {
    var r = parseRoute();
    if (document.visibilityState === 'hidden' || busy || ui.confirm) { return; }
    if (r.name !== 'trip' && r.name !== 'settle') { return; }
    if (cur.status !== 'ready' || cur.code !== r.code) { return; }
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) { return; }
    loadTrip(r.code, true);
  }
  setInterval(refresh, 20000);
  document.addEventListener('visibilitychange', refresh);

  // ---------- start ----------
  render();
})();
