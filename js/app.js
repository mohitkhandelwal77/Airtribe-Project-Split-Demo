// Hisaab Barabar: the screens (Phase 1, saved in this browser only).
// Screens: groups list, new group, group home (expenses / balances / friends),
// add expense, settle up. Money rules live in js/logic.js, saving in js/storage.js.

(function () {
  'use strict';

  var L = window.HBLogic, S = window.HBStore, A = window.HBAuth;
  var CLIENT_ID = (window.HB_CONFIG && window.HB_CONFIG.googleClientId) || '';   // empty = no sign-in

  // ---------- who is using the app ----------
  var session = CLIENT_ID ? A.getSession() : null;   // a signed-in Google user, or null
  var guest = false;                                   // chose "Skip for now" in this tab
  try { guest = sessionStorage.getItem('hb-guest') === '1'; } catch (e) { /* fine */ }

  // ---------- data (each signed-in person has their own list on this device) ----------
  var loaded, data;
  function loadData() { S.setUser(session ? session.sub : null); loaded = S.load(); data = loaded.data; }
  loadData();

  var COLORS = ['#6C4DFF', '#FF5C8A', '#FFD23F', '#7DE0B5', '#5CC8FF', '#C9B8FF', '#FF9F43', '#9BE564'];
  var TYPES = {
    Trip:   { bg: '#6C4DFF', fg: '#FFFFFF', icon: 'M3 19l6-11 4 7 3-4 5 8z' },
    Party:  { bg: '#FF5C8A', fg: '#1F1A2E', icon: 'M12 3l2.2 6.2 6.3.4-4.9 4 1.7 6.4L12 16.4 6.7 20l1.7-6.4-4.9-4 6.3-.4z' },
    Office: { bg: '#FFD23F', fg: '#1F1A2E', icon: 'M5 20V5h9v15M14 9h5v11M8 8h3M8 12h3M8 16h3M3 20h18' },
    Home:   { bg: '#7DE0B5', fg: '#1F1A2E', icon: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6' },
    Other:  { bg: '#C9B8FF', fg: '#1F1A2E', icon: 'M5 12h.01M12 12h.01M19 12h.01' }
  };
  var CATS = { Stay: '#C9B8FF', Food: '#FF5C8A', Travel: '#5CC8FF', Fun: '#FFD23F', Other: '#7DE0B5' };

  function save() {
    if (!S.save(data)) { toast('Could not save on this phone. Your changes may be lost.'); }
  }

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
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function findGroup(id) {
    for (var i = 0; i < data.groups.length; i++) { if (data.groups[i].id === id) { return data.groups[i]; } }
    return null;
  }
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

  // ---------- screen state (kept while you move around) ----------
  var ui = { tab: 'expenses', open: null, confirm: null };
  var newForm = { name: '', type: 'Trip' };
  var expForm = null;

  // ---------- routing: the address bar shows which screen you are on ----------
  function parseRoute() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts.length === 0) { return { name: 'groups' }; }
    if (parts[0] === 'new') { return { name: 'new' }; }
    if (parts[0] === 'g' && parts[1]) {
      if (parts[2] === 'add') { return { name: 'add', id: parts[1] }; }
      if (parts[2] === 'settle') { return { name: 'settle', id: parts[1] }; }
      return { name: 'group', id: parts[1] };
    }
    return { name: 'groups' };
  }
  function go(hash) { location.hash = hash; }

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
    var key = r.name + ':' + (r.id || '');
    var group = r.id ? findGroup(r.id) : null;
    if (r.id && !group) { toast('That group is not on this phone.'); go('#/'); return; }
    if (key !== lastKey) {
      ui.open = null; ui.confirm = null;
      if (r.name === 'group' && lastKey.indexOf('groups:') === 0) { ui.tab = 'expenses'; }
      if (r.name === 'new') { newForm = { name: '', type: 'Trip' }; }
      if (r.name === 'add') { expForm = freshExpForm(group); }
    }
    lastKey = key;
    tabbar.hidden = r.name !== 'groups';
    var html = '';
    if (r.name === 'groups') { html = viewGroups(); }
    else if (r.name === 'new') { html = viewNew(); }
    else if (r.name === 'group') { html = viewGroup(group); }
    else if (r.name === 'add') { html = viewAdd(group); }
    else if (r.name === 'settle') { html = viewSettle(group); }
    html += viewConfirm(group);
    main.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // ---------- screens ----------
  function viewGroups() {
    var out = '<section class="screen">' + greeting();
    if (data.groups.length === 0) {
      out += '<div class="empty">' +
        '<div class="coins" aria-hidden="true"><span class="coin coin-1">₹</span><span class="coin coin-2">₹</span><span class="coin coin-3">₹</span></div>' +
        '<h2 class="heading rise">Start with one group</h2>' +
        '<p class="rise">A trip, a flat, a party. Add expenses, see who owes what and settle up.</p>' +
        '<button class="btn btn-primary press rise" type="button" data-action="go" data-to="#/new">Create a group</button>' +
        '<p class="small rise">Got an invite link? Tap it in WhatsApp and you join straight away. (Invite links arrive in a later update.)</p></div>';
    } else {
      out += '<p class="small sub">Your groups</p><ul class="list">';
      data.groups.forEach(function (g) {
        var t = TYPES[g.type] || TYPES.Other;
        out += '<li><a class="card row press" href="#/g/' + esc(g.id) + '">' +
          '<span class="tile" style="background:' + t.bg + ';color:' + t.fg + '">' + icon(t.icon, 26) + '</span>' +
          '<span class="grow"><span class="row-title">' + esc(g.name) + '</span>' +
          '<span class="small">' + esc(plural(g.members.length, 'friend')) + ' · ' + esc(plural(g.expenses.length, 'expense')) + '</span></span>' +
          '<span class="row-amount">' + esc(L.money(L.totalSpent(g))) + '</span></a></li>';
      });
      out += '</ul><button class="btn btn-primary press wide" type="button" data-action="go" data-to="#/new">New group</button>';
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
      '<div class="coins" aria-hidden="true"><span class="coin coin-1">\u20B9</span><span class="coin coin-2">\u20B9</span><span class="coin coin-3">\u20B9</span></div>' +
      '<h1 class="title rise">Hisaab Barabar</h1>' +
      '<p class="small rise">Dosti pakki, kharcha apna apna.</p>' +
      '<p class="rise">Sign in with Google. No password and no code to type.</p>' +
      '<div id="g-btn" class="rise" aria-label="Sign in with Google"></div>' +
      '<p class="error" id="login-err" role="alert"></p>' +
      '<button class="link-btn muted" type="button" data-action="guest">Skip for now</button>' +
      '<p class="small">We only read your name and email from Google. We never post anything. In this version your groups stay on this device.</p>' +
      '</section>';
  }

  function viewNew() {
    var out = '<section class="screen">' + topbar('#/', 'New group') +
      '<form data-form="new-group" novalidate>' +
      '<label class="label" for="g-name">Group name</label>' +
      '<input class="input" id="g-name" data-field="name" type="text" maxlength="40" autocomplete="off" placeholder="Goa Trip" value="' + esc(newForm.name) + '">' +
      '<p class="error" id="g-name-err" role="alert"></p>' +
      '<div class="label">What is it for?</div><div class="chips" role="group" aria-label="What is it for?">';
    Object.keys(TYPES).forEach(function (k) {
      out += '<button type="button" class="chip press" data-action="pick-type" data-type="' + k + '" aria-pressed="' + (newForm.type === k) + '">' +
        icon(TYPES[k].icon, 18) + k + '</button>';
    });
    out += '</div><button class="btn btn-primary press wide" type="submit">Create group</button>' +
      '<p class="small center">You can add friends in the next screen.</p></form></section>';
    return out;
  }

  function topbar(back, title, sub, right) {
    return '<header class="topbar"><a class="icon-btn press" href="' + back + '" aria-label="Back">' + BACK + '</a>' +
      '<div class="grow"><h1 class="title">' + esc(title) + '</h1>' + (sub ? '<span class="small">' + esc(sub) + '</span>' : '') + '</div>' +
      (right || '') + '</header>';
  }

  function viewGroup(g) {
    var total = L.totalSpent(g), n = g.members.length;
    var right = '<button class="icon-btn press" type="button" data-action="ask-delete-group" aria-label="Delete this group">' +
      icon('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', 20) + '</button>';
    var out = '<section class="screen has-bar">' +
      topbar('#/', g.name, plural(n, 'friend') + ' · ' + plural(g.expenses.length, 'expense'), right);

    out += '<div class="hero"><p class="hero-label">Total spent</p><p class="hero-amount" id="total">' + esc(L.money(total)) + '</p>';
    if (n > 0 && total > 0) { out += '<p class="hero-sub">about ' + esc(L.money(Math.round(total / n))) + ' per person</p>'; }
    if (n >= 2 && g.expenses.length > 0) {
      out += '<a class="btn btn-yellow press" href="#/g/' + esc(g.id) + '/settle">Settle up</a>';
    }
    out += '</div>';

    out += '<div class="seg" role="tablist" aria-label="Group sections">';
    [['expenses', 'Expenses'], ['balances', 'Balances'], ['friends', 'Friends']].forEach(function (t) {
      out += '<button type="button" role="tab" class="seg-btn" data-action="tab" data-tab="' + t[0] + '" aria-selected="' + (ui.tab === t[0]) + '">' + t[1] + '</button>';
    });
    out += '</div>';

    if (ui.tab === 'expenses') { out += tabExpenses(g); }
    else if (ui.tab === 'balances') { out += tabBalances(g); }
    else { out += tabFriends(g); }
    out += '</section>';

    out += '<div class="bar"><a class="btn btn-primary press wide" href="#/g/' + esc(g.id) + '/add">Add expense</a></div>';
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
        out += '<div class="exp-more"><p class="small">Each person’s share</p><ul class="shares">';
        Object.keys(parts).forEach(function (id) {
          var m = member(g, id);
          out += '<li class="share">' + avatar(m) + '<span class="grow">' + esc(m.name) + '</span><strong>' + esc(L.money(parts[id])) + '</strong></li>';
        });
        out += '</ul><button type="button" class="btn btn-quiet press" data-action="ask-delete-exp" data-id="' + esc(e.id) + '">Delete expense</button></div>';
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
      return out + '<div class="empty-small"><p class="small">Nobody yet. Add the friends who are on this trip.</p></div>';
    }
    out += '<ul class="list">';
    g.members.forEach(function (m) {
      out += '<li class="card row" data-friend="' + esc(m.name) + '">' + avatar(m) + '<span class="grow row-title">' + esc(m.name) + '</span>' +
        '<button type="button" class="link-btn" data-action="remove-friend" data-id="' + esc(m.id) + '" aria-label="Remove ' + esc(m.name) + '">Remove</button></li>';
    });
    return out + '</ul>';
  }

  function freshExpForm(g) {
    return { amount: '', desc: '', cat: 'Food', paidBy: g && g.members[0] ? g.members[0].id : null,
      shared: g ? g.members.map(function (m) { return m.id; }) : [] };
  }

  function shareNote(g) {
    var p = L.parseAmount(expForm.amount);
    var ids = g.members.filter(function (m) { return expForm.shared.indexOf(m.id) !== -1; });
    if (!p.ok || ids.length === 0) { return ''; }
    var parts = L.splitAmount(p.value, ids.map(function (m) { return m.id; }));
    var base = Math.floor(p.value / ids.length), extra = p.value - base * ids.length;
    if (extra === 0) { return L.money(p.value) + ' between ' + ids.length + ': ' + L.money(base) + ' each.'; }
    var firsts = ids.slice(0, extra).map(function (m) { return m.name; }).join(', ');
    return L.money(p.value) + ' between ' + ids.length + ': ' + L.money(base) + ' each, plus 1 extra rupee for ' + firsts + '.';
  }

  function viewAdd(g) {
    if (g.members.length === 0) {
      return '<section class="screen">' + topbar('#/g/' + g.id, 'Add expense') +
        '<div class="empty-small"><p class="heading">Add friends first</p><p class="small">An expense needs people to split it between.</p>' +
        '<a class="btn btn-primary press" href="#/g/' + esc(g.id) + '">Back to the group</a></div></section>';
    }
    var f = expForm;
    var out = '<section class="screen">' + topbar('#/g/' + g.id, 'Add expense') + '<form data-form="add-expense" novalidate>' +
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
      '<button class="btn btn-primary press wide" type="submit">Save expense</button></form></section>';
    return out;
  }

  function viewSettle(g) {
    var pays = L.settle(g);
    var out = '<section class="screen">' + topbar('#/g/' + g.id, 'Settle up', g.name);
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
    var title, body, yes;
    if (c.type === 'group') {
      title = 'Delete “' + g.name + '”?'; body = 'This removes the group and all its expenses from this phone.'; yes = 'Delete group';
    } else {
      var e = g.expenses.filter(function (x) { return x.id === c.id; })[0];
      title = 'Delete “' + (e ? e.desc : 'expense') + '”?'; body = 'Everyone’s balance will change.'; yes = 'Delete expense';
    }
    return '<div class="overlay"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">' +
      '<h2 class="heading" id="dlg-title">' + esc(title) + '</h2><p>' + esc(body) + '</p>' +
      '<div class="dlg-btns"><button type="button" class="btn btn-yellow press" data-action="confirm-no" id="dlg-keep">Keep it</button>' +
      '<button type="button" class="btn btn-danger press" data-action="confirm-yes">' + esc(yes) + '</button></div></div></div>';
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
    loadData();
    location.hash = '#/';
    render();
    toast('Signed in as ' + session.first);
  }

  // ---------- actions ----------
  function currentGroup() { var r = parseRoute(); return r.id ? findGroup(r.id) : null; }
  function setErr(id, msg) { var el = document.getElementById(id); if (el) { el.textContent = msg || ''; } }

  main.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) { return; }
    var a = el.getAttribute('data-action'), g = currentGroup();

    if (a === 'go') { go(el.getAttribute('data-to')); }
    else if (a === 'guest') {
      guest = true; try { sessionStorage.setItem('hb-guest', '1'); } catch (e) { /* fine */ }
      session = null; loadData(); location.hash = '#/'; render();
    }
    else if (a === 'sign-in') {
      guest = false; try { sessionStorage.removeItem('hb-guest'); } catch (e) { /* fine */ }
      render();
    }
    else if (a === 'sign-out') {
      A.clearSession(); session = null; guest = false;
      try { sessionStorage.removeItem('hb-guest'); } catch (e) { /* fine */ }
      if (window.google && window.google.accounts && window.google.accounts.id) { window.google.accounts.id.disableAutoSelect(); }
      loadData(); location.hash = '#/'; render(); toast('Signed out');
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
    else if (a === 'ask-delete-group') { ui.confirm = { type: 'group' }; render(); focusDialog(); }
    else if (a === 'ask-delete-exp') { ui.confirm = { type: 'exp', id: el.getAttribute('data-id') }; render(); focusDialog(); }
    else if (a === 'confirm-no') { ui.confirm = null; render(); }
    else if (a === 'confirm-yes' && g) {
      if (ui.confirm.type === 'group') {
        data.groups = data.groups.filter(function (x) { return x.id !== g.id; });
        ui.confirm = null; save(); toast('Group deleted'); go('#/');
      } else {
        var delId = ui.confirm.id;
        g.expenses = g.expenses.filter(function (x) { return x.id !== delId; });
        ui.confirm = null; ui.open = null; save(); render(); toast('Expense deleted');
      }
    }
    else if (a === 'remove-friend' && g) {
      var mid = el.getAttribute('data-id'), m = member(g, mid), chk = L.canRemove(g, mid);
      if (!chk.ok) { toast(m.name + ' ' + chk.reason + ', so cannot be removed.'); return; }
      g.members = g.members.filter(function (x) { return x.id !== mid; });
      save(); render(); toast(m.name + ' removed');
    }
  });

  function focusDialog() { var k = document.getElementById('dlg-keep'); if (k) { k.focus(); } }

  // typing: remember what is in the boxes so nothing is lost when the screen redraws
  main.addEventListener('input', function (ev) {
    var f = ev.target.getAttribute('data-field');
    if (!f) { return; }
    var r = parseRoute();
    if (r.name === 'new') { newForm[f] = ev.target.value; setErr('g-name-err', ''); }
    if (r.name === 'add') {
      expForm[f] = ev.target.value;
      if (f === 'amount') { setErr('e-amount-err', ''); }
      var g = currentGroup(), note = document.getElementById('share-note');
      if (g && note) { note.textContent = shareNote(g); }
    }
  });

  main.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = ev.target.getAttribute('data-form'), g = currentGroup();

    if (form === 'new-group') {
      var nm = L.cleanName(newForm.name, 40);
      if (!nm.ok) { setErr('g-name-err', nm.error); return; }
      var grp = { id: S.newId(), name: nm.value, type: newForm.type, createdAt: Date.now(), members: [], expenses: [] };
      data.groups.unshift(grp); save(); ui.tab = 'friends';
      toast('Group created. Add your friends.'); go('#/g/' + grp.id);
    }
    else if (form === 'add-friend' && g) {
      var input = document.getElementById('f-name');
      if (g.members.length >= L.MAX_FRIENDS) { setErr('f-name-err', 'A group can have up to ' + L.MAX_FRIENDS + ' friends.'); return; }
      var res = L.cleanName(input.value, 20, g.members.map(function (m) { return m.name; }));
      if (!res.ok) { setErr('f-name-err', res.error); return; }
      g.members.push({ id: S.newId(), name: res.value, color: COLORS[g.members.length % COLORS.length] });
      save(); render();
      var again = document.getElementById('f-name'); if (again) { again.focus(); }
    }
    else if (form === 'add-expense' && g) {
      var amt = L.parseAmount(expForm.amount);
      if (!amt.ok) { setErr('e-amount-err', amt.error); document.getElementById('e-amount').focus(); return; }
      if (!expForm.paidBy) { setErr('e-form-err', 'Pick who paid.'); return; }
      if (expForm.shared.length === 0) { setErr('e-form-err', 'Pick at least one person to split between.'); return; }
      var desc = expForm.desc.replace(/\s+/g, ' ').trim() || 'Expense';
      g.expenses.push({ id: S.newId(), desc: desc, amount: amt.value, paidBy: expForm.paidBy,
        sharedWith: expForm.shared.slice(), cat: expForm.cat, createdAt: Date.now() });
      save(); ui.tab = 'expenses'; toast('Expense saved'); go('#/g/' + g.id);
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.confirm) { ui.confirm = null; render(); }
  });

  window.addEventListener('hashchange', render);

  // ---------- start ----------
  if (loaded.problem === 'damaged') { toast('Saved data was damaged, so we started fresh. A copy was kept.'); }
  if (loaded.problem === 'blocked') { toast('This browser blocks saving. Turn off private mode to keep your groups.'); }
  render();
})();
