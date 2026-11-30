(function () {
  'use strict';
  const M = window.OptMath.search;
  const lessons = {
    fdsa: {
      name: 'Finite Difference Stochastic Approximation (FDSA)',
      title: 'Try one knob at a time',
      intro: ['The dot is looking for the bottom of a hill.', 'Turning one knob moves it sideways, and turning the other moves it up or down on the map.',
        'FDSA tests <strong>one knob at a time</strong>, reading the height on both sides of the dot.',
        'It combines those slopes to take a step toward <strong>lower ground</strong>.'],
      formula: 'ĝᵢ = [y(θ + c eᵢ) − y(θ − c eᵢ)] / (2c)',
      meaning: 'To find the slope for knob i, subtract its two height readings and divide by the distance between the tests. With p knobs, this takes 2p readings.'
    },
    spsa: {
      name: 'Simultaneous Perturbation Stochastic Approximation (SPSA)',
      title: 'Try all the knobs together',
      intro: ['The dot is looking for the bottom of a hill.', 'SPSA flips <strong>one coin per knob</strong> to pick a test direction.',
        'It measures the height there and on the opposite side, then uses <strong>just those two readings</strong> to guess a downhill step.',
        'Each round brings fresh coin flips, so the path can zigzag.'],
      formula: 'ĝᵢ = [y(θ + cΔ) − y(θ − cΔ)] / (2cΔᵢ)',
      meaning: 'Every knob uses the same two readings. Divide their difference by 2c and by that knob’s coin sign, +1 or −1.'
    },
    compare: {
      name: 'FDSA and SPSA',
      title: 'Who gets lower on the same budget?',
      intro: ['Imagine each height reading costs one ticket.', 'Both methods start at the same spot and get the <strong>same number of tickets</strong>.',
        'With p knobs, FDSA spends <strong>2p readings</strong> on a move and SPSA spends <strong>2</strong>.',
        'Watch how far each line drops before the tickets run out.'],
      formula: 'FDSA: 2p readings per move &nbsp;·&nbsp; SPSA: 2',
      meaning: 'Two-sided tests need two readings for each FDSA knob or two shared readings for all SPSA knobs. A separate check at the center would cost one extra reading.'
    }
  };
  const fixed = number => Math.abs(number) < .005 ? '0.00' : number.toFixed(2);
  const oneDecimal = number => (Math.round(number * 10) / 10).toString();
  const fmtAxis = number => number >= 1000 ? Math.round(number).toLocaleString('en-US') : oneDecimal(number);
  const typeName = type => type.toUpperCase();
  const get = (el, key) => el.querySelector('[data-search="' + key + '"]');
  const score = run => 10 + M.gap(run.surface, run.point);
  const progress = run => 100 * M.gap(run.surface, run.point) / run.history[0].gap;

  function header(id) {
    const info = lessons[id];
    return '<div class="sl-heading"><div><p class="sl-method">' + info.name + '</p><h1>' + info.title + '</h1></div></div>' +
      window.OptUI.intro(info.intro, info.formula, info.meaning) +
      '<div class="sl-demo" data-search="demo"></div>';
  }

  function controls(compare) {
    return '<details class="sl-settings"><summary>Change the experiment</summary><div class="sl-settings-grid">' +
      (compare ? '<label>Number of knobs<select data-search="dims"><option>1</option><option selected>2</option><option>8</option><option>20</option></select></label>' +
      '<label>Readings per method<select data-search="budget"><option selected>80</option><option>160</option><option>240</option></select></label>' : '') +
      '<label>Meter noise<select data-search="noise"><option value="0">None</option><option value="0.35">Small (±0.35)</option><option value="1.5">Large (±1.50)</option></select></label>' +
      '<label>Random seed<select data-search="seed"><option value="41">41</option><option value="7">7</option><option value="123">123</option><option value="1229">1229</option></select></label></div>' +
      '<p>Changing a setting starts a new run. Reuse a seed to replay the same draws.</p></details>';
  }

  function updateRule() {
    return '<details class="sl-math"><summary>How the dot moves</summary><div>' +
      '<p>The estimated slope is the gradient, ĝ. The new setting is <strong>θ<sub>k+1</sub> = θ<sub>k</sub> − a<sub>k</sub> ĝ<sub>k</sub></strong>. Subtracting the slope points the step downhill on average.</p>' +
      '<p>For round k starting at 0, the test distance is c<sub>k</sub> = 0.5/(k+1)<sup>0.101</sup>. Both methods use the same move size a<sub>k</sub> = (0.9/p)/(1+k/8)<sup>0.602</sup>, where p is the number of knobs.</p>' +
      '<p>The hidden hill is a weighted sum of squared distances above a base height of 10. Our display can draw the hill. The searcher only receives the probe readings, with independent uniform meter noise if selected.</p></div></details>';
  }

  function label(read, idx, method) {
    if (method === 'fdsa') return ['Right','Left','Up','Down'][idx];
    const center = idx === 0 ? 1 : -1;
    return (read[0] * center > 0 ? 'Right' : 'Left') + ' + ' + (read[1] * center > 0 ? 'up' : 'down');
  }

  function terrain(run, plan) {
    const W = 490, H = 275, pad = 17;
    const pts = [run.point, run.surface.target, ...plan.reads.map(r => r.point), ...run.history.map(s => s.point)];
    const limit = Math.max(2.65, ...pts.flat().map(n => Math.abs(n) + .56));
    const x = value => pad + (value + limit) * (W - 2*pad) / (2*limit);
    const y = value => H-pad - (value + limit) * (H - 2*pad) / (2*limit);
    const pos = p => [x(p[0]),y(p[1])];
    const coords = p => pos(p).map(n => n.toFixed(1)).join(',');
    const [cx, cy] = pos(run.surface.target);
    const rings = [40,25,15,9,5,2.7,1.3,.55,.16];
    const paints = ['#173d38','#1c4640','#205049','#275b51','#2d6457','#356e5d','#407865','#4d826e','#5c8b74'];
    let s = '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Two-knob hill. The dot is at ('+fixed(run.point[0])+','+fixed(run.point[1])+') and the drawn star marks the lowest point.">' +
      '<title>Hill map and test spots</title><rect width="100%" height="100%" fill="#103b35"/>';
    rings.forEach((v,i) => {
      const rx = Math.sqrt(2*v/run.surface.weights[0])*(W-2*pad)/(2*limit);
      const ry = Math.sqrt(2*v/run.surface.weights[1])*(H-2*pad)/(2*limit);
      s += '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+paints[i]+'" stroke="#b9d1b3" stroke-opacity=".36" stroke-width="1"/>';
    });
    s += '<g fill="#e1efda" font-size="12" font-family="system-ui,sans-serif"><text x="16" y="21">↑ Knob 2</text><text x="'+(W-14)+'" y="'+(H-13)+'" text-anchor="end">Knob 1 →</text></g>';
    s += '<polyline points="'+run.history.map(h => coords(h.point)).join(' ')+'" fill="none" stroke="#f8c283" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<g transform="translate('+cx+' '+cy+')"><path d="M0 -9 L2.4 -3.1 L8.6 -2.7 L4 1.5 L5.3 7.7 L0 4.4 L-5.3 7.7 L-4 1.5 L-8.6 -2.7 L-2.4 -3.1 Z" fill="#fff3bd" stroke="#27443a" stroke-width="1.3"/></g>';
    const [ox,oy] = pos(plan.center);
    s += '<g stroke="#eaf4e5" stroke-width="1.3" stroke-dasharray="3 4" opacity=".8">';
    for (let i=0;i<plan.reads.length;i+=2) {
      const [x1,y1]=pos(plan.reads[i].point),[x2,y2]=pos(plan.reads[i+1].point);
      s+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
    }
    s+='</g>';
    plan.reads.forEach((read,i) => {
      const [nx,ny] = pos(read.point), ready = read.value !== null;
      s+='<circle cx="'+nx+'" cy="'+ny+'" r="7" stroke="'+(ready?'#edfff3':'#d7e8d7')+'" stroke-width="1.7" fill="'+(ready?'#e7f2de':'#234a40')+'"/>' +
        '<text x="'+nx+'" y="'+(ny+3.4)+'" text-anchor="middle" fill="'+(ready?'#133e35':'#d7e8d7')+'" font-family="system-ui,sans-serif" font-size="9" font-weight="700">'+(i+1)+'</text>';
    });
    if (!run.plan && run.previous) s+='<circle cx="'+ox+'" cy="'+oy+'" r="3" fill="#ffd7a3"/>';
    const [ax,ay]=pos(run.point);
    s+='<circle cx="'+ax+'" cy="'+ay+'" r="6" fill="#ffad71" stroke="#522e22" stroke-width="2"/></svg>';
    return s;
  }

  function probeStatus(run, plan) {
    if (!run.plan && run.previous) {
      const before = 10 + M.gap(run.surface, plan.center);
      const after = score(run);
      return 'Move '+run.steps+' used '+plan.reads.length+' readings. The true height went from '+fixed(before)+' to '+fixed(after)+'.';
    }
    if (!plan.count) return 'The orange dot is your starting spot. The numbered circles show where the meter will take readings.';
    if (plan.count===plan.reads.length) return 'All readings are in. Take the step to see where this guess leads.';
    if (run.method==='fdsa' && plan.count===2) {
      const dir = plan.reads[0].value < plan.reads[1].value ? 'right' : 'left';
      return 'The meter reads lower on the '+dir+'. Now test up and down to learn about the second knob.';
    }
    const i=plan.count-1;
    return 'Test '+(i+1)+' read '+fixed(plan.reads[i].value)+'. Next, measure '+label(plan.directions[0],i+1,run.method).toLowerCase()+' of the starting spot.';
  }

  function firstExperiment(el,id) {
    const isFD = id==='fdsa';
    el.innerHTML = '<section class="sl-page">' + header(id) +
      '<div class="sl-grid"><section class="sl-panel"><div class="sl-panel-head"><h2>Find the low spot</h2><span data-search="moves"></span></div>' +
      '<div class="sl-terrain" data-search="map"></div><p class="sl-map-key"><span><i class="sl-dot"></i>Your spot</span><span><b>①</b> Test spot</span><span><b>★</b> Lowest point</span></p>' +
      '<div class="sl-actions"><button class="sl-primary" data-search="next"></button><button data-search="step">Finish one move</button>' +
      '<button class="sl-reset" data-search="reset">Reset</button></div></section>' +
      '<section class="sl-panel sl-readings"><div class="sl-panel-head"><h2>Read the height meter</h2><span data-search="calls"></span></div>' +
      '<p class="sl-sub" data-search="round"></p><ol data-search="readings"></ol>' +
      '<p class="sl-report" role="status" data-search="status"></p></section></div>' +controls(false)+updateRule()+'</section>';
    let run;
    function fresh() {
      run = M.makeRun(id,2,Number(get(el,'noise').value),Number(get(el,'seed').value));
      M.prepare(run);
    }
    function render() {
      const plan = run.plan || run.previous;
      get(el,'map').innerHTML = terrain(run,plan);
      get(el,'moves').textContent = run.steps+' '+(run.steps===1?'move':'moves');
      get(el,'calls').textContent = run.calls+' '+(run.calls===1?'reading':'readings')+' total';
      get(el,'round').textContent = 'Round '+(run.plan?run.steps+1:run.steps)+' · '+plan.count+' of '+plan.reads.length+' readings';
      get(el,'readings').innerHTML = plan.reads.map((r,i) =>
        '<li class="'+(r.value===null?'sl-pending':'sl-done')+'"><span class="sl-test-no">'+(i+1)+'</span><span>'+label(plan.directions[0],i,id)+'</span><strong>'+(r.value===null?'—':fixed(r.value))+'</strong></li>'
      ).join('');
      get(el,'status').textContent = probeStatus(run,plan);
      get(el,'next').textContent = !run.plan?'Start next move':plan.count===plan.reads.length?'Take the step':'Read test '+(plan.count+1);
    }
    function next() {
      if (run.plan && run.plan.count === run.plan.reads.length) M.move(run);
      else M.takeReading(run);
    }
    fresh(); M.takeReading(run); render();
    const events = isFD ? [[2,'read'],[5,'read'],[8,'read'],[11,'read'],[15,'move']] :
      [[3,'read'],[8,'read'],[13,'move']];
    for (const t of [19,23,27,31,35,39,43]) events.push([t,'step']);
    let demoIndex=0;
    const demo = window.OptUI.demo(get(el,'demo'),{
      onStart(){ fresh(); demoIndex=0; render(); },
      onTick(t){
        let changed=false;
        while (demoIndex<events.length && events[demoIndex][0]<=t) {
          const action=events[demoIndex++][1];
          if (action==='read') M.takeReading(run);
          else if (action==='move') M.move(run);
          else M.completeStep(run);
          changed=true;
        }
        if (changed) render();
      },
      onFinish(){ render(); }
    });
    function control(fn) { return () => {demo.reset(); fn(); render();}; }
    get(el,'next').onclick=control(next);
    get(el,'step').onclick=control(()=>M.completeStep(run));
    get(el,'reset').onclick=control(fresh);
    for (const setting of ['seed','noise']) get(el,setting).onchange=control(fresh);
    return () => demo.destroy();
  }

  function progressChart(runs, budget) {
    const w=540,h=280,left=57,right=515,top=31,bottom=222;
    const maxY=Math.max(100, ...runs.flatMap(run=>run.history.map(s=>100*s.gap/run.history[0].gap)));
    const ceiling=Math.ceil(maxY/25)*25;
    const x=c=>left+c/budget*(right-left);
    const y=s=>bottom-s/ceiling*(bottom-top);
    let s='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="True remaining height as a percentage of the starting height, plotted against readings used."><title>Remaining height at equal cost</title>' +
      '<text x="'+left+'" y="17" class="sl-axis-title">Height above the bottom (% of start)</text>';
    for(let i=0;i<=4;i++) {
      const yv=i*ceiling/4,px=x(i*budget/4),py=y(yv);
      s+='<line x1="'+left+'" y1="'+py+'" x2="'+right+'" y2="'+py+'" class="sl-gridline"/>' +
         '<text x="'+(left-7)+'" y="'+(py+4)+'" text-anchor="end">'+fmtAxis(yv)+'%</text>' +
         '<text x="'+px+'" y="'+(bottom+22)+'" text-anchor="middle">'+(i*budget/4)+'</text>';
    }
    s+='<text x="'+((left+right)/2)+'" y="'+(h-10)+'" class="sl-axis-title" text-anchor="middle">Meter readings spent by each method</text>';
    for (const run of runs) {
      let d='M'+x(0)+','+y(100);
      for (const item of run.history.slice(1)) d+=' H'+x(item.calls)+' V'+y(100*item.gap/run.history[0].gap);
      d+=' H'+x(run.calls);
      const px=x(run.calls),py=y(progress(run));
      s+='<path d="'+d+'" class="sl-chart-line sl-'+run.method+'"/>';
      s+=run.method==='fdsa'?'<rect x="'+(px-4)+'" y="'+(py-4)+'" width="8" height="8" class="sl-fdsa-mark"/>':
        '<circle cx="'+px+'" cy="'+py+'" r="3.7" class="sl-spsa-mark"/>';
    }
    return s+'</svg>';
  }

  function comparison(el) {
    el.innerHTML='<section class="sl-page">'+header('compare')+
      '<div class="sl-grid sl-comparison"><section class="sl-panel"><div class="sl-panel-head"><h2>Height left to lose</h2><span data-search="tickets"></span></div>' +
      '<div class="sl-graph" data-search="chart"></div><div class="sl-map-key"><span><b class="sl-swatch-f">■</b> FDSA</span><span><b class="sl-swatch-s">●</b> SPSA</span></div>' +
      '<div class="sl-actions"><button class="sl-primary" data-search="spend">Give each 2 readings</button><button data-search="all">Use full budget</button><button class="sl-reset" data-search="reset">Reset</button></div></section>' +
      '<section class="sl-panel sl-ledger"><div class="sl-panel-head"><h2>What did the readings buy?</h2></div><div data-search="ledger"></div>' +
      '<p class="sl-report" data-search="status" role="status"></p></section></div>' + controls(true) + updateRule()+'</section>';
    let runs, budget;
    function fresh() {
      const dims=Number(get(el,'dims').value),noise=Number(get(el,'noise').value),seed=Number(get(el,'seed').value);
      budget=Number(get(el,'budget').value);
      runs=['fdsa','spsa'].map(type=>M.makeRun(type,dims,noise,seed));
    }
    function spend(target) {for (const run of runs) M.spendTo(run,Math.min(budget,target));}
    function render() {
      const count=runs[0].calls,dims=runs[0].dims;
      get(el,'chart').innerHTML=progressChart(runs,budget);
      get(el,'tickets').textContent=count+' / '+budget+' readings each';
      get(el,'ledger').innerHTML=runs.map(run=>{
        const cost=run.method==='fdsa'?2*dims:2;
        const inProgress=run.plan?run.plan.count:0;
        return '<div class="sl-tally"><h3><span class="sl-swatch-'+(run.method==='fdsa'?'f':'s')+'">'+(run.method==='fdsa'?'■':'●')+'</span> '+typeName(run.method)+'</h3>' +
          '<dl><div><dt>Cost of a move</dt><dd>'+cost+' readings</dd></div><div><dt>Completed moves</dt><dd>'+run.steps+'</dd></div>' +
          '<div><dt>Height left</dt><dd>'+oneDecimal(progress(run))+'%</dd></div></dl>' +
          (inProgress?'<small>'+inProgress+' / '+cost+' readings toward the next move.</small>':'')+'</div>';
      }).join('');
      let note;
      if (count===budget) {
        const a=progress(runs[0]), b=progress(runs[1]);
        note=Math.abs(a-b)<.00001?'Both methods finished at the same true height in this run.':
          (a<b?'FDSA':'SPSA')+' reached the lower true height on this run. Change the seed or the noise to try another run.';
      } else if (dims===1 && !runs[0].noise) note='With one knob and a steady meter, both methods make the same moves. The two lines overlap.';
      else note='Each drop or rise means a completed move. A line stays flat while its method gathers readings for the next move.';
      get(el,'status').textContent=note;
      get(el,'spend').disabled=get(el,'all').disabled=count>=budget;
    }
    fresh();spend(2);render();
    const marks=[[3,2],[6,4],[9,6],[12,8],[16,.20],[21,.35],[26,.5],[31,.65],[36,.8],[40,.9],[44,1]];
    let demoIndex=0;
    const demo=window.OptUI.demo(get(el,'demo'),{
      onStart(){fresh();demoIndex=0;render();},
      onTick(t){
        let changed=false;
        while(demoIndex<marks.length && marks[demoIndex][0]<=t) {
          const n=marks[demoIndex++][1];
          spend(n>1?n:Math.floor(n*budget/2)*2);
          changed=true;
        }
        if(changed) render();
      },onFinish(){spend(budget);render();}
    });
    const manual=fn=>()=>{demo.reset();fn();render();};
    get(el,'spend').onclick=manual(()=>spend(runs[0].calls+2));
    get(el,'all').onclick=manual(()=>spend(budget));
    get(el,'reset').onclick=manual(fresh);
    for(const key of ['dims','budget','noise','seed']) get(el,key).onchange=manual(fresh);
    return ()=>demo.destroy();
  }

  window.SearchLab={mount(el,id){return id==='compare'?comparison(el):firstExperiment(el,id);}};
})();
