(function () {
  'use strict';
  const trips = [[24,2],[24.3,3],[25.1,4],[26.3,6],[27.2,5],[27.9,4],[28.5,3],[29.2,3],[32.3,2]];
  const pilotN = trips.reduce((n,[,count]) => n + count, 0);
  const mean = trips.reduce((sum,[x,count]) => sum + count * x, 0) / pilotN;
  const sd = Math.sqrt(trips.reduce((sum,[x,count]) => sum + count * (x - mean) ** 2, 0) / (pilotN - 1));
  const modes = [['Car',40], ['Bus',35], ['Metro',25]];
  const critical = {90:1.645, 95:1.96, 98:2.326, 99:2.576};
  const fmt = n => n.toLocaleString('en-US');

  function mount(el) {
    const intro = window.OptUI.intro([
      'How many trips should we time to know the <strong>average journey</strong> within half a minute?',
      'Start with <strong>32 trips</strong> and use their spread to plan the next survey.',
      'Drag the sample size until the whole line fits inside the shaded band.',
      'Switch to <strong>commuters</strong> to try the same idea with percentages.'
    ], 'n = (z × s / e)²', 'For an average, use the pilot spread s and the target margin e. The confidence level sets z. Always round the sample size up.');
    el.innerHTML = `<div class="plan">
      <h1>How many are enough?</h1>${intro}
      <div data-plan="demo"></div>
      <div class="plan-switch controls" role="group" aria-label="Choose an exercise">
        <button class="btn" data-plan="trips">Travel time</button>
        <button class="btn" data-plan="modes">Commuters</button>
      </div>
      <div class="lesson-grid">
        <section class="panel plan-picture">
          <h2 data-plan="title"></h2>
          <p class="plan-caption" data-plan="caption"></p>
          <figure data-plan="plot" aria-label="Projected intervals and target margins"></figure>
          <div class="plan-legend"><span><i></i>Target band</span><span><b></b>Estimated interval</span></div>
          <p class="plan-message" role="status" data-plan="message"></p>
        </section>
        <section class="panel plan-controls">
          <div class="panel-head"><h2>Plan your sample</h2><button class="btn" data-plan="reset">Reset</button></div>
          <label><span><span data-plan="unit"></span><output data-plan="sizeValue"></output></span>
            <input type="range" data-plan="size" aria-label="Total sample size"></label>
          <label><span>Target margin<output data-plan="targetValue"></output></span>
            <input type="range" data-plan="target" aria-label="Target margin"></label>
          <label class="plan-choice">Confidence
            <select data-plan="level">${Object.keys(critical).map(l => `<option value="${l}">${l}%</option>`).join('')}</select>
          </label>
          <label class="plan-choice">Population
            <select data-plan="population"><option value="0">Open-ended</option><option value="500">500</option><option value="1000">1,000</option><option value="5000">5,000</option></select>
          </label>
          <div class="plan-result"><div data-plan="result"></div>
            <button class="btn primary" data-plan="fit">Use this size</button>
          </div>
        </section>
      </div>
      <details class="plan-work panel"><summary>See the pilot data and calculation</summary><div data-plan="work"></div></details>
    </div>`;
    const get = name => el.querySelector(`[data-plan="${name}"]`);
    const equation = el.querySelector('.intro-equation');
    const gloss = el.querySelector('.intro-gloss');
    const meanGloss = gloss.textContent;
    let survey, start, needed, planned, target, level, population;

    function setup(isSurvey) {
      survey = isSurvey;
      start = survey ? 100 : pilotN;
      planned = start;
      target = survey ? 2 : 0.5;
      level = 95;
      population = 0;
      get('trips').setAttribute('aria-pressed', String(!survey));
      get('modes').setAttribute('aria-pressed', String(survey));
      get('title').textContent = survey ? 'How do people travel?' : 'Average trip time';
      get('caption').textContent = survey
        ? '100 commuters chose car, bus or metro. Each line shows a separate interval for one share.'
        : 'The 32 trips averaged 27.01 minutes. The dot marks that average. The line shows the uncertainty around it.';
      get('unit').textContent = survey ? 'Total commuters' : 'Total trips';
      Object.assign(get('target'), survey ? {min:1,max:10,step:0.5} : {min:0.1,max:1,step:0.05});
      equation.textContent = survey ? 'n = (z / e)² × p(1 − p)' : 'n = (z × s / e)²';
      gloss.textContent = survey
        ? 'Use fractions for the share p and margin e. Two percentage points means e = 0.02. Round up each result and take the largest.'
        : meanGloss;
    }

    function render(cue) {
      const z = critical[level];
      const unit = survey ? ' pp' : ' min';
      const subject = survey ? 'commuters' : 'trips';
      const correction = population ? Math.sqrt(1 - planned / population) : 1;
      const rows = (survey ? modes : [['Mean',mean]]).map(([name,center]) => {
        const spread = survey ? Math.sqrt(center * (100 - center)) : sd;
        const margin = z * spread / Math.sqrt(planned) * correction;
        const raw = (z * spread / target) ** 2;
        const required = Math.ceil(population ? raw / (1 + raw / population) : raw);
        return {name,center,margin,raw,required};
      });
      needed = Math.max(...rows.map(r => r.required));
      const maxN = population || Math.max(planned, survey ? 3000 : 160, Math.ceil(needed * 1.2));
      Object.assign(get('size'), {min:start,max:maxN,value:planned});
      get('level').value = level;
      get('target').value = target;
      get('population').value = population;
      get('sizeValue').textContent = fmt(planned);
      get('targetValue').textContent = '±' + target + (survey ? ' percentage points' : ' min');
      const half = survey ? 14 : 1.1;
      const label = n => n.toFixed(2) + (survey ? '%' : ' min');
      const band = width => `width:${100 * width / half}%`;
      get('plot').innerHTML = rows.map(({name,center,margin,required}) => {
        const fits = planned >= required;
        const digits = Math.abs(margin - target) < 0.005 && margin !== 0 ? 4 : 2;
        return `<div class="plan-row ${fits ? 'fits' : ''}">
          <div class="plan-pair"><strong>${name} · ${label(center)}</strong><span>±${margin.toFixed(digits)}${unit}</span></div>
          <div class="plan-axis" aria-hidden="true"><i style="${band(target)}"></i><b style="${band(margin)}"></b></div>
          <div class="plan-pair plan-numbers"><span>${label(center-margin)} – ${label(center+margin)}</span><span>${fits ? 'Fits' : 'Too wide'}</span></div>
        </div>`;
      }).join('');
      get('result').innerHTML = `<strong>${fmt(needed)} ${subject}</strong><span>${needed > start ? fmt(needed-start) + ' more than the pilot' : 'Pilot already large enough'}</span>`;
      get('fit').disabled = planned === Math.max(start, needed);
      const gap = needed - planned;
      get('message').textContent = cue || (gap > 0
        ? `Add ${fmt(gap)} more ${gap === 1 ? (survey ? 'commuter' : 'trip') : subject} to meet the target.`
        : `The ${level}% ${survey ? 'intervals fit' : 'interval fits'} inside the target band.`) +
        (survey ? ' Each margin is in percentage points (pp).' : ' The plan assumes a similar spread in future trips.');
      const pilot = survey
        ? '40 chose car, 35 bus and 25 metro. For each share, multiply its estimated standard error by z.'
        : `<table><thead><tr><th>Minutes</th><th>Trips</th></tr></thead><tbody>${trips.map(([time,count])=>`<tr><td>${time.toFixed(1)}</td><td>${count}</td></tr>`).join('')}</tbody></table>
          <p>864.4 minutes ÷ 32 trips = 27.0125 minutes. The sample standard deviation is 2.1109 minutes. Divide it by √32 for a standard error of 0.373 minutes.</p>`;
      get('work').innerHTML = `<div>${pilot}</div><div>
        <p>For ${level}% confidence, z = ${z}. ${population ? 'We sample without replacement from a fixed group of ' + fmt(population) + '. The lecture uses the correction √(1 − n/N) for the standard error. Divide the initial size n₀ by (1 + n₀/N) before rounding up.' : 'We treat the population as very large.'}</p>
        <div class="plan-equations">${rows.map(r => `<div>${r.name} · ${survey ? `(${z} / ${target/100})² × ${r.center/100} × ${(100-r.center)/100}` : `(${z} × 2.1109 / ${target})²`} ≈ ${r.raw.toFixed(2)} → ${fmt(r.required)} ${subject}</div>`).join('')}</div>
        <p>${survey ? 'One survey measures all three shares. Use the largest required size. The confidence level applies to each share separately. Joint coverage would need a different calculation.' : 'These are normal approximations. With the pilot’s 31 degrees of freedom, the 95% t multiplier is about 2.04. Using that fixed multiplier for a half-minute margin gives 75 trips.'}</p>
        <p>These projections hold the pilot estimates fixed. New observations can change them. The original pilot can count toward the total if sampled the same way.</p>
      </div>`;
    }

    const player = window.OptUI.demo(get('demo'), {
      onStart() { setup(false); },
      onTick(t, previous) {
        if (Math.floor(t * 4) === Math.floor(previous * 4)) return;
        const progress = (from, to) => Math.max(0,Math.min(1,(t - from) / (to - from)));
        if (t < 23) {
          planned = Math.round(32 + 37 * progress(5,12));
          target = t < 16 ? 0.5 : 0.25;
          render(t < 5 ? 'With 32 trips, the line sticks out on both sides. We want a margin of only half a minute.'
            : t < 12 ? 'Add trips. Watch the line get shorter as our estimate becomes more precise.'
            : t < 16 ? 'At 69 trips the line fits. That means 37 more trips than the pilot.'
            : 'Halve the target margin. Now we need about four times as many trips.');
        } else {
          if (!survey) setup(true);
          planned = Math.round(100 + 2205 * progress(28,39));
          render(t < 28 ? 'Now ask 100 commuters how they travel. We want each share within two percentage points.'
            : t < 39 ? 'All three lines shrink together. The car share needs the largest sample.'
            : 'One survey of 2,305 commuters meets all three individual targets. Each person answers once.');
        }
      }
    });
    const change = action => { player.reset(); action(); render(); };
    get('trips').onclick = () => change(() => setup(false));
    get('modes').onclick = () => change(() => setup(true));
    get('reset').onclick = () => change(() => setup(survey));
    get('fit').onclick = () => change(() => { planned = Math.max(start,needed); });
    get('size').oninput = event => change(() => { planned = Number(event.target.value); });
    get('target').oninput = event => change(() => { target = Number(event.target.value); });
    get('level').onchange = event => change(() => { level = Number(event.target.value); });
    get('population').onchange = event => change(() => {
      population = Number(event.target.value);
      if (population) planned = Math.min(planned,population);
    });
    setup(false);
    render();
    return () => player.destroy();
  }
  window.PlannerLab = {mount};
})();
