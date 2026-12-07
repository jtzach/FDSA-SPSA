(function () {
  'use strict';
  const target = 50000;
  const z = {90: 1.644854, 95: 1.959964, 98: 2.326348, 99: 2.575829};
  const money = value => '€' + Math.round(value).toLocaleString('en-US');
  const short = value => '€' + +(value / 1000).toFixed(1) + 'k';

  // Reuse the first n people in each survey so students can change one setting at a time.
  function survey(id, n) {
    let seed = (90 + Math.imul(id, 2654435761)) >>> 0;
    function uniform() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed + 0.5) / 4294967296;
    }
    let mean = 0, sumSquares = 0;
    // Two exponential amounts plus a base income. The population mean is €50,000.
    for (let j = 1; j <= n; j++) {
      const income = 20000 - 15000 * Math.log(uniform() * uniform());
      const diff = income - mean;
      mean += diff / j;
      sumSquares += diff * (income - mean);
    }
    const sd = n === 1 ? 0 : Math.sqrt(sumSquares / (n - 1));
    return {mean, sd, se: sd / Math.sqrt(n)};
  }

  function intervalChart(rows, level) {
    const latest = rows.slice(-20);
    const extent = Math.max(20000, ...latest.map(row => Math.abs(row.mean - target) + z[level] * row.se));
    const span = Math.ceil(extent / 5000) * 5000;
    const x = v => 250 + (v - target) * 211 / span;
    const marks = latest.reverse().map(({mean, se}, i) => {
      const margin = z[level] * se;
      const hit = Math.abs(mean - target) <= margin;
      const y = 38 + i * 12;
      const left = x(mean - margin), right = x(mean + margin);
      return `<g stroke="var(--${hit ? 'teal' : 'orange'})" stroke-width="${i ? 2 : 3}" fill="var(--${hit ? 'teal' : 'orange'})">
        <title>Survey ${rows.length - i} · ${money(mean - margin)} to ${money(mean + margin)} · ${hit ? 'covers' : 'misses'} ${money(target)}</title>
        <path d="M${left} ${y}H${right}M${left} ${y-3}v6M${right} ${y-3}v6" fill="none"/>
        <circle cx="${x(mean)}" cy="${y}" r="${i ? 3 : 4.5}" stroke="var(--panel)" stroke-width="1"/>
        ${hit ? '' : `<path d="M476 ${y-3}l6 6m-6 0 6-6"/>`}
      </g>`;
    }).join('');
    return `<svg viewBox="0 0 500 301" role="img" aria-label="The latest ${latest.length} intervals. Dots are survey averages. A cross marks each miss.">
      <rect x="5" y="31" width="489" height="14" rx="4" fill="var(--soft)"/>
      <path d="M39 28v247h422V28M144.5 28v247M355.5 28v247" fill="none" stroke="var(--grid)"/>
      <path d="M250 23v253" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3"/>
      <g text-anchor="middle" fill="currentColor" font-size="15"><text x="250" y="16" font-weight="650">True mean · €50,000</text>
      ${[-1, 0, 1].map(i => `<text x="${250+211*i}" y="295">${short(target + i*span)}</text>`).join('')}</g>
      ${marks}</svg>`;
  }

  function histogram(n) {
    const spread = 15000 * Math.sqrt(2 / n);
    const left = n === 1 ? 0 : target - 4 * spread;
    const right = n === 1 ? 160000 : target + 4 * spread;
    const bins = Array(40).fill(0);
    const fraction = value => (value - left) / (right - left);
    for (let i = 0; i < 3000; i++) {
      const index = Math.floor(fraction(survey(1000000 + i, n).mean) * bins.length);
      if (index >= 0 && index < bins.length) bins[index]++;
    }
    const peak = Math.max(...bins);
    const center = 35 + 380 * fraction(target);
    const bars = bins.map((count, i) => {
      const h = count / peak * 88;
      return `<rect x="${35+9.5*i}" y="${100-h}" width="8.5" height="${h}" rx="1" />`;
    }).join('');
    return `<svg viewBox="0 0 450 130" role="img" aria-label="${n === 1 ? 'Individual incomes have a long right tail' : 'The distribution of sample means is roughly bell-shaped around €50,000'}">
      <g fill="var(--teal)" opacity=".8">${bars}</g>
      <path d="M35 100H415" stroke="var(--line)"/><path d="M${center} 4V101" stroke="currentColor" stroke-dasharray="4 3" stroke-width="1.8"/>
      <g text-anchor="middle" fill="currentColor" font-size="15"><text x="35" y="121">${short(left)}</text><text x="${center}" y="121">€50k</text><text x="415" y="121">${short(right)}</text></g></svg>`;
  }

  function mount(el) {
    el.innerHTML = `<div class="cov-lab">
      <h1>Will the interval catch the mean?</h1>
      ${OptUI.intro([
        'Imagine a city like Munich where the <strong>average income is €50,000</strong>.',
        'Each survey asks a random group of people what they earn.',
        'The <strong>dot</strong> is their average, and the <strong>line</strong> is its confidence interval.',
        'At 95% confidence, about 95 in 100 lines should cross the true mean over many surveys.'
      ], 'Interval ≈ x̄ ± z × s / √n', 'Start at the sample average x̄. Go z standard errors in each direction. At 95%, z ≈ 1.96.')}
      <div data-cov="demo"></div>
      <div class="lesson-grid cov-grid">
        <section class="panel">
          <div class="panel-head"><h2>One line per survey</h2><span class="cov-small" data-cov="shown"></span></div>
          <figure data-cov="chart"></figure>
          <div class="cov-key"><span>● Covers €50,000</span><span>× Misses €50,000</span></div>
          <p class="cov-small" data-cov="last"></p>
        </section>
        <section class="panel cov-actions">
          <h2>Run the survey</h2>
          <div class="cov-settings">
            <label>People per survey<select data-cov="n">${[50,100,200,400].map(n=>`<option>${n}</option>`).join('')}</select></label>
            <label>Confidence<select data-cov="level">${Object.keys(z).map(l=>`<option value="${l}">${l}%</option>`).join('')}</select></label>
          </div>
          <div class="controls">
            <button class="btn primary" type="button" data-cov="one">Add a survey</button>
            <button class="btn" type="button" data-cov="many">Add 100</button>
            <button class="btn" type="button" data-cov="reset">Reset</button>
          </div>
          <div class="cov-score" role="status"><strong data-cov="count"></strong><span data-cov="rate"></span></div>
          <p data-cov="hint"></p>
          <details class="cov-details"><summary>Work out the newest interval</summary><div data-cov="work"></div></details>
        </section>
      </div>
      <section class="panel cov-clt">
        <h2>Why do averages bunch together?</h2>
        <p>A few very high incomes stretch the first chart to the right. Average a group and those extremes have less influence. The <strong>central limit theorem</strong> explains why the averages form a bell as the group grows.</p>
        <div class="lesson-grid">
          <figure><h3>One person at a time</h3>${histogram(1)}<figcaption>Standard deviation (SD) measures how much incomes vary. Here it’s about <strong>€21,213</strong>.</figcaption></figure>
          <figure><h3 data-cov="meansTitle"></h3><div data-cov="means"></div><figcaption data-cov="se"></figcaption></figure>
        </div>
        <p class="cov-small">Each chart shows 3,000 simulated draws in its own range. Taller bars mean more draws. The second chart zooms in on €50,000.</p>
        <details class="cov-details"><summary>How do we estimate the average and the spread?</summary>
          <p>Add all the incomes and divide by the number of people. This sample mean is an <strong>unbiased estimator</strong> of the population mean. Across random samples, its expected value is the true mean.</p>
          <p>For the sample variance, square each distance from the sample mean, add them up and divide by n − 1. That correction makes the variance estimate unbiased for independent draws from the same population.</p>
          <div class="intro-formula">x̄ = Σxᵢ / n &nbsp; · &nbsp; s² = Σ(xᵢ − x̄)² / (n − 1) &nbsp; · &nbsp; Var(x̄) = σ² / n</div>
        </details>
        <details class="cov-details"><summary>What changes with a small sample?</summary>
          <p>For independent observations from a normal population with unknown spread, use <strong>Student’s t</strong> with n − 1 degrees of freedom. Estimating the spread adds uncertainty, so the interval is wider.</p>
          <p>With 12 observations, the 95% multiplier is 2.201. As the sample grows it approaches 1.96. Strongly skewed data, like these incomes, can make small-sample intervals unreliable.</p>
          <div class="intro-formula">95% interval for 12 observations = x̄ ± 2.201 × s / √12</div>
        </details>
        <details class="cov-details"><summary>What if we only ask in a wealthy district?</summary>
          <p>A larger survey could still give too high an answer. A narrow interval can hide <strong>sampling bias</strong>. For a simple random sample, give every resident the same chance of being picked.</p>
          <p>For a <strong>stratified sample</strong>, randomly choose people from every district and weight the district averages by population. A <strong>cluster sample</strong> might pick whole city blocks at random. A <strong>systematic sample</strong> might choose every tenth name after a random start. The interval here assumes independent random draws.</p>
        </details>
      </section>
    </div>`;
    const get = name => el.querySelector(`[data-cov="${name}"]`);
    const size = get('n'), confidence = get('level');
    let rows = [], lastN = 0;
    function render(total, hint) {
      const n = Number(size.value), level = Number(confidence.value);
      if (lastN !== n) {
        rows = [];
        lastN = n;
        get('meansTitle').textContent = 'Averages of ' + n + ' people';
        get('means').innerHTML = histogram(n);
        get('se').innerHTML = `Standard error (SE) measures how much averages vary. Here it’s about <strong>${money(15000 * Math.sqrt(2/n))}</strong>, the population SD divided by √${n}.`;
      }
      if (total < rows.length) rows.length = total;
      while (rows.length < total) rows.push(survey(rows.length, n));
      const hits = rows.filter(row => Math.abs(row.mean - target) <= z[level] * row.se).length;
      get('chart').innerHTML = intervalChart(rows, level);
      get('shown').textContent = 'Newest first · ' + Math.min(total,20) + ' shown';
      get('count').textContent = `${hits} of ${total}`;
      get('rate').textContent = `cover €50,000 (${+(100 * hits / total).toFixed(1)}%)`;
      const {mean, sd, se} = rows.at(-1), margin = z[level] * se;
      get('last').textContent = `Newest survey · ${money(mean)} average · ${money(mean-margin)} to ${money(mean+margin)}`;
      get('work').innerHTML = `<p>Sample SD = ${money(sd)}. Divide by √${n} to estimate the standard error, ${money(se)}.</p>
        <p>Margin ≈ ${z[level].toFixed(3)} × ${money(se)} ≈ <strong>${money(margin)}</strong>.</p>
        <p>${money(mean)} ± ${money(margin)} gives <strong>${money(mean-margin)} to ${money(mean+margin)}</strong> after rounding.</p>
        <p>We use the unrounded values and a large-sample approximation. A single interval either covers €50,000 or misses it. The confidence level describes the method over many surveys.</p>`;
      get('hint').textContent = hint || `The true mean stays put. The newest interval ${Math.abs(mean-target) <= margin ? 'covers it' : 'misses it'}. The count includes all ${total} surveys.`;
    }
    function start(total) {
      size.value = '100';
      confidence.value = '95';
      render(total, total === 1 ? 'One group, one average. Does the line reach €50,000?' : 'Change confidence to 99%. Watch the lines grow while the dots stay put.');
    }
    const scenes = [
      [5, 20, 100, 95, 'Each new group puts its dot in a different place. The true average stays put.'],
      [14, 100, 100, 95, 'A cross marks a miss. Count every survey, including the ones that scroll out of view.'],
      [23, 100, 100, 99, 'Same people, wider lines. Higher confidence catches more of the misses.'],
      [30, 100, 100, 95, 'Back at 95%. Look at the length of the lines before we ask more people.'],
      [35, 100, 400, 95, 'Four times as many people per survey roughly halves the margin of error.'],
      [40, 1000, 400, 95, 'Across many surveys, the share of lines covering €50,000 settles near 95%.']
    ];
    let scene = 0;
    const demo = OptUI.demo(get('demo'), {
      onStart() { scene = 0; start(1); },
      onTick(time) {
        while (scene < scenes.length && time >= scenes[scene][0]) {
          const [at, total, n, level, hint] = scenes[scene];
          const progress = Math.min(1, (time - at) / (scene === 0 ? 7 : 3));
          const before = scene ? scenes[scene-1][1] : 1;
          const count = Math.round(before + progress * (total - before));
          if (count !== rows.length || +size.value !== n || +confidence.value !== level) {
            size.value = String(n);
            confidence.value = String(level);
            render(count, hint);
          }
          if (progress < 1) break;
          scene++;
        }
      }
    });
    get('one').onclick = () => { demo.reset(); render(rows.length + 1); };
    get('many').onclick = () => { demo.reset(); render(rows.length + 100); };
    get('reset').onclick = () => { demo.reset(); start(20); };
    size.onchange = () => { demo.reset(); render(rows.length, 'More people usually give a narrower interval. Compare the spread of the averages below.'); };
    confidence.onchange = () => { demo.reset(); render(rows.length, 'Same people, same dots. Higher confidence makes the lines wider.'); };
    start(20);
    return () => demo.destroy();
  }
  window.CoverageLab = {mount};
})();
