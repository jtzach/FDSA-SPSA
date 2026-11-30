/* Two small experiments from the transportation calibration lecture. */
(() => {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const GOAL = 12;
  const HISTORY = [8, 4];
  const configs = {
    traffic: {
      title: 'Count cars on the bridge',
      intro: [
        'Cars from two roads cross the <strong>same bridge</strong>.',
        'Its real counter saw <strong>12 cars in one minute</strong>.',
        'Change the two road counts until your model also sends 12 cars across.',
        'Several pairs work, so an <strong>older count</strong> can help you choose between them.'
      ],
      formula: 'Loss = (N + S − 12)² + w [(N − 8)² + (S − 4)²]',
      meaning: 'N and S are the north and south car counts, both at least zero. The first square checks the bridge total. Switch on the old counts to give the second term weight w = ¼. Otherwise w = 0.'
    },
    gains: {
      title: 'Look, then take a step',
      intro: [
        'The orange ball is trying to reach the <strong>bottom of a bowl</strong>.',
        'Two flags measure the height, one on each side of the ball.',
        'The <strong>look distance</strong> sets how far away the flags stand, and the <strong>step size</strong> sets how strongly the ball follows their slope.',
        'Turn on shaky readings to see why two flags very close together can point the ball the wrong way.'
      ],
      formula: 'slope = (right reading − left reading) / (2c)<br>next position = current position − a × slope',
      meaning: 'Each flag is c units from the ball. A large a makes a longer move. The ball stops at the walls if a proposed step goes past −4 or 4.'
    }
  };
  const fmt = (n, digits=2) => (Math.abs(n)<.5 * 10**(-digits) ? 0 : n).toFixed(digits).replace('-', '−');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const get = (el, name) => el.querySelector('[data-tl="'+name+'"]');
  const button = (name, label, primary=false) =>
    '<button type="button" class="btn'+(primary?' primary':'')+'" data-tl="'+name+'">'+label+'</button>';
  function range(name, label, min, max, step, val) {
    return '<label class="tl-range"><span>'+label+' <output data-tl="'+name+'-value">'+val+
      '</output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+
      '" data-tl="'+name+'" aria-label="'+label+'"></label>';
  }
  function layout(el, id, firstPanel, secondPanel) {
    const config = configs[id];
    el.innerHTML = '<div class="tl-lesson"><h1>'+config.title+'</h1>'+
      window.OptUI.intro(config.intro, config.formula, config.meaning)+
      '<div data-tl="demo"></div><div class="lesson-grid tl-grid">'+firstPanel+secondPanel+
      '</div></div>';
  }
  function roadScene() {
    return '<svg class="tl-network" viewBox="0 0 500 218" role="img" aria-label="Two approach roads meet at a bridge. Cars from both roads pass one counter.">'+
      '<defs><pattern id="tl-water-lines" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M1 7q3-3 6 0" fill="none" stroke="#a9d2c8" stroke-width="1.5"/></pattern></defs>'+
      '<path d="M306 0h44l15 69-12 75 13 74h-45l-14-75 13-72z" fill="#d2e8e1"/>'+
      '<path d="M306 0h44l15 69-12 75 13 74h-45l-14-75 13-72z" fill="url(#tl-water-lines)"/>'+
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="tl-road-border" d="M30 52H149C198 52 207 109 254 109H470 M30 167H149C198 167 207 109 254 109"/>'+
      '<path class="tl-road-fill" d="M30 52H149C198 52 207 109 254 109H470 M30 167H149C198 167 207 109 254 109"/>'+
      '<path class="tl-road-dashes" d="M30 52H149C198 52 207 109 254 109H470 M30 167H149C198 167 207 109 254 109"/>'+
      '<path d="M306 98h55m-55 22h55" stroke="#567870" stroke-width="4"/>'+
      '<path d="M376 95v28" stroke="#bb582b" stroke-width="3" stroke-dasharray="3 3"/></g>'+
      '<path data-tl="pathN" d="M30 52H149C198 52 207 109 254 109H470" fill="none" stroke="none"/>'+
      '<path data-tl="pathS" d="M30 167H149C198 167 207 109 254 109H470" fill="none" stroke="none"/>'+
      '<g class="tl-map-label"><text x="24" y="33">North road</text><text x="24" y="198">South road</text>'+
      '<text x="382" y="79" text-anchor="middle">Bridge counter</text></g>'+
      '<g data-tl="vehicles"></g><rect x="371" y="84" width="11" height="10" rx="2.5" fill="#bb582b"/>'+
      '<text x="382" y="151" text-anchor="middle" class="tl-counter" data-tl="gate"></text></svg>';
  }
  function traffic(el) {
    layout(el, 'traffic',
      '<section class="panel tl-panel"><h2>Two roads, one counter</h2><div class="tl-scene">'+roadScene()+'</div>'+
      '<div class="controls tl-buttons">'+button('send','Send the cars',true)+button('swap','Try another split')+button('reset','Reset')+'</div>'+
      '<p class="tl-note" data-tl="caption" role="status"></p></section>',
      '<section class="panel tl-panel"><h2>Choose how many cars</h2>'+
      range('north','North road',0,12,1,3)+range('south','South road',0,12,1,4)+
      '<div class="tl-comp"><div><span>Your bridge total</span><strong data-tl="total"></strong></div>'+
      '<div><span>Real bridge total</span><strong>12 cars</strong></div></div>'+
      '<label class="tl-check"><input type="checkbox" data-tl="prior"> Use old road counts</label>'+
      '<p data-tl="prior-info" class="tl-small" hidden>Earlier survey: 8 north, 4 south in a minute.</p>'+
      '<div class="tl-score"><span>Loss <small>Lower is closer</small></span><strong data-tl="loss"></strong></div>'+
      '<p class="tl-small" data-tl="parts"></p>'+
      '<details class="tl-more" data-tl="solver"><summary>Let FDSA or SPSA move the flows</summary>'+
      '<p class="tl-small">Start from the two sliders. The search adjusts average cars per minute, so its flows can be fractions.</p>'+
      '<label class="tl-select"><span>Search method</span><select data-tl="method"><option value="fdsa">FDSA · one road at a time</option><option value="spsa">SPSA · both roads together</option></select></label>'+
      '<div class="controls tl-buttons">'+button('solver-step','Take one search step',true)+button('solver-start','Restart search')+'</div>'+
      '<div class="tl-solver-result" data-tl="estimate" role="status"></div><p class="tl-small" data-tl="solver-info"></p>'+
      '<button class="btn" type="button" data-tl="apply">Send the rounded flows</button>'+
      '<details class="tl-technical"><summary>Probe and step settings</summary><p class="tl-small">Each probe moves 0.25 cars/min per selected road. Each update subtracts ⅛ of its estimated slope. At a wall, a probe is shortened to stay between 0 and 12, and the calculation uses its actual separation. This estimates a slope across the feasible interval. Scores shown before and after the move are separate from the probe count.</p></details></details></section>');
    let north=3, south=4, prior=false, frame=0, phase=-1, splitIndex=0, demo;
    let estimate=[north,south], iteration=0;
    function loss(n,s) {
      return (n+s-GOAL)**2 + (prior ? .25*((n-HISTORY[0])**2+(s-HISTORY[1])**2):0);
    }
    const showLoss=v=>v>0&&v<.001?'&lt;0.001':Number(v.toFixed(3));
    function reportEstimate(before=null, info='') {
      const [n,s]=estimate, after=loss(n,s);
      get(el,'estimate').innerHTML='<b>North '+fmt(n)+' · South '+fmt(s)+'</b><br>Loss '+
        (before!==null?showLoss(before)+' → ':'')+showLoss(after);
      get(el,'solver-info').textContent=info||'Ready to sample near these two flows.';
    }
    function resetEstimate() { estimate=[north,south];iteration=0;reportEstimate(); }
    function searchStep() {
      const start=estimate.slice(), before=loss(...start), h=.25;
      const hi=start.map(x=>Math.min(12,x+h)),lo=start.map(x=>Math.max(0,x-h));
      const fdsa=get(el,'method').value==='fdsa';
      let gradient, note;
      if(fdsa) {
        gradient=[
          (loss(hi[0],start[1])-loss(lo[0],start[1]))/(hi[0]-lo[0]),
          (loss(start[0],hi[1])-loss(start[0],lo[1]))/(hi[1]-lo[1])
        ];
        note='4 probe readings: one pair per road.';
      } else {
        const signs=[jitter(iteration,0,0),jitter(iteration,1,0)].map(v=>v>=0?1:-1);
        const positive=signs.map((d,i)=>d>0?hi[i]:lo[i]);
        const negative=signs.map((d,i)=>d>0?lo[i]:hi[i]);
        const difference=loss(...positive)-loss(...negative);
        gradient=signs.map((_,i)=>difference/(positive[i]-negative[i]));
        note='2 probe readings: both roads changed '+(signs[0]===signs[1]?'in the same direction.':'in opposite directions.')+
          (difference===0?' Both readings tied, so this direction gave no move.':'');
      }
      estimate=start.map((v,i)=>clamp(v-.125*gradient[i],0,12));
      iteration++; reportEstimate(before,'Step '+iteration+' · '+note);
    }
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const pathCache = ['pathN','pathS'].map(key=>{
      const path=get(el,key), length=path.getTotalLength();
      return Array.from({length:251},(_,i)=>path.getPointAtLength(i*length/250));
    });
    const layer=get(el,'vehicles');
    let fleet=[];
    function stopCars() { if (frame) cancelAnimationFrame(frame); frame=0; }
    function parking() {
      stopCars();
      layer.replaceChildren();
      fleet=[];
      [north,south].forEach((quantity, route) => {
        for(let i=0;i<quantity;i++) {
          const car=document.createElementNS(SVG,'g');
          car.innerHTML='<path d="M-4.5-4.4h2.5m4.5 0H5m-9.5 8.8h2.5m4.5 0H5" fill="none" stroke="#293d38" stroke-width="1.5"/>'+
            '<rect x="-7" y="-4.25" width="14" height="8.5" rx="2.8" fill="'+
            (route?'#c86b3c':'#167166')+'" stroke="#123b34" stroke-width=".7"/>'+
            '<rect x="1.6" y="-2.7" width="2.7" height="5.4" rx=".8" fill="#eaffef"/>'+
            '<rect x="-4.7" y="-2.2" width="1.4" height="4.4" rx=".5" fill="#d2e8de"/>';
          layer.append(car);
          const start=.02 + (quantity-i-1)*.041;
          const index=Math.round(start*250),point=pathCache[route][index],ahead=pathCache[route][index+1];
          const angle=Math.atan2(ahead.y-point.y,ahead.x-point.x)*180/Math.PI;
          car.setAttribute('transform','translate('+point.x+' '+point.y+') rotate('+angle+')');
          fleet.push({car,route,start,queue:i*2+route});
        }
      });
      get(el,'gate').textContent='Ready';
    }
    function showCars(elapsed) {
        const duration=fleet.length ? 2100+Math.max(...fleet.map(v=>v.queue))*90 : 0;
        if (reduced.matches) elapsed=duration;
        let crossed=0;
        for (const v of fleet) {
          const t=clamp((elapsed-v.queue*90)/2100,0,1);
          const k=Math.round((v.start+(1-v.start)*t)*250);
          const p=pathCache[v.route][k], q=pathCache[v.route][Math.min(250,k+1)];
          const rot=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
          v.car.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+rot+')');
          v.car.style.opacity=t>.92?Math.max(0,(1-t)/.08):1;
          if (p.x>=376) crossed++;
        }
        get(el,'gate').textContent=crossed+' passed';
        return elapsed<duration;
    }
    function sendCars() {
      parking();
      const start=performance.now();
      function frameAt(time) {
        frame=showCars(time-start) ? requestAnimationFrame(frameAt) : 0;
      }
      frameAt(start);
    }
    function display(note='') {
      const total=north+south, mismatch=(total-GOAL)**2;
      const hist=prior ? .25*((north-HISTORY[0])**2+(south-HISTORY[1])**2) : 0;
      const gap=total-GOAL;
      for (const [name,val] of [['north',north],['south',south]]) {
        get(el,name).value=val;
        get(el,name+'-value').textContent=val+' '+(val===1?'car':'cars');
      }
      get(el,'prior').checked=prior;
      get(el,'prior-info').hidden=!prior;
      get(el,'total').textContent=total+' '+(total===1?'car':'cars');
      get(el,'loss').textContent=String(mismatch+hist);
      get(el,'parts').textContent=prior?'Bridge error '+mismatch+' + weighted old-count error '+hist+'.':'Only the bridge count contributes to this score.';
      get(el,'caption').textContent=note || (gap ? 'Your model sends '+Math.abs(gap)+' '+(Math.abs(gap)===1?'car':'cars')+(gap<0?' too few.':' too many.') :
        prior&&hist?'The bridge count fits. The old survey suggests a different split.':
        prior?'Both the bridge count and the old road counts fit.':'The bridge count fits. Can another pair make 12?');
      parking();resetEstimate();
    }
    const stages = [
      [0,3,4,false,'Count the cars. Three north and four south make seven on the bridge.'],
      [7,5,4,false,'Two more from the north make nine. The real counter saw twelve.'],
      [14,8,4,false,'Eight plus four makes twelve. The bridge total fits.'],
      [21,6,6,false,'Six plus six also makes twelve. The bridge cannot tell the two splits apart.'],
      [28,6,6,true,'Now use the old survey. It counted eight from the north and four from the south.'],
      [35,7,5,true,'Keep the same bridge total. Moving one car north brings the model closer to the old survey.'],
      [41,8,4,true,'Eight north and four south fits both counts.']
    ];
    function stage(seconds) {
      const index=stages.findLastIndex(row=>seconds>=row[0]);
      if(index<0) return;
      if(phase!==index) {
        phase=index;const [,n,s,p,message]=stages[index];
        north=n;south=s;prior=p;display(message);
      }
      showCars((seconds-stages[index][0])*1000);
    }
    demo=window.OptUI.demo(get(el,'demo'),{onStart(){phase=-1;stage(0);},onTick:stage,onFinish(){stage(45);}});
    function stopDemo(){ demo.reset();phase=-1; }
    for (const name of ['north','south']) get(el,name).addEventListener('input',()=>{
      stopDemo();const v=clamp(Math.round(+get(el,name).value),0,12);
      if(name==='north') north=v;else south=v; display();
    });
    get(el,'prior').addEventListener('change',()=>{stopDemo();prior=get(el,'prior').checked;display();});
    get(el,'send').onclick=()=>{stopDemo();sendCars();};
    get(el,'swap').onclick=()=>{
      stopDemo(); const splits=[[6,6],[9,3],[4,8],[8,4]];
      if(splits[splitIndex][0]===north && splits[splitIndex][1]===south) splitIndex=(splitIndex+1)%splits.length;
      [north,south]=splits[splitIndex]; splitIndex=(splitIndex+1)%splits.length;
      display();sendCars();
    };
    get(el,'reset').onclick=()=>{stopDemo();north=3;south=4;prior=false;splitIndex=0;display();};
    get(el,'method').onchange=()=>{stopDemo();resetEstimate();};
    get(el,'solver-start').onclick=()=>{stopDemo();resetEstimate();};
    get(el,'solver-step').onclick=()=>{stopDemo();searchStep();};
    get(el,'apply').onclick=()=>{
      stopDemo();north=Math.round(estimate[0]);south=Math.round(estimate[1]);
      display('The sliders now use the nearest whole number of cars on each road.');sendCars();
    };
    display();
    return ()=>{stopCars();demo.destroy();};
  }

  // Repeatable, independent draws for each side and replication of one measurement pair.
  function jitter(pair, side, rep) {
    let s=(12345 + Math.imul(pair+1, 0x9e3779b1) + Math.imul(side+1,0x632be5ab) + Math.imul(rep+1,0x27d4eb2d))|0;
    s=Math.imul(s^(s>>>16),0x85ebca6b); s=Math.imul(s^(s>>>13),0xc2b2ae35);
    return ((s^(s>>>16))>>>0)/2147483648-1;
  }
  function gains(el) {
    layout(el,'gains',
      '<section class="panel tl-panel"><h2>Which way will the ball go?</h2>'+
      '<div class="tl-scene"><svg class="tl-bowl" data-tl="bowl" viewBox="0 0 500 247" role="img" aria-label="A ball in a bowl, with one measured height on each side and an arrow for its next move."></svg></div>'+
      '<div class="controls tl-buttons">'+button('step','Take one step',true)+button('read','Measure again')+button('restart','Reset ball')+'</div>'+
      '<p class="tl-note" data-tl="caption" role="status"></p></section>',
      '<section class="panel tl-panel"><h2>Change the search</h2>'+
      range('c','Look distance c',.05,1,.05,.6)+range('a','Step size a',.1,2.1,.1,.5)+
      '<label class="tl-select"><span>Measurement noise</span><select data-tl="noise"><option value="0">Off</option><option value="0.8">Shaky readings (±0.8)</option></select></label>'+
      '<details class="tl-more" data-tl="advanced"><summary>Repeated readings and smaller steps</summary>'+
      '<label class="tl-select"><span>Readings per flag</span><select data-tl="reps"><option value="1">1 reading</option><option value="5">Average 5</option><option value="20">Average 20</option></select></label>'+
      '<label class="tl-check"><input type="checkbox" data-tl="shrink"> Shrink a and c after each step</label>'+
      '<p class="tl-small">At step k, the lecture uses a<sub>k</sub> = a/(A + k + 1)<sup>α</sup> and c<sub>k</sub> = c/(k + 1)<sup>γ</sup>. Here A = 0, α = 0.602 and γ = 0.101. Averaging costs two readings per pair and reduces random variation.</p></details>'+
      '<div class="tl-comp"><div><span>Left reading</span><strong data-tl="left"></strong></div><div><span>Right reading</span><strong data-tl="right"></strong></div></div>'+
      '<div class="tl-score"><span>Next move</span><strong data-tl="move"></strong></div>'+
      '<p class="tl-small" data-tl="current"></p></section>');
    let x=-3, k=0, pair=0, c=.6, a=.5, noise=0, reps=1, shrink=false, phase=-1, demo;
    const bowl=v=>v*v*.5;
    function read() {
      const ck=c/(shrink?(k+1)**.101:1), ak=a/(shrink?(k+1)**.602:1);
      const val=(sign,side)=>{
        let sum=0;
        for(let i=0;i<reps;i++) sum+=bowl(x+sign*ck)+noise*jitter(pair,side,i);
        return sum/reps;
      };
      const l=val(-1,0),r=val(1,1),slope=(r-l)/(2*ck);
      const raw=x-ak*slope, next=clamp(raw,-4,4);
      return {ck,ak,l,r,slope,next,clipped:next!==raw};
    }
    function graph(m) {
      const X=v=>31+(v+5)/10*438,Y=v=>179-v*10.0;
      const currentX=X(x), currentY=Y(bowl(x));
      const nextX=X(m.next),direction=m.next>=x?1:-1;
      const curve='M31 '+Y(bowl(-5))+' Q250 '+Y(-12.5)+' 469 '+Y(bowl(5));
      const flag=(pos,height,side)=>{
        const px=X(pos), py=Y(height), top=py-24, sign=side==='L'?-1:1;
        return '<path d="M'+px+' '+py+'V'+top+'" stroke="#28796c" stroke-width="1.8"/>'+
          '<path d="M'+px+' '+top+'l'+(sign*14)+' 4 L'+px+' '+(top+9)+'Z" fill="#24796a"/>'+
          '<circle cx="'+px+'" cy="'+py+'" r="3.6" fill="white" stroke="#1b6658" stroke-width="2"/>'+
          '<text x="'+(px+sign*11)+'" y="'+(top-6)+'" text-anchor="middle" class="tl-map-label">'+side+'</text>';
      };
      let markup='<path d="'+curve+' L469 192H31Z" class="tl-bowl-fill"/>'+
        '<path d="'+curve+'" class="tl-bowl-line"/><path d="M31 193H469" class="tl-baseline"/>';
      for(const tick of [-4,-2,0,2,4]) markup+='<path d="M'+X(tick)+' 193v5" class="tl-baseline"/>'+
        '<text x="'+X(tick)+'" y="213" text-anchor="middle" class="tl-tick">'+(tick===0?'0 · bottom':tick)+'</text>';
      markup+=flag(x-m.ck,m.l,'L')+flag(x+m.ck,m.r,'R')+
        '<circle cx="'+currentX+'" cy="'+currentY+'" r="7" fill="#eb824a" stroke="#713b27" stroke-width="1.6"/>'+
        '<text x="32" y="25" class="tl-map-label">Ball at '+fmt(x)+'</text>';
      if(Math.abs(nextX-currentX)>5) {
        const y=232;
        markup+='<path d="M'+currentX+' '+y+'H'+nextX+'" stroke="#b75e31" stroke-width="2.7"/>'+
          '<path d="M'+nextX+' '+y+' l'+(-6*direction)+' -4 v8z" fill="#b75e31"/>'+
          '<circle cx="'+currentX+'" cy="'+y+'" r="3" fill="#b75e31"/>';
      }
      get(el,'bowl').innerHTML=markup;
    }
    function display(note='') {
      const m=read(),diff=m.next-x;
      get(el,'c').value=c;get(el,'a').value=a;
      get(el,'c-value').textContent=fmt(c);get(el,'a-value').textContent=fmt(a,1);
      get(el,'noise').value=noise;get(el,'reps').value=reps;get(el,'shrink').checked=shrink;
      get(el,'left').textContent=fmt(m.l);get(el,'right').textContent=fmt(m.r);
      get(el,'move').textContent=Math.abs(diff)<.005?'Stay here':(diff>0?'Right':'Left')+' to '+fmt(m.next);
      get(el,'current').textContent='Step '+k+' · using c = '+fmt(m.ck)+' and a = '+fmt(m.ak)+'.'+(m.clipped?' The wall caps this move.':'');
      const side=m.l===m.r?'The two flags read the same height.':
        'The '+(m.l<m.r?'left':'right')+' flag reads lower. The arrow shows the next move.';
      get(el,'caption').textContent=note||side;
      graph(m);
    }
    function step() {
      const m=read(),old=x;
      x=m.next;k++;pair++;
      return 'Moved from '+fmt(old)+' to '+fmt(x)+'. '+(Math.abs(x)<.005?'The ball reached the bottom.':
        old*x<0?'It crossed the bottom in one step.':Math.abs(x)<Math.abs(old)?'The ball is closer to the bottom.':
        Math.abs(x)>Math.abs(old)?'The ball is farther from the bottom.':'Its distance to the bottom stayed the same.');
    }
    function initial() {x=-3;k=0;pair=0;}
    const stages=[
      [0,()=>{initial();a=.5;c=.6;noise=0;reps=1;shrink=false;return 'The right flag is lower. The orange arrow points toward the bottom.';}],
      [6,()=>step()],
      [12,()=>{initial();a=1.6;return 'Try a bigger step from the same spot. Look where the arrow ends.';}],
      [18,()=>step()],
      [24,()=>{x=-1.2;k=0;c=.05;a=.5;noise=.8;reps=1;shrink=false;pair=0;
        while(pair<60 && read().slope<0)pair++;
        return 'These close flags get shaky readings. This time the left flag looks lower and the arrow points uphill.';}],
      [31,()=>{c=.75;return 'Move the flags farther apart. With the same noise, the real height difference is easier to see.';}],
      [38,()=>{reps=20;shrink=true;get(el,'advanced').open=true;return 'Average twenty readings at each flag. Repeated readings smooth the random wobble.';}],
      [42,()=>step()]
    ];
    function stage(seconds) {
      const target=stages.findLastIndex(row=>seconds>=row[0]);
      let note='';
      while(phase<target) {phase++;note=stages[phase][1]();}
      if(note) display(note);
    }
    demo=window.OptUI.demo(get(el,'demo'),{onStart(){phase=-1;stage(0);},onTick:stage,onFinish(){stage(45);}});
    function stopDemo(){demo.reset();phase=-1;}
    for (const name of ['c','a','noise','reps','shrink']) {
      const node=get(el,name);
      node.addEventListener(name==='c'||name==='a'?'input':'change',()=>{
        stopDemo();
        c=+get(el,'c').value;a=+get(el,'a').value;noise=+get(el,'noise').value;
        reps=+get(el,'reps').value;shrink=get(el,'shrink').checked;display();
      });
    }
    get(el,'step').onclick=()=>{stopDemo();display(step());};
    get(el,'read').onclick=()=>{stopDemo();pair++;display(noise?'The flags measured the same spots again. Their readings can change.':'With noise off, measuring again gives the same two heights.');};
    get(el,'restart').onclick=()=>{stopDemo();initial();display();};
    display();
    return ()=>demo.destroy();
  }
  window.TrafficLab={mount(el,id){
    if(id==='traffic') return traffic(el);
    if(id==='gains') return gains(el);
    throw new Error('Unknown traffic lab lesson: '+id);
  }};
})();
