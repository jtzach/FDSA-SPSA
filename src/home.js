(function(){
  'use strict';
  const arrow='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5"/></svg>';
  const entries=[
    ['fdsa','FDSA','Nudge one dial at a time','Look on both sides of each dial to find a way downhill.'],
    ['spsa','SPSA','Nudge all the dials','Use two opposite guesses to choose a direction.'],
    ['compare','Comparison','Spend the same budget','Give both methods the same number of measurements.'],
    ['traffic','Traffic calibration','Count cars on the bridge','Can one counter tell where the cars came from?'],
    ['gains','Gains and noise','Look, then take a step','Try a bigger nudge or a smaller step on a noisy hill.'],
    ['practice','Self-check','Try a question','Make a prediction and check your reasoning.']
  ];
  const mini={
    fdsa:'<g fill="none" stroke="currentColor" opacity=".32"><ellipse cx="153" cy="47" rx="72" ry="33"/><ellipse cx="153" cy="47" rx="48" ry="22"/><ellipse cx="153" cy="47" rx="23" ry="10"/></g><path d="M86 46h50m-25-24v48" stroke="currentColor" fill="none" stroke-width="2"/><g fill="#fffdf3" stroke="currentColor" stroke-width="1.7"><circle cx="86" cy="46" r="5"/><circle cx="136" cy="46" r="5"/><circle cx="111" cy="22" r="5"/><circle cx="111" cy="70" r="5"/></g><circle cx="111" cy="46" r="6" fill="#d36a34"/>',
    spsa:'<g fill="none" stroke="currentColor" opacity=".32"><ellipse cx="147" cy="44" rx="68" ry="32"/><ellipse cx="147" cy="44" rx="46" ry="22"/><ellipse cx="147" cy="44" rx="23" ry="11"/></g><path d="M81 68l59-44" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/><g fill="#fffdf3" stroke="currentColor" stroke-width="1.7"><circle cx="81" cy="68" r="6"/><circle cx="140" cy="24" r="6"/></g><circle cx="111" cy="46" r="6" fill="#d36a34"/>',
    compare:'<g stroke="currentColor" opacity=".3"><path d="M43 69h196M43 16v53"/></g><path d="M46 20h36v15h32v11h39v9h34v5h44" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M46 20l22 16 24-4 23 14 25-2 23 16 23-5 24 11 22-4" fill="none" stroke="#bc592b" stroke-width="2.5"/><circle cx="231" cy="60" r="3" fill="currentColor"/><circle cx="232" cy="62" r="3" fill="#bc592b"/>',
    traffic:'<g fill="none" stroke="#b3c9bc" stroke-width="9" stroke-linecap="round"><path d="M47 24h41q18 0 36 20h97M47 65h41q18 0 36-21"/></g><g stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 6" fill="none"><path d="M47 24h41q18 0 36 20h97M47 65h41q18 0 36-21"/></g><g stroke="currentColor" stroke-width="3"><path d="M164 31v27m21-27v27"/></g><g fill="#cf6d38"><rect x="64" y="20" width="13" height="8" rx="2"/><rect x="134" y="40" width="13" height="8" rx="2"/></g>',
    gains:'<path d="M40 23q82 106 192-6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M65 45l20 7 9 10 18-3 19 5 9-7 14 2 14-9 13-1 16-12" fill="none" stroke="currentColor" stroke-dasharray="3 4" opacity=".58"/><g fill="#faf8ef" stroke="currentColor" stroke-width="2"><circle cx="71" cy="53" r="4.5"/><circle cx="110" cy="68" r="4.5"/></g><circle cx="92" cy="63" r="6" fill="#d36a34"/>',
    practice:'<g fill="none" stroke="currentColor" stroke-width="2"><rect x="89" y="12" width="95" height="65" rx="6"/><circle cx="105" cy="30" r="4"/><circle cx="105" cy="46" r="4"/><path d="M118 30h47m-47 16h31m-31 16h42"/></g><path d="m99 62 5 5 9-12" fill="none" stroke="#c0602e" stroke-width="2.5"/>'
  };
  function tile([id,tag,title,sub]){
    return `<a class="lesson-card card-${id}" href="#${id}"><div class="tile-figure"><svg viewBox="0 0 274 88" aria-hidden="true">${mini[id]}</svg></div><div class="tile-copy"><span class="tile-tag">${tag}</span><h3>${title}</h3><p>${sub}</p><span class="tile-arrow" aria-hidden="true">${arrow}</span></div></a>`;
  }
  function mount(el){
    el.innerHTML=`<section class="home-hero"><div class="hero-copy"><p class="course-line"><i></i>TUM · Transport models and statistics</p><h1>Which way is<br><em>downhill?</em></h1><p class="hero-deck"><strong>FDSA and SPSA</strong> learn by trying small changes. Start with a ball on a hill. Which way would you move it?</p><div class="home-actions"><a class="btn primary" href="#fdsa">Try FDSA ${arrow}</a><a class="btn" href="#compare">Compare methods</a></div><div class="byline"><img src="__OPT_PORTRAIT__" width="54" height="62" alt="Sketch of Ioannis Tzachristas by Vletsas"><div><strong>Ioannis Tzachristas</strong><span>Technical University of Munich · Sketch by Vletsas</span></div></div></div>
    <div class="hill-card"><div class="hill-header"><h2>Move the ball</h2><span data-hill="count">0 moves</span></div><figure class="hill-figure" data-hill="graph"></figure><div class="hill-controls"><div role="group" aria-label="Choose a direction"><button type="button" class="hill-command" data-dir="-1">← Go left</button><button type="button" class="hill-command" data-dir="1">Go right →</button></div><button type="button" class="hill-reset" data-hill="reset">Reset</button></div><p data-hill="status" class="hill-status" role="status"></p><div class="hill-demo" data-hill="demo"></div></div></section>
    <section class="ci-feature" aria-label="Confidence intervals">
      <svg viewBox="0 0 185 92" aria-hidden="true"><path d="M99 3v86" stroke="currentColor" stroke-dasharray="4 3"/>
      ${[84,110,93,52,120,94].map((x,i)=>`<g transform="translate(${x} ${11+i*14})" fill="${i===3?'var(--orange)':'var(--teal)'}"><rect x="-31" y="-1" width="62" height="2"/><circle r="4"/></g>`).join('')}</svg>
      <div><h2><a href="#confidence">Confidence intervals</a></h2>
      <p>Ask 100 people. Ask another 100. How often does your interval catch the true average?</p></div>
      <div class="controls"><a class="btn primary" href="#confidence">Try it ${arrow}</a><a class="btn" href="#exercises">Exercises</a></div>
    </section>
    <section class="catalog" id="experiments"><div class="catalog-head"><h2>Optimization experiments</h2><span>Each demo runs for 45 seconds.</span></div><div class="lesson-cards">${entries.map(tile).join('')}</div></section>`;
    const get=s=>el.querySelector(`[data-hill="${s}"]`);
    // At every half-step the height is a whole number, including zero at the bottom.
    const value=x=>{const steps=2*Math.abs(x-1);return steps*(steps+1)/2;};
    const px=x=>35+(x+4.5)/9*454, py=x=>162-value(x)*1.95;
    const fmt=v=>Number(v.toFixed(2)).toString();
    let x=-1,moves=0,msg='';
    function draw(from=x){
      const left=x-.5,right=x+.5,bottom=x===1;
      const shape=Array.from({length:91},(_,i)=>{const a=-4.5+i*.1;return `${i?'L':'M'}${px(a).toFixed(2)} ${py(a).toFixed(2)}`;}).join(' ');
      const labels=(v,name,dx,y)=>`<g><path d="M${px(v)} ${py(v)-3} L${px(v)+dx} ${y+7}" stroke="#c0d8c8" stroke-dasharray="3 4"/><circle cx="${px(v)}" cy="${py(v)}" r="4.3" fill="#133f36" stroke="#e2ead7" stroke-width="2"/><text x="${px(v)+dx}" y="${y}" text-anchor="middle" fill="#f3f5e6" font-size="15" font-weight="600">${name} ${fmt(value(v))}</text></g>`;
      get('graph').innerHTML=`<svg viewBox="0 0 520 193" role="img" aria-label="Hill with the ball at height ${fmt(value(x))}. Left probe ${fmt(value(left))}, right probe ${fmt(value(right))}."><defs><pattern id="hill-dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="#b5d7b6" opacity=".21"/></pattern><linearGradient id="hill-fill" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#6b9c84" stop-opacity=".42"/><stop offset="1" stop-color="#85bda0" stop-opacity=".09"/></linearGradient></defs><rect x="14" y="9" width="492" height="173" rx="5" fill="url(#hill-dots)"/><path d="${shape} L489 180 H35Z" fill="url(#hill-fill)"/><path d="${shape}" fill="none" stroke="#a9cdb1" stroke-width="2.5"/>${labels(left,'Left',x<=-3?-5:-27,Math.max(20,py(left)-36))}${labels(right,'Right',x>=3?3:26,Math.max(42,py(right)-39))}<circle cx="${px(x)}" cy="${py(x)-7}" r="8" stroke="#fed9a7" stroke-width="1.5" fill="#f29a58"/><circle cx="${px(x)-2.5}" cy="${py(x)-10}" r="2" fill="#ffe2b7"/></svg>`;
      if(from!==x&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        const svg=get('graph').firstElementChild;
        const group=document.createElementNS(svg.namespaceURI,'g');
        group.append(svg.lastElementChild.previousElementSibling,svg.lastElementChild);
        svg.append(group);
        group.animate([{transform:'translate('+(px(from)-px(x))+'px,'+(py(from)-py(x))+'px)'},{transform:'translate(0,0)'}],{duration:380,easing:'ease-out'});
      }
      get('count').textContent=moves+' move'+(moves===1?'':'s');
      get('status').textContent=msg||'The numbers show height. Pick the lower side.';
      el.querySelector('[data-dir="-1"]').disabled=bottom||x<=-3.5;el.querySelector('[data-dir="1"]').disabled=bottom||x>=3.5;
    }
    function step(dir){
      const before=x,old=value(x);x=Math.max(-3.5,Math.min(3.5,x+dir*.5));moves++;
      msg=x===1?'Both sides are higher now. The ball reached the bottom.':value(x)<old?`Downhill! The height fell from ${fmt(old)} to ${fmt(value(x))}.`:`That went uphill. The height rose from ${fmt(old)} to ${fmt(value(x))}.`;
      draw(before);
    }
    function reset(){x=-1;moves=0;msg='';draw();}
    const moments=[9,18,27,36];
    const player=OptUI.demo(get('demo'),{onStart:reset,onTick(t,p){
      if(p<3&&t>=3){msg='The left side reads 15. The right side reads 6. Lower is better.';draw();}
      for(const m of moments)if(p<m&&t>=m&&x!==1)step(1);
    },onFinish(){msg='Four small moves brought the ball to height zero.';draw();}});
    el.querySelectorAll('[data-dir]').forEach(button=>button.onclick=()=>{player.reset();step(Number(button.dataset.dir));});
    get('reset').onclick=()=>{player.reset();reset();};
    draw();return ()=>player.destroy();
  }
  window.HomeLab={mount};
})();
