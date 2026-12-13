// Hisaab Barabar: talking to the online database.
// Each call knocks on one named "door" (a function in the database) and gets an answer or a plain-words error.

(function (root) {
  'use strict';

  var cfg = root.HB_CONFIG || {};

  function ready() { return !!(cfg.supabaseUrl && cfg.supabaseKey); }

  // call('get_trip', { p_code: '...' }) -> Promise of the answer. Rejects with an Error whose message is safe to show.
  function call(name, args) {
    if (!ready()) { return Promise.reject(new Error('Online saving is not set up yet.')); }
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
    return fetch(cfg.supabaseUrl + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { 'apikey': cfg.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {}),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      if (timer) { clearTimeout(timer); }
      return res.json().catch(function () { return null; }).then(function (body) {
        if (res.ok) { return body; }
        var err = new Error((body && body.message) || 'Something went wrong. Please try again.');
        err.server = true;
        throw err;
      });
    }, function () {
      if (timer) { clearTimeout(timer); }
      var err = new Error('Cannot reach the internet. Check your connection and try again.');
      err.offline = true;
      throw err;
    });
  }

  root.HBApi = { call: call, ready: ready };
})(window);
