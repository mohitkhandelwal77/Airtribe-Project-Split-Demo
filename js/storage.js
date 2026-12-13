// Hisaab Barabar: saving on this phone (browser only, for now).
// Later this file is the one place that changes when we move online.

(function (root) {
  'use strict';

  var BASE_KEY = 'hisaab-barabar-v1';
  var userId = null;   // null = guest (the original save slot)

  // Each signed-in Google account gets its own saved list on this device.
  function setUser(id) { userId = id || null; }
  function key() { return userId ? BASE_KEY + ':' + userId : BASE_KEY; }
  function backupKey() { return key() + '-broken-copy'; }

  function isGroup(g) {
    return g && typeof g.id === 'string' && typeof g.name === 'string' &&
      Array.isArray(g.members) && Array.isArray(g.expenses);
  }

  // Returns { data, problem }. If saved data is damaged, keep a copy and start fresh.
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(key()); } catch (e) { return { data: { groups: [] }, problem: 'blocked' }; }
    if (raw === null) { return { data: { groups: [] }, problem: null }; }
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.groups)) { throw new Error('bad shape'); }
      return { data: { groups: parsed.groups.filter(isGroup) }, problem: null };
    } catch (e) {
      try { localStorage.setItem(backupKey(), raw); } catch (e2) { /* nothing more we can do */ }
      return { data: { groups: [] }, problem: 'damaged' };
    }
  }

  // Returns true if saved.
  function save(data) {
    try { localStorage.setItem(key(), JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  root.HBStore = { load: load, save: save, newId: newId, setUser: setUser };
})(window);
