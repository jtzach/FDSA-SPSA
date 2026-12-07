(() => {
  'use strict';
  // Integrate the normal density from 0 to z by Simpson's rule.
  const density = z => Math.exp(-z*z/2) / Math.sqrt(2*Math.PI);
  function leftArea(z) {
    const step = z / 100;
    let sum = density(0) + density(z);
    for (let i = 1; i < 100; i++) sum += (i%2 ? 4 : 2) * density(i*step);
    return 0.5 + step * sum / 3;
  }
  const levels = {90:1.644854,95:1.959964,98:2.326348,99:2.575829};
  function mount(el) {
    el.innerHTML = `<h1>How long will the trip take?</h1>` + OptUI.intro([
      'Imagine trips that take <strong>20 minutes on average</strong>, with a standard deviation of 3 minutes.',
      'The shaded area shows the <strong>share of trips</strong> in a time range.',
      'Move the time limit to see how many trips finish before it.',
      'Then compare one trip with the <strong>average of several trips</strong>.'
    ], 'z = (x − μ) / σ', 'A z-score counts how many standard deviations a time is above or below the average.') + `
    <div data-normal="demo"></div>
    <div class="lesson-grid ci-normal">
      <section class="panel">
        <h2 data-normal="title"></h2>
        <figure><div data-normal="plot"></div><figcaption data-normal="caption"></figcaption></figure>
      </section>
      <section class="panel">
        <h2>What are we measuring?</h2>
        <div class="controls" role="group" aria-label="View">
        <button class="btn" data-view="below">Below a limit</button>
        <button class="btn" data-view="middle">Middle range</button>
        <button class="btn" data-view="mean">Sample mean</button></div>
        <div data-normal="cut"><label for="limit-time">Time limit</label><output for="limit-time" data-normal="limit"></output>
        <input type="range" id="limit-time" min="11" max="29" step=".1" value="24"></div>
        <div class="controls" data-normal="percent"><label for="normal-level">Central area</label>
        <select id="normal-level">${Object.keys(levels).map(v=>`<option value="${v}">${v}%</option>`).join('')}</select></div>
        <div data-normal="trips"><label for="trip-count">Trips per sample</label><output for="trip-count" data-normal="size"></output>
        <input type="range" id="trip-count" min="1" max="100" value="16"></div>
        <div aria-live="polite"><p class="normal-result" data-normal="answer"></p>
        <p data-normal="meaning"></p></div>
        <p class="normal-calc" data-normal="calc"></p>
        <button class="btn" data-normal="reset">Reset</button>
      </section>
    </div>`;
    const get = key => el.querySelector(`[data-normal="${key}"]`);
    const cut = el.querySelector('#limit-time'), size = el.querySelector('#trip-count'), level = el.querySelector('#normal-level');
    const buttons = [...el.querySelectorAll('[data-view]')];
    let mode = 'below';
    level.value = '95';
    function render() {
      const below = mode === 'below', means = mode === 'mean';
      const n = means ? Number(size.value) : 1;
      const sd = 3 / Math.sqrt(n);
      const z = below ? (Number(cut.value)-20)/3 : levels[level.value];
      const high = 20 + sd*z, low = 20 - sd*z;
      const percent = below ? (100*leftArea(z)).toFixed(2) : level.value;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.view===mode));
      get('cut').hidden = !below;
      get('percent').hidden = below;
      get('trips').hidden = !means;
      get('limit').textContent = high.toFixed(1) + ' min';
      get('size').textContent = n;
      get('title').textContent = below ? 'Finished by '+ Number(cut.value) +' minutes' :
        means ? 'Averages of '+n+(n===1?' trip':' trips') : 'The middle '+percent+'% of trips';
      get('answer').textContent = below ? percent+'%' : low.toFixed(2)+' – '+high.toFixed(2)+' min';
      get('meaning').textContent = below ? 'About '+Math.round(leftArea(z)*1000)+' of every 1,000 trips take less than '+Number(cut.value)+' minutes.' :
        means ? 'About '+percent+'% of sample averages fall here. The standard error is '+sd.toFixed(2)+' minutes.' :
        'About '+((100-percent)/2)+'% of trips are shorter and '+((100-percent)/2)+'% are longer.';
      get('calc').textContent = below ? 'z = ('+Number(cut.value)+' − 20) / 3 = '+z.toFixed(3) :
        '20 ± '+z.toFixed(3)+' × '+(means ? '(3 / √'+n+')' : '3')+' minutes';
      get('caption').textContent = below ? (Number(cut.value)===24 ?
        'The slide rounds z to 1.33 and gets 90.83%. Using 4/3 gives 90.88%.' :
        'The full curve represents all trips. The shaded area counts trips below your limit.') :
        means ? 'Here we know the true mean. For a confidence interval, center this same margin on the average you observe, assuming independent normal trips and known SD.' :
        'This range describes individual trips. Switch to Sample mean to see how averaging changes the spread.';
      const x = minutes => 272 + (minutes-20)*19;
      const y = t => 219 - 166*Math.exp(-t*t/2);
      const curve = (a,b) => Array.from({length:201},(_,i)=>{
        const t=a+(b-a)*i/200;
        return x(20+t*sd).toFixed(2)+','+y(t).toFixed(2);
      }).join(' ');
      const start = below ? -4 : -z;
      get('plot').innerHTML = `<svg viewBox="0 0 544 288" role="img" aria-label="${get('title').textContent}, ${get('answer').textContent}">
        <path d="M44 219H500" stroke="var(--muted)"/>
        <polygon points="${x(20+start*sd)},219 ${curve(start,z)} ${x(high)},219" fill="var(--teal)" opacity=".26"/>
        <polyline points="${curve(-4,4)}" stroke="var(--teal)" fill="none" stroke-width="3"/>
        <path d="M272 43V219" stroke="var(--muted)" stroke-dasharray="5 4"/>
        <g stroke="var(--orange)" stroke-width="2">${(below?[high]:[low,high]).map(v=>`<path d="M${x(v)} 219V${Math.min(184,y(z))}"/>`).join('')}</g>
        <g text-anchor="middle" fill="currentColor" font-size="17">
        <text x="272" y="28" font-weight="600">${below?'Mean 20':percent+'% in the middle'}</text>
        ${[8,11,14,17,20,23,26,29,32].map(v=>`<path d="M${x(v)} 219v6" stroke="currentColor"/><text x="${x(v)}" y="246">${v}</text>`).join('')}
        <text x="272" y="277">${means?'Average time':'Trip time'} (minutes)</text></g>
        ${below?`<text x="${x(high)}" y="${Math.min(184,y(z))-10}" fill="var(--orange)" text-anchor="middle" font-size="17" font-weight="bold">${Number(cut.value)}</text>`:''}
      </svg>`;
    }
    function set(view='below',limit=24,count=16,area=95) {
      mode=view;cut.value=limit;size.value=count;level.value=area;render();
    }
    let stage=-1;
    const demo = OptUI.demo(get('demo'), {
      onStart(){stage=-1;},
      onTick(t){
        const next=Math.floor(t/5);
        if(next===stage)return;
        stage=next;
        if(stage<4) set('below',[16,20,22,24][stage]);
        else if(stage<6) set('middle',24,1,stage===4?95:99);
        else set('mean',24,[1,4,16,64][stage-6]);
      }
    });
    for(const b of buttons) b.onclick=()=>{demo.reset();mode=b.dataset.view;render();};
    for(const input of [cut,size,level]) input.oninput=()=>{demo.reset();render();};
    get('reset').onclick=()=>{demo.reset();set();};
    render();
    return ()=>demo.destroy();
  }
  window.NormalLab={mount};
})();
