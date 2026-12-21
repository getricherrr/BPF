const test = require('node:test');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(__dirname + '/index.html', 'utf8');
// Run the exact calculation embedded in the standalone page, without its DOM bindings.
const source = html.slice(html.indexOf('function calculate('), html.indexOf('const $='));
const calculate = require('node:vm').runInNewContext(source + '\ncalculate');
const base = {balance:100, risk:2, side:'long', lev:5, entry:100, stop:97, fee:0, rr:2, slip:0};
const run = overrides => calculate({...base, ...overrides});
const close = (x,y) => assert.ok(Math.abs(x-y)<1e-9, x+' vs '+y);

test('long with no costs', () => {
  const r = run({});
  close(r.quantity, 2/3);
  close(r.target, 106);
  close(r.loss, 2);
});
test('short with no costs', () => close(run({side:'short',stop:103}).target,94));
for (const side of ['long','short']) {
  test(side+' reconciles entry and exit fees with net P&L', () => {
    const sign = side==='long' ? 1 : -1;
    const r = run({side,stop:100-sign*3,fee:0.05,slip:0.1});
    close(r.execution, sign===1 ? 96.903 : 103.103);
    const pnl = exit => r.quantity*(sign*(exit-100)-(100+exit)*0.0005);
    close(pnl(r.execution), -2);
    close(pnl(r.target), 4);
  });
}
test('leverage changes margin only for fixed size', () => {
  const a=run({}), b=run({lev:10});
  close(a.margin,2*b.margin);
  close(a.quantity,b.quantity);
  close(a.loss,b.loss);
});
test('infeasible short target is nonpositive',()=> assert.ok(run({side:'short',stop:160}).target<=0));
for (const v of [{stop:100},{side:'short',stop:99},{risk:0},{fee:100},{slip:100},{lev:0},{entry:Infinity}]) {
  test('reject '+Object.keys(v).join('/')+' '+Object.values(v).join('/'),()=>assert.throws(()=>run(v)));
}
