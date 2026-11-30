'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/search-math.js');
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-10, a+' and '+b);

test('A two-sided FDSA step on the quadratic uses its exact derivative', () => {
  const run = M.makeRun('fdsa', 2, 0);
  const first = M.prepare(run);
  const expected = run.point.map((v,i)=>v-first.gain*run.surface.weights[i]*(v-run.surface.target[i]));
  assert.equal(first.reads.length,4);
  assert.equal(run.calls,0);
  assert.equal(M.move(run),false);
  M.completeStep(run);
  run.point.forEach((v,i)=>near(v,expected[i]));
  assert.equal(run.calls,4);
  assert.equal(run.steps,1);
});

test('SPSA uses two independent-coordinate opposite tests at any dimension', () => {
  for (const p of [1,2,8,20]) {
    const run=M.makeRun('spsa',p,0,123);
    M.takeReading(run); M.takeReading(run);
    const plan=run.plan, vPlus=plan.reads[0].value, vMinus=plan.reads[1].value;
    for(let i=0;i<p;i++) {
      assert.ok([-1,1].includes(plan.directions[0][i]));
      near(plan.reads[0].point[i]-run.point[i],run.point[i]-plan.reads[1].point[i]);
    }
    const expected=run.point.map((v,i)=>v-plan.gain*(vPlus-vMinus)/(2*plan.distance*plan.directions[0][i]));
    M.move(run);
    run.point.forEach((v,i)=>near(v,expected[i]));
    assert.equal(run.calls,2);
  }
});

test('Equal read budgets include the unfinished FDSA rounds', () => {
  for(const p of [1,2,8,20]) for(const budget of [2,6,40,80,240]) {
    for(const method of ['fdsa','spsa']) {
      const run=M.makeRun(method,p,1.5);
      M.spendTo(run,budget);
      assert.equal(run.calls,budget);
      const cost=method==='fdsa'?2*p:2;
      assert.equal(run.steps,Math.floor(budget/cost));
      assert.equal(run.plan?.count||0,budget%cost);
      assert.ok(Number.isFinite(M.gap(run.surface,run.point)));
    }
  }
});

test('Replaying a seed is deterministic, and one noiseless knob gives matching paths', () => {
  const a=M.makeRun('spsa',1,0,7),b=M.makeRun('fdsa',1,0,7);
  M.spendTo(a,80); M.spendTo(b,80);
  a.history.forEach((v,i)=>near(v.point[0],b.history[i].point[0]));
  const c=M.makeRun('spsa',8,1.5,41),d=M.makeRun('spsa',8,1.5,41);
  M.spendTo(c,72);M.spendTo(d,72);
  assert.deepEqual(c.history,d.history);
});
