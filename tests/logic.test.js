// Run with:  node tests/logic.test.js   (checks the money rules on their own)
const assert = require('assert');
const L = require('../js/logic.js');
let passed = 0;
function t(name, fn) { try { fn(); passed++; console.log('PASS  ' + name); } catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; } }

const mk = (names) => ({ members: names.map((n) => ({ id: n, name: n })), expenses: [] });
const exp = (paidBy, amount, sharedWith) => ({ paidBy, amount, sharedWith });
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

t('Goa example: Meera pays Asha 1200, Ravi pays Asha 600', () => {
  const g = mk(['Asha', 'Ravi', 'Meera']);
  g.expenses.push(exp('Asha', 3000, ['Asha', 'Ravi', 'Meera']), exp('Ravi', 600, ['Asha', 'Ravi', 'Meera']));
  assert.deepStrictEqual(L.balances(g), { Asha: 1800, Ravi: -600, Meera: -1200 });
  assert.deepStrictEqual(L.settle(g), [{ from: 'Meera', to: 'Asha', amount: 1200 }, { from: 'Ravi', to: 'Asha', amount: 600 }]);
});
t('empty group: no balances owed, no payments', () => {
  const g = mk(['A', 'B']);
  assert.deepStrictEqual(L.settle(g), []);
  assert.strictEqual(L.totalSpent(g), 0);
});
t('group with no friends does not crash', () => { const g = mk([]); assert.deepStrictEqual(L.settle(g), []); });
t('leftover rupee: 100 between 3 -> 34, 33, 33 (extra to first)', () => {
  assert.deepStrictEqual(L.splitAmount(100, ['a', 'b', 'c']), { a: 34, b: 33, c: 33 });
});
t('leftover: 1 rupee between 3 -> 1, 0, 0', () => {
  assert.deepStrictEqual(L.splitAmount(1, ['a', 'b', 'c']), { a: 1, b: 0, c: 0 });
});
t('leftover: 101 between 3 -> 34, 34, 33', () => {
  assert.deepStrictEqual(L.splitAmount(101, ['a', 'b', 'c']), { a: 34, b: 34, c: 33 });
});
t('split always adds back to the amount (all amounts 1..500, 1..7 people)', () => {
  for (let a = 1; a <= 500; a++) for (let n = 1; n <= 7; n++) {
    const ids = Array.from({ length: n }, (_, i) => 'p' + i);
    assert.strictEqual(sum(L.splitAmount(a, ids)), a);
  }
});
t('split between only some friends', () => {
  const g = mk(['Asha', 'Ravi', 'Meera', 'Dev']);
  g.expenses.push(exp('Asha', 900, ['Asha', 'Ravi', 'Meera']));
  const b = L.balances(g);
  assert.strictEqual(b.Dev, 0);
  assert.deepStrictEqual(b, { Asha: 600, Ravi: -300, Meera: -300, Dev: 0 });
});
t('payer not in the split still gets paid back', () => {
  const g = mk(['Asha', 'Ravi']);
  g.expenses.push(exp('Asha', 500, ['Ravi']));
  assert.deepStrictEqual(L.settle(g), [{ from: 'Ravi', to: 'Asha', amount: 500 }]);
});
t('balances always add up to zero; settle payments clear everyone', () => {
  const names = ['A', 'B', 'C', 'D', 'E'];
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let run = 0; run < 300; run++) {
    const g = mk(names);
    for (let k = 0; k < 6; k++) {
      const shared = names.filter(() => rnd() > 0.4); if (!shared.length) shared.push('A');
      g.expenses.push(exp(names[Math.floor(rnd() * 5)], 1 + Math.floor(rnd() * 9999), shared));
    }
    const b = L.balances(g);
    assert.strictEqual(sum(b), 0);
    const after = Object.assign({}, b);
    const pays = L.settle(g);
    pays.forEach((p) => { assert.ok(p.amount > 0); after[p.from] += p.amount; after[p.to] -= p.amount; });
    Object.values(after).forEach((v) => assert.strictEqual(v, 0));
    assert.ok(pays.length <= names.length - 1);
  }
});
t('amount parsing', () => {
  assert.strictEqual(L.parseAmount('450').value, 450);
  assert.strictEqual(L.parseAmount(' \u20B91,250 ').value, 1250);
  ['', '   ', '0', '-5', '12.5', '12.0', 'abc', '1e3', '10000001', '0450x'].forEach((s) => assert.strictEqual(L.parseAmount(s).ok, false, 'should reject "' + s + '"'));
  assert.strictEqual(L.parseAmount('10000000').ok, true);
  assert.strictEqual(L.parseAmount('0450').value, 450);
});
t('name checks: blank, long, duplicate (any capital letters), spaces tidied', () => {
  assert.strictEqual(L.cleanName('   ', 20, []).ok, false);
  assert.strictEqual(L.cleanName('x'.repeat(21), 20, []).ok, false);
  assert.strictEqual(L.cleanName('asha', 20, ['Asha']).ok, false);
  assert.strictEqual(L.cleanName('  Meera   Rao ', 20, ['Asha']).value, 'Meera Rao');
});
t('Indian rupee format', () => {
  assert.strictEqual(L.fmt(0), '0'); assert.strictEqual(L.fmt(999), '999'); assert.strictEqual(L.fmt(1000), '1,000');
  assert.strictEqual(L.fmt(100000), '1,00,000'); assert.strictEqual(L.fmt(12345678), '1,23,45,678');
  assert.strictEqual(L.money(1200), '\u20B91,200');
});
t('cannot remove a friend who paid or shares; can remove a free one', () => {
  const g = mk(['Asha', 'Ravi', 'Dev']);
  g.expenses.push(exp('Asha', 300, ['Asha', 'Ravi']));
  assert.strictEqual(L.canRemove(g, 'Asha').ok, false);
  assert.strictEqual(L.canRemove(g, 'Ravi').ok, false);
  assert.strictEqual(L.canRemove(g, 'Dev').ok, true);
});
console.log('\n' + passed + ' passed');
