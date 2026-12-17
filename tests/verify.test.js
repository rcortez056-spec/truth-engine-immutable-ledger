// Loads the ledger logic straight out of the demo page and tampers with it.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'truth_engine_immutable_ledger.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const js = scripts[scripts.length - 1][1];
const core = js.slice(js.indexOf('const ledger = []'), js.indexOf('function renderLedger'));

function fresh() {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(core + '\nthis.api = { ledger, logState, verifyLedger, hash: generateHash };', ctx);
  const api = ctx.api;
  for (let t = 0; t < 4; t++) {
    api.logState('TX-' + t, 'RECEIVED', 'a');
    api.logState('TX-' + t, 'LOCKED', 'b', { k: t });
    api.logState('TX-' + t, 'SUCCESS', 'c');
  }
  return api;
}

const cases = [
  ['untouched ledger is valid', () => {}, true],
  ['edit state (middle entry)', l => { l.ledger[4].state = 'SUCCESS'; }, false],
  ['edit state (last entry of a transaction)', l => { l.ledger[5].state = 'ERROR'; }, false],
  ['edit action text', l => { l.ledger[4].action = 'tampered'; }, false],
  ['edit metadata', l => { l.ledger[4].metadata = { x: 1 }; }, false],
  ['edit timestamp', l => { l.ledger[4].timestamp = '00:00:00.000'; }, false],
  ['edit entryHash', l => { l.ledger[4].entryHash = '0xDEAD'; }, false],
  ['edit state and fix only the entry hash (checksum left stale)', l => {
    const e = l.ledger[4]; e.state = 'SUCCESS';
    e.entryHash = l.hash({ txId: e.txId, timestamp: e.timestamp, state: e.state, previousHash: e.previousHash });
  }, false],
  ['delete a middle entry', l => { l.ledger.splice(4, 1); }, false],
  ['swap two entries', l => { [l.ledger[4], l.ledger[8]] = [l.ledger[8], l.ledger[4]]; }, false],
  ['change previousHash of a later entry', l => { l.ledger[4].previousHash = 'GENESIS'; }, false],
];

let failed = 0;
for (const [name, tamper, expectValid] of cases) {
  const l = fresh();
  tamper(l);
  const r = l.verifyLedger();
  const ok = r.valid === expectValid;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (r.valid ? '' : ` -> ${r.reason}`));
  if (!ok) failed++;
}

// Known limit, stated in the README: dropping the final entry of a transaction
// leaves a shorter but internally consistent chain.
const l = fresh();
l.ledger.pop();
assert.strictEqual(l.verifyLedger().valid, true, 'documented limit changed: update the README');
console.log('LIMIT dropping the last entry of a transaction is not detected (documented)');

if (failed) { console.error(failed + ' check(s) failed'); process.exit(1); }
console.log('all checks passed');
