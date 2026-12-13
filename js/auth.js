// Hisaab Barabar: Google sign-in helpers (no screens here).
//
// How it works in this version: Google gives the browser a signed "credential" after the user picks
// their account. We read the name and email from it and remember them on this device.
// We do NOT check Google's signature (that needs a server), so this is for showing the app,
// not for protecting data. The real, checked login arrives with the online step.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.HBAuth = factory(); }
})(this, function () {
  'use strict';

  var SESSION_KEY = 'hisaab-barabar-session';
  var ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

  // Read the person's details out of Google's credential. Returns { ok, user } or { ok:false, error }.
  function decodeCredential(jwt, clientId, nowSec) {
    var parts = String(jwt == null ? '' : jwt).split('.');
    if (parts.length !== 3) { return { ok: false, error: 'Google sent something we could not read. Try again.' }; }
    var claims;
    try {
      var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) { b64 += '='; }
      var bin = atob(b64), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
      claims = JSON.parse(new TextDecoder('utf-8').decode(bytes));
    } catch (e) {
      return { ok: false, error: 'Google sent something we could not read. Try again.' };
    }
    if (!claims || typeof claims !== 'object') { return { ok: false, error: 'Google sent something we could not read. Try again.' }; }
    if (ISSUERS.indexOf(claims.iss) === -1) { return { ok: false, error: 'That sign-in did not come from Google.' }; }
    if (claims.aud !== clientId) { return { ok: false, error: 'That sign-in was meant for a different app.' }; }
    var now = nowSec == null ? Math.floor(Date.now() / 1000) : nowSec;
    if (typeof claims.exp !== 'number' || claims.exp < now) { return { ok: false, error: 'That sign-in has expired. Try again.' }; }
    if (typeof claims.sub !== 'string' || claims.sub === '') { return { ok: false, error: 'Google did not tell us who you are. Try again.' }; }
    var name = String(claims.name || claims.given_name || claims.email || 'Friend').trim();
    return { ok: true, user: {
      sub: claims.sub,
      name: name,
      first: String(claims.given_name || name).trim().split(' ')[0],
      email: String(claims.email || '')
    } };
  }

  function getSession() {
    try {
      var s = JSON.parse(localStorage.getItem(SESSION_KEY));
      return s && typeof s.sub === 'string' && s.sub ? s : null;
    } catch (e) { return null; }
  }
  function setSession(user) { try { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); return true; } catch (e) { return false; } }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* nothing to do */ } }

  return { decodeCredential: decodeCredential, getSession: getSession, setSession: setSession, clearSession: clearSession };
});
