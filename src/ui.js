(function(){
  'use strict';
  const base='https://jtzach.github.io/FDSA-SPSA/';
  function asset(relativePath){
    return window.OPT_SINGLE_FILE ? new URL(relativePath,base).href : relativePath;
  }
  function intro(sentences,formula,meaning){
    const first=sentences.slice(0,2).join(' '), last=sentences.slice(2).join(' ');
    return `<section class="lesson-intro" aria-label="About this experiment"><div><p>${first}</p><p>${last}</p></div><details class="intro-formula" open><summary>Formula</summary><div class="intro-equation">${formula}</div><p class="intro-gloss">${meaning}</p></details></section>`;
  }
  const play='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2.6v10.8l8.7-5.4Z"/></svg>';
  const pause='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 2h3.5v12H3zm6.5 0H13v12H9.5z"/></svg>';
  function demo(root,{onStart,onTick,onFinish}={}){
    const duration=45;
    root.innerHTML=`<div class="demo-player"><button type="button" class="btn demo-button">${play}<span>Play 45 s demo</span></button><span class="demo-meter" aria-hidden="true" hidden><i></i></span><span class="demo-clock" hidden></span></div>`;
    const btn=root.querySelector('button'), meter=root.querySelector('.demo-meter'), clock=root.querySelector('.demo-clock');
    const fill=meter.firstElementChild;
    let mode='ready',elapsed=0,startTime=0,frame=0,destroyed=false;
    function drawState(){
      btn.innerHTML=(mode==='running'?pause:play)+`<span>${{ready:'Play 45 s demo',running:'Pause demo',paused:'Resume demo',complete:'Replay demo'}[mode]}</span>`;
      meter.hidden=clock.hidden=mode==='ready';
      renderTime();
    }
    function renderTime(){
      fill.style.width=`${elapsed/duration*100}%`;
      clock.textContent=mode==='complete'?'45 / 45 s · Done':`${Math.floor(elapsed)} / 45 s`;
    }
    function draw(now){
      if(mode!=='running'||destroyed)return;
      const next=Math.min(duration,Math.max(elapsed,(now-startTime)/1000));
      if(next-elapsed>=.1||next===duration){
        const prev=elapsed;elapsed=next;
        onTick?.(next,prev);
        if(mode!=='running'||destroyed)return;
        if(next===duration){mode='complete';drawState();onFinish?.();return;}
        renderTime();
      }
      frame=requestAnimationFrame(draw);
    }
    function stopFrame(){if(frame)cancelAnimationFrame(frame);frame=0;}
    function toggle(){
      if(destroyed)return;
      if(mode==='running'){stopFrame();mode='paused';drawState();return;}
      if(mode!=='paused'){elapsed=0;onStart?.();onTick?.(0,-1);}
      mode='running';startTime=performance.now()-elapsed*1000;drawState();frame=requestAnimationFrame(draw);
    }
    function visibility(){if(document.hidden&&mode==='running')toggle();}
    function reset(){stopFrame();elapsed=0;mode='ready';drawState();}
    btn.addEventListener('click',toggle);
    document.addEventListener('visibilitychange',visibility);
    return {reset,destroy(){destroyed=true;stopFrame();btn.removeEventListener('click',toggle);document.removeEventListener('visibilitychange',visibility);}};
  }
  window.OptUI={asset,intro,demo};
})();
