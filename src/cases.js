(() => {
  'use strict';
  const levels = {90:1.644854, 95:1.959964, 98:2.326348, 99:2.575829, 99.73:3};
  const cases = [
    {
      label:'Travel time', title:'Did the new lights save time?',
      intro:[
        'Drivers took <strong>22.6 minutes</strong> on average before the traffic lights changed.',
        'A different group took <strong>21.2 minutes</strong> afterward.',
        'Subtract the second average from the first to find the <strong>time saved</strong>.',
        'Move the second average and watch when the range of plausible savings touches zero.'
      ],
      formula:'SE = √(s₁² / n₁ + s₂² / n₂)',
      gloss:'Each group adds some uncertainty. For two independent groups, use the difference in means ± z × SE.',
      slider:'Average after the change', min:20, max:24, step:0.1, initial:21.2,
      display:value=>value.toFixed(1)+' min', measure:'Minutes saved', unit:' min', digits:2
    },
    {
      label:'Bicycle ownership', title:'How many people own a bike?',
      intro:[
        'We asked <strong>100 people</strong> if they owned a bicycle.',
        'Each dot is one person and each filled dot means <strong>yes</strong>.',
        'The sample gives us an estimate of the share of all people who own a bike.',
        'The interval shows how much uncertainty comes with asking just one sample.'
      ],
      formula:'SE = √[p̂ (1 − p̂) / n]',
      gloss:'Divide the yes votes by the sample size n to get p̂. The approximate interval is p̂ ± z × SE.',
      slider:'Bike owners out of 100', min:20, max:80, step:1, initial:50,
      display:value=>value+' people', measure:'Share who own a bike', unit:'%', digits:1
    },
    {
      label:'Free public transport', title:'Who wants free public transport?',
      intro:[
        'We asked <strong>605 transit riders</strong> and <strong>195 car users</strong> if public transport should be free.',
        'Compare the share who said yes in each group.',
        'Subtract the car users’ share from the riders’ share to get the <strong>gap in percentage points</strong>.',
        'If the interval includes zero, equal support is plausible.'
      ],
      formula:'SE = √[p̂₁ (1 − p̂₁) / n₁ + p̂₂ (1 − p̂₂) / n₂]',
      gloss:'For two independent samples, estimate uncertainty using each group’s own share. The interval is the gap ± z × SE.',
      slider:'Car users saying yes out of 195', min:30, max:165, step:1, initial:41,
      display:value=>value+' people', measure:'Support gap in percentage points', unit:' pp', digits:1
    }
  ];

  const fix = (value, digits) => value.toFixed(digits).replace('-', '−');
  function bar(name, caption, width, value) {
    return `<div class="case-bar"><div><strong>${name}</strong><b>${value}</b></div>
      <div class="case-track"><i style="width:${width}%"></i></div><small>${caption}</small></div>`;
  }
  function calculate(index, x, z) {
    if (index === 0) {
      return {
        estimate:22.6-x, se:Math.sqrt(2.1**2/50 + 1.8**2/60),
        sample:bar('Before','50 trips · standard deviation 2.1 min',22.6/25*100,'22.6 min')+
          bar('After','60 trips · standard deviation 1.8 min',x/25*100,x.toFixed(1)+' min'),
        arithmetic:`22.6 − ${x.toFixed(1)} = ${fix(22.6-x,2)} min<br>SE = √(2.1² / 50 + 1.8² / 60) ≈ 0.377 min`,
        note:'The interval describes the change in average travel time. Other changes, such as roadworks ending, could also affect the result.',
        lower:'Trips appear to take longer.', higher:'Trips appear to be faster.', overlap:'The data are consistent with no change in average time.'
      };
    }
    if (index === 1) {
      const p = x/100;
      return {
        estimate:x, se:100*Math.sqrt(p*(1-p)/100),
        sample:`<div class="case-dots" aria-hidden="true">${Array.from({length:100},(_,i)=>i<x?'<i class="yes"></i>':'<i></i>').join('')}</div>
          <div class="case-key"><strong>● ${x} owners</strong><span>○ ${100-x} without a bike</span></div>`,
        arithmetic:`p̂ = ${x} / 100 = ${p.toFixed(2)}<br>SE = √(${p.toFixed(2)} × ${(1-p).toFixed(2)} / 100) ≈ ${Math.sqrt(p*(1-p)/100).toFixed(4)}, or ${(100*Math.sqrt(p*(1-p)/100)).toFixed(3)} percentage points`,
        note:'This normal approximation works well here because the random sample has plenty of both yes and no answers.',
        lower:'The interval suggests fewer than half own a bike.', higher:'The interval suggests more than half own a bike.', overlap:'Half the population could plausibly own a bike.'
      };
    }
    const a = 351/605, b = x/195, pooled = (351+x)/800;
    const nullSE = Math.sqrt(pooled*(1-pooled)*(1/605+1/195));
    const score = (a-b)/nullSE;
    return {
      estimate:100*(a-b), se:100*Math.sqrt(a*(1-a)/605+b*(1-b)/195),
      sample:bar('Transit riders','351 of 605 said yes',a*100,(100*a).toFixed(1)+'%')+
        bar('Car users',x+' of 195 said yes',b*100,(100*b).toFixed(1)+'%'),
      arithmetic:`Gap = 100 × (351 / 605 − ${x} / 195) ≈ ${fix(100*(a-b),1)} percentage points`,
      note:`<strong>Testing equal support.</strong> Under that assumption, pool the two groups. The shared estimate is ${351+x} / 800 = ${(pooled*100).toFixed(2)}%. The pooled SE is √[p̂(1 − p̂)(1/605 + 1/195)] ≈ ${(100*nullSE).toFixed(2)} percentage points. The absolute z-score is ${Math.abs(score).toFixed(3)}, ${Math.abs(score)>z?'above':'at or below'} the cutoff of ${z.toFixed(3)}. The two-sided test ${Math.abs(score)>z?'finds a significant difference.':'does not establish a difference.'} The interval above uses separate shares, so borderline results can differ.`,
      lower:'Support appears higher among car users.', higher:'Support appears higher among transit riders.', overlap:'Equal support is plausible in this interval.'
    };
  }
  function mount(el) {
    el.innerHTML = `<div class="case-lab">
      <div class="controls case-tabs" role="group" aria-label="Lecture example">
        ${cases.map((item,i)=>`<button class="btn" data-case-id="${i}" type="button">${item.label}</button>`).join('')}
      </div>
      <h1></h1><div data-case="intro"></div>
      <div data-case="demo"></div>
      <div class="lesson-grid">
        <section class="panel">
          <div class="panel-head"><h2>Survey results</h2><button class="btn" data-case="reset" type="button">Reset</button></div>
          <div data-case="sample"></div>
          <div class="case-settings">
            <div><label for="case-value" data-case="label"></label><output for="case-value" data-case="value"></output></div>
            <input id="case-value" type="range">
            <div><label for="case-level">Confidence level</label><select id="case-level">${Object.keys(levels).map(l=>`<option value="${l}">${l}%</option>`).join('')}</select></div>
          </div>
        </section>
        <section class="panel">
          <h2 data-case="measure"></h2>
          <div data-case="result" aria-live="polite" aria-atomic="true"></div>
          <details class="case-work"><summary>Show the calculation</summary><div data-case="work"></div></details>
        </section>
      </div>
    </div>`;
    const get = key=>el.querySelector(`[data-case="${key}"]`);
    const slider = el.querySelector('#case-value'), level = el.querySelector('#case-level');
    const buttons = [...el.querySelectorAll('[data-case-id]')];
    let index, x;
    function render() {
      const item = cases[index], z = levels[level.value];
      x = Number(slider.value);
      const data = calculate(index,x,z);
      const error = z*data.se, low = data.estimate-error, high = data.estimate+error;
      const ref = index===1 ? 50 : 0;
      const domain = index===1 ? 50 : index===0 ? 4 : 60;
      const position = value=>50 + 46*(value-ref)/domain;
      const fmt = v=>fix(v,item.digits)+item.unit;
      const tick = v=>fix(v,0)+item.unit;
      const message = low>ref ? data.higher : high<ref ? data.lower : data.overlap;
      const reference = index===1 ? '50% · half' : '0 · no difference';
      get('sample').innerHTML = data.sample;
      get('value').textContent = item.display(x);
      slider.setAttribute('aria-valuetext',item.display(x));
      get('result').innerHTML = `<div class="case-range"><strong>${fmt(low)} to ${fmt(high)}</strong><span>${level.value}% confidence interval</span></div>
        <div class="case-axis" aria-hidden="true">
          <span class="case-ref">${reference}</span>
          <div class="case-line" style="left:${position(low)}%;width:${position(high)-position(low)}%"><b></b></div>
          <div class="case-extents"><span>${tick(ref-domain)}</span><span>${tick(ref+domain)}</span></div>
        </div>
        <p class="case-point">● Estimate <strong>${fmt(data.estimate)}</strong> ± ${fix(error,item.digits)}${index===1?' percentage points':item.unit}</p>
        <p class="case-conclusion">${message}</p>`;
      get('work').innerHTML = `<p>${data.arithmetic}</p>
        <p>Margin of error ≈ ${z.toFixed(3)} × ${data.se.toFixed(3)} ≈ ${error.toFixed(2)} ${index===0?'minutes':'percentage points'}.</p>
        <p>${data.note}</p>`;
    }
    function select(i) {
      index = i;
      const item = cases[i];
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      el.querySelector('h1').textContent = item.title;
      el.querySelector('.panel h2').textContent = i===0?'Measured trips':'Survey results';
      get('intro').innerHTML = window.OptUI.intro(item.intro,item.formula,item.gloss);
      get('label').textContent = item.slider;
      get('measure').textContent = item.measure;
      el.querySelector('.case-work').open = false;
      Object.assign(slider,{min:item.min,max:item.max,step:item.step,value:item.initial});
      level.value = '95';
      render();
    }
    const demo = window.OptUI.demo(get('demo'),{
      onStart(){ select(index); },
      onTick(t,previous) {
        const item = cases[index];
        const target = [22.6,70,113][index];
        const fraction = t<7?0:t<16?(t-7)/9:t<29?1:t<38?(38-t)/9:0;
        const confidence = t<4?'95':t<20?'99.73':t<27?'90':'95';
        const step = item.step;
        const next = Math.round((item.initial+(target-item.initial)*fraction)/step)*step;
        if (Math.abs(x-next)>0.00001 || level.value!==confidence) {
          slider.value = next;
          level.value = confidence;
          render();
        }
        if (previous<40 && t>=40) el.querySelector('.case-work').open = true;
      }
    });
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{demo.reset();select(i);}));
    get('reset').addEventListener('click',()=>{demo.reset();select(index);});
    for (const control of [slider,level]) control.addEventListener('input',()=>{demo.reset();render();});
    select(0);
    return ()=>demo.destroy();
  }
  window.CasesLab = {mount};
})();
