// Run with:  node tests/auth.test.js   (checks reading Google's sign-in credential; uses made-up tokens)
const assert = require('assert');
const A = require('../js/auth.js');
let passed = 0;
function t(name, fn) { try { fn(); passed++; console.log('PASS  ' + name); } catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; } }

const CID = 'demo-client-id.apps.googleusercontent.com';
const now = 1800000000;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (claims) => b64({ alg: 'none' }) + '.' + b64(claims) + '.sig';
const good = { iss: 'https://accounts.google.com', aud: CID, sub: '1234567890', exp: now + 3600, name: 'Mohit Khandelwal', given_name: 'Mohit', email: 'someone@example.com' };

t('a valid credential gives name, first name, email and id', () => {
  const r = A.decodeCredential(token(good), CID, now);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.user, { sub: '1234567890', name: 'Mohit Khandelwal', first: 'Mohit', email: 'someone@example.com' });
});
t('accepts the other Google issuer spelling', () => {
  assert.strictEqual(A.decodeCredential(token({ ...good, iss: 'accounts.google.com' }), CID, now).ok, true);
});
t('names with accents or Hindi letters survive', () => {
  const r = A.decodeCredential(token({ ...good, name: 'रिया शर्मा', given_name: 'रिया' }), CID, now);
  assert.strictEqual(r.user.first, 'रिया');
});
t('refuses: wrong app (audience)', () => assert.strictEqual(A.decodeCredential(token({ ...good, aud: 'other' }), CID, now).ok, false));
t('refuses: not from Google', () => assert.strictEqual(A.decodeCredential(token({ ...good, iss: 'https://evil.example' }), CID, now).ok, false));
t('refuses: expired', () => assert.strictEqual(A.decodeCredential(token({ ...good, exp: now - 1 }), CID, now).ok, false));
t('refuses: no id', () => assert.strictEqual(A.decodeCredential(token({ ...good, sub: '' }), CID, now).ok, false));
t('refuses: junk, empty, missing', () => {
  ['', 'abc', 'a.b', 'a.b.c', null, undefined, '...'].forEach((x) => assert.strictEqual(A.decodeCredential(x, CID, now).ok, false, 'should refuse ' + x));
});
t('falls back to email when there is no name', () => {
  const c = { ...good }; delete c.name; delete c.given_name;
  assert.strictEqual(A.decodeCredential(token(c), CID, now).user.first, 'someone@example.com');
});
console.log('\n' + passed + ' passed');
