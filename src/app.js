(function(){
  'use strict';
  const content=document.querySelector('#content');
  const pages={home:['FDSA & SPSA · Optimization Lab',()=>HomeLab.mount(content)],fdsa:['FDSA · Optimization Lab',slot=>SearchLab.mount(slot,'fdsa')],spsa:['SPSA · Optimization Lab',slot=>SearchLab.mount(slot,'spsa')],compare:['Compare FDSA and SPSA · Optimization Lab',slot=>SearchLab.mount(slot,'compare')],traffic:['Traffic calibration · Optimization Lab',slot=>TrafficLab.mount(slot,'traffic')],gains:['Gains and noise · Optimization Lab',slot=>TrafficLab.mount(slot,'gains')],practice:['Questions · Optimization Lab',slot=>StudyLab.mount(slot,'practice')],notes:['Lecture notes · Optimization Lab',slot=>StudyLab.mount(slot,'notes')]};
  const lessons = [
    ['confidence', 'Sampling', window.CoverageLab],
    ['normal', 'Normal curve', window.NormalLab],
    ['cases', 'Transport examples', window.CasesLab],
    ['planner', 'Sample size', window.PlannerLab],
    ['exercises', 'Exercises', window.StudyLab]
  ];
  for (const [index, [id, title, module]] of lessons.entries()) {
    pages[id] = [title + ' · Confidence intervals', slot => {
      const next = lessons[index + 1];
      slot.innerHTML = `<nav class="ci-tabs" aria-label="Confidence intervals">
        ${lessons.map(([route,label]) => `<a href="#${route}" ${route===id?'aria-current="page"':''}>${label}</a>`).join('')}
      </nav><div class="ci-body"></div><div class="ci-actions">
        <a download="Confidence intervals - Ioannis Tzachristas.pdf" href="${OptUI.asset('materials/confidence-intervals.pdf')}">Download lecture PDF</a>
        ${next ? `<a class="btn primary" href="#${next[0]}">Next · ${next[1]} →</a>` : '<a class="btn" href="#confidence">Back to sampling</a>'}
      </div>`;
      return module.mount(slot.querySelector('.ci-body'),id);
    }];
  }
  pages.downloads = ['Lecture downloads · Optimization Lab', slot => CIStudy.downloads(slot)];
  let unmount=()=>{},current='',demoLaunchFrame=0;
  function route(){
    const tokens=location.hash.slice(1).replace(/^lab\//,'').split('/'), key=tokens[0]||'home';
    if(key==='content'){content.focus();return;}
    const name=Object.hasOwn(pages,key)?key:'home', section=key==='experiments';
    if(name!==current){
      cancelAnimationFrame(demoLaunchFrame);unmount();current=name;
      content.innerHTML=name==='home'?'':'<a class="return" href="#experiments"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m9.5 3-5 5 5 5"/></svg> All experiments</a><div id="lab-page"></div>';
      unmount=pages[name][1](name==='home'?content:content.querySelector('#lab-page'))||(()=>{});
      document.title=pages[name][0];
    }
    const group = lessons.some(([id]) => id === name) ? 'confidence' :
      ['practice','downloads'].includes(name) ? name : 'experiments';
    for(const a of document.querySelectorAll('[data-nav]')){if(a.dataset.nav===group)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
    if(section)document.getElementById('experiments')?.scrollIntoView();else window.scrollTo(0,0);
    if(tokens[1]==='demo')demoLaunchFrame=requestAnimationFrame(()=>content.querySelector('.demo-button')?.click());
  }
  function togglePreference(id,cssClass,root){
    const button=document.getElementById(id);
    try{if(localStorage.getItem('opt-lab-'+id)==='yes')root.classList.add(cssClass);}catch{}
    const sync=()=>button.setAttribute('aria-pressed',String(root.classList.contains(cssClass)));
    sync();
    button.addEventListener('click',()=>{root.classList.toggle(cssClass);sync();try{localStorage.setItem('opt-lab-'+id,root.classList.contains(cssClass)?'yes':'no');}catch{}});
  }
  togglePreference('theme','dark',document.documentElement);togglePreference('present','present',document.documentElement);
  document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();content.focus();});
  window.addEventListener('hashchange',route);route();
})();
