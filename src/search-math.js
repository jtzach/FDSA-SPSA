/* The simulated meter is the optimizer's only observation. The drawing also
   knows the underlying bowl, so learners can see how well each step worked. */
(function (root) {
  'use strict';
  function randomStream(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let n = Math.imul(state ^ (state >>> 15), 1 | state);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  function bowl(dims) {
    const target = Array.from({length: dims}, (_, i) => i % 2 ? -1.05 - (i % 3) * .12 : 1.3 - (i % 3) * .12);
    const initial = target.map((value, i) => -value * (i % 2 ? 1.15 : 1.05));
    const weights = target.map((_, i) => [.8, 1.3, .95, 1.15][i % 4]);
    return {target, initial, weights};
  }

  function gap(surface, point) {
    return point.reduce((sum, value, i) => sum + .5 * surface.weights[i] * (value - surface.target[i]) ** 2, 0);
  }

  function makeRun(method, dims, noise, seed = 41) {
    const surface = bowl(dims);
    const point = surface.initial.slice();
    return {method, surface, dims, noise, point, steps: 0, calls: 0, plan: null, previous: null,
      signs: randomStream(seed), meter: randomStream(seed ^ 0xbaac0ffe),
      history: [{point: point.slice(), calls: 0, gap: gap(surface, point)}]};
  }

  function makePlan(run) {
    const distance = .5 / (run.steps + 1) ** .101;
    const gain = .9 / (run.dims * (1 + run.steps / 8) ** .602);
    const directions = run.method === 'spsa'
      ? [Array.from({length: run.dims}, () => run.signs() < .5 ? -1 : 1)]
      : Array.from({length: run.dims}, (_, i) => Array.from({length: run.dims}, (_, j) => i === j ? 1 : 0));
    const reads = [];
    for (const direction of directions) {
      for (const sign of [1, -1]) {
        const point = run.point.map((v, i) => v + sign * distance * direction[i]);
        reads.push({point, value: null, sign});
      }
    }
    return {center: run.point.slice(), distance, gain, directions, reads, count: 0};
  }

  function prepare(run) {
    if (!run.plan) run.plan = makePlan(run);
    return run.plan;
  }

  function takeReading(run) {
    const p = prepare(run);
    if (p.count === p.reads.length) return false;
    const read = p.reads[p.count++];
    read.value = 10 + gap(run.surface, read.point) + run.noise * (2 * run.meter() - 1);
    run.calls++;
    return true;
  }

  function move(run) {
    const p = run.plan;
    if (!p || p.count !== p.reads.length) return false;
    const gradient = run.point.map((_, i) => {
      const pair = run.method === 'fdsa' ? i : 0;
      const sign = run.method === 'fdsa' ? 1 : p.directions[0][i];
      return (p.reads[2 * pair].value - p.reads[2 * pair + 1].value) / (2 * p.distance * sign);
    });
    run.point = run.point.map((v, i) => v - p.gain * gradient[i]);
    run.steps++;
    run.history.push({point: run.point.slice(), calls: run.calls, gap: gap(run.surface, run.point)});
    run.previous = p;
    run.plan = null;
    return true;
  }

  function completeStep(run) {
    while (takeReading(run)) { /* Each call is one recorded meter reading. */ }
    move(run);
  }

  function spendTo(run, budget) {
    while (run.calls < budget) {
      takeReading(run);
      if (run.plan.count === run.plan.reads.length) move(run);
    }
  }

  const api = {gap, makeRun, prepare, takeReading, move, completeStep, spendTo};
  root.OptMath = Object.assign(root.OptMath || {}, {search: api});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
