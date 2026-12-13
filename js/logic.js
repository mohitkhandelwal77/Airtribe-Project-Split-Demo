// Hisaab Barabar: the money rules. No screens in this file, only maths and checks,
// so it can be tested on its own (see tests/logic.test.js).
// Money is always whole rupees. No paise.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.HBLogic = factory(); }
})(this, function () {
  'use strict';

  var MAX_AMOUNT = 10000000;   // 1 crore rupees, a sanity limit
  var MAX_FRIENDS = 20;

  // 100000 -> "1,00,000" (Indian grouping)
  function fmt(n) {
    var s = String(Math.abs(Math.round(n)));
    var last = s.slice(-3);
    var rest = s.slice(0, -3);
    if (rest) { last = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; }
    return (n < 0 ? '-' : '') + last;
  }
  function money(n) { return '₹' + fmt(n); }

  // Read what the user typed in the amount box. Whole rupees only.
  function parseAmount(text) {
    var t = String(text == null ? '' : text).replace(/[₹,\s]/g, '');
    if (t === '') { return { ok: false, error: 'Enter how much it was.' }; }
    if (!/^\d+$/.test(t)) { return { ok: false, error: 'Whole rupees only, like 450. No decimals or letters.' }; }
    var v = parseInt(t, 10);
    if (v < 1) { return { ok: false, error: 'The amount must be at least ₹1.' }; }
    if (v > MAX_AMOUNT) { return { ok: false, error: 'That is too big. The limit is ' + money(MAX_AMOUNT) + '.' }; }
    return { ok: true, value: v };
  }

  // Check a name (group or friend). existing = names already taken (friends only).
  function cleanName(text, maxLen, existing) {
    var t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (t === '') { return { ok: false, error: 'Type a name first.' }; }
    if (t.length > maxLen) { return { ok: false, error: 'Keep it under ' + (maxLen + 1) + ' letters.' }; }
    if (existing) {
      var lower = t.toLowerCase();
      for (var i = 0; i < existing.length; i++) {
        if (String(existing[i]).toLowerCase() === lower) {
          return { ok: false, error: t + ' is already in this group.' };
        }
      }
    }
    return { ok: true, value: t };
  }

  // Split an amount between people, in whole rupees.
  // Any leftover rupees go one each to the first people in the list.
  function splitAmount(amount, ids) {
    var n = ids.length, out = {};
    if (n === 0) { return out; }
    var base = Math.floor(amount / n);
    var extra = amount - base * n;
    for (var i = 0; i < n; i++) { out[ids[i]] = base + (i < extra ? 1 : 0); }
    return out;
  }

  // Sharers of an expense, in the same order as the group's friends list
  function sharersOf(group, expense) {
    var out = [];
    for (var i = 0; i < group.members.length; i++) {
      if (expense.sharedWith.indexOf(group.members[i].id) !== -1) { out.push(group.members[i].id); }
    }
    return out;
  }

  // Positive = gets money back. Negative = owes.
  function balances(group) {
    var b = {};
    group.members.forEach(function (m) { b[m.id] = 0; });
    group.expenses.forEach(function (e) {
      if (b[e.paidBy] !== undefined) { b[e.paidBy] += e.amount; }
      var parts = splitAmount(e.amount, sharersOf(group, e));
      Object.keys(parts).forEach(function (id) { b[id] -= parts[id]; });
    });
    return b;
  }

  // The fewest payments that settle everyone: biggest debtor pays biggest creditor.
  function settle(group) {
    var b = balances(group), order = {};
    group.members.forEach(function (m, i) { order[m.id] = i; });
    var cred = [], debt = [];
    group.members.forEach(function (m) {
      if (b[m.id] > 0) { cred.push({ id: m.id, amt: b[m.id] }); }
      if (b[m.id] < 0) { debt.push({ id: m.id, amt: -b[m.id] }); }
    });
    function bySize(x, y) { return (y.amt - x.amt) || (order[x.id] - order[y.id]); }
    var pays = [];
    while (cred.length && debt.length) {
      cred.sort(bySize); debt.sort(bySize);
      var pay = Math.min(cred[0].amt, debt[0].amt);
      pays.push({ from: debt[0].id, to: cred[0].id, amount: pay });
      cred[0].amt -= pay; debt[0].amt -= pay;
      if (cred[0].amt === 0) { cred.shift(); }
      if (debt[0].amt === 0) { debt.shift(); }
    }
    return pays;
  }

  function totalSpent(group) {
    return group.expenses.reduce(function (s, e) { return s + e.amount; }, 0);
  }

  // A friend who paid for, or shares, any expense cannot be removed.
  function canRemove(group, memberId) {
    for (var i = 0; i < group.expenses.length; i++) {
      var e = group.expenses[i];
      if (e.paidBy === memberId || e.sharedWith.indexOf(memberId) !== -1) {
        return { ok: false, reason: 'paid for or shares an expense' };
      }
    }
    return { ok: true };
  }

  return {
    MAX_AMOUNT: MAX_AMOUNT, MAX_FRIENDS: MAX_FRIENDS,
    fmt: fmt, money: money, parseAmount: parseAmount, cleanName: cleanName,
    splitAmount: splitAmount, sharersOf: sharersOf, balances: balances,
    settle: settle, totalSpent: totalSpent, canRemove: canRemove
  };
});
