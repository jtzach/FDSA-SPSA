(async function(){
  'use strict';
  const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
  const {pathToFileURL}=require('node:url');
  const {chromium}=require('playwright');
  const target=process.argv[2]||pathToFileURL(path.resolve(__dirname,'..','index.html')).href;
  const opts=process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:process.platform==='win32'?{channel:'msedge'}:{};
  const browser=await chromium.launch({headless:true,...opts});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}), errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    if(target.startsWith('file:'))await page.context().setOffline(true);
    await page.goto(target);
    const shot=async n=>{if(process.env.QA_SHOTS){fs.mkdirSync(process.env.QA_SHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.QA_SHOTS,n+'.png')});}};
    const route=async(id,selector)=>{await page.evaluate(hash=>{location.hash=hash},id);await page.locator(selector).first().waitFor({state:'attached'});};
    const expectText=async(selector,re)=>assert.match(await page.locator(selector).innerText(),re);
    await page.locator('.byline img').evaluate(img=>img.decode());
    assert.equal(await page.locator('.lesson-card').count(),6);
    await shot('home');
    await page.locator('[data-dir="1"]').click();
    await expectText('[data-hill=status]',/Downhill/);
    await page.locator('[data-hill=reset]').click();
    for(let i=0;i<4;i++)await page.locator('[data-dir="1"]').click();
    await expectText('[data-hill=status]',/bottom/);
    for(const id of ['fdsa','spsa']){
      await page.locator('.brand').click();await page.locator(`.card-${id}`).click();
      await page.locator('[data-search=map] svg').waitFor();
      await page.locator('[data-search=reset]').click();
      const p=id==='fdsa'?4:2;
      for(let j=1;j<=p;j++)await page.locator('[data-search=next]').click();
      await expectText('[data-search=calls]',new RegExp(`^${p} readings`));
      await page.locator('[data-search=next]').click();
      await expectText('[data-search=moves]',/^1 move/);
      if(id==='fdsa')await shot('fdsa');
    }
    await route('compare','[data-search=ledger]');
    await page.locator('.sl-settings summary').click();await page.locator('[data-search=dims]').selectOption('20');
    await page.locator('[data-search=all]').click();
    await expectText('[data-search=tickets]',/80 \/ 80/);
    const counts=await page.locator('.sl-tally').allInnerTexts();
    assert.match(counts[0],/40 readings/);assert.match(counts[1],/2 readings/);
    await shot('compare');
    await route('traffic','[data-tl=prior]');
    await page.locator('[data-tl=swap]').click();
    await expectText('[data-tl=loss]',/^0([.,]0+)?$/);
    await page.locator('[data-tl=prior]').check();
    assert.ok(parseFloat(await page.locator('[data-tl=loss]').innerText())>0);
    await shot('traffic');
    await route('gains','[data-tl=move]');await page.locator('[data-tl=step]').click();await expectText('[data-tl=current]',/Step 1/);
    await route('practice','[data-study-form]');await page.getByLabel('Left',{exact:true}).check();
    await page.locator('[type=submit]').click();await expectText('[data-study-score]',/^1 of 8/);
    await route('notes','[data-study-file]');assert.equal(await page.locator('[data-study-file]').count(),2);
    const statistics = [['confidence','[data-cov=count]'],['normal','[data-normal=plot]'],['cases','[data-case=result]'],['planner','[data-plan=result]']];
    await page.locator('.main-nav a[href="#confidence"]').click();
    await expectText('[data-cov=count]', /19.*20/);
    await shot('confidence');
    await page.locator('[data-cov=many]').click();
    await expectText('[data-cov=count]', /120/);
    await page.locator('.ci-tabs a[href="#normal"]').click();
    await expectText('[data-normal=answer]', /90.88/);
    await shot('normal');
    await page.locator('[data-view=middle]').click();
    await expectText('[data-normal=answer]', /14.12.*25.88/);
    await page.locator('[data-view=mean]').click();
    await expectText('[data-normal=meaning]', /0.75/);
    await route('cases','[data-case=result]');
    await expectText('[data-case=result]', /2.14/);
    await page.locator('[data-case-id="1"]').click();
    await expectText('[data-case=result]', /59.8/);
    await page.locator('[data-case-id="2"]').click();
    await expectText('[data-case=result]', /43.9/);
    await shot('cases');
    await route('planner','[data-plan=result]');
    await expectText('[data-plan=result]', /69/);
    await page.locator('[data-plan=modes]').click();
    await expectText('[data-plan=result]', /2.?305/);
    await shot('planner');
    await route('exercises','[data-study-form]');
    await page.locator('[data-study-select]').selectOption('10');
    await page.locator('input[type=number]').fill('37');
    await page.locator('[type=submit]').click();
    await expectText('[data-study-score]',/^1 of 12/);
    await shot('exercises');
    await route('downloads','.ci-library');
    assert.equal(await page.locator('.ci-library a[download][href]').count(),5);
    await shot('downloads');
    await page.clock.install();
    for(const [id,ready] of [...statistics,['home','.hill-card'],['fdsa','[data-search=map]'],['spsa','[data-search=map]'],['compare','[data-search=chart]'],['traffic','[data-tl=gate]'],['gains','[data-tl=bowl]']]){
      await route(id,ready);await page.locator('.demo-button').click();await page.clock.fastForward(7000);
      await page.locator('.demo-button').click();const frozen=await page.locator('.demo-clock').innerText();await page.clock.fastForward(3000);assert.equal(await page.locator('.demo-clock').innerText(),frozen);
      await page.locator('.demo-button').click();await page.clock.fastForward(40000);
      await expectText('.demo-button',/Replay/);await expectText('.demo-clock',/45 \/ 45/);
      if(id!=='home')assert.ok(await page.locator('.lesson-intro details.intro-formula').evaluate(x=>x.open));
    }
    await page.locator('#theme').click();await page.locator('#present').click();assert.ok(await page.locator('html').evaluate(x=>x.classList.contains('dark')&&x.classList.contains('present')));
    await shot('dark-projection');await page.locator('#present').click();await page.locator('#theme').click();
    await page.setViewportSize({width:360,height:800});
    for(const [id,ready] of [...statistics,['downloads','.ci-library'],['exercises','[data-study-form]']]){
      await route(id,ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile overflow at '+id);
      await shot('phone-'+id);
    }
    for(const [id,ready] of [['home','.hill-card'],['fdsa','[data-search=map]'],['spsa','[data-search=map]'],['compare','[data-search=chart]'],['traffic','[data-tl=gate]'],['gains','[data-tl=bowl]'],['notes','[data-study-file]'],['practice','[data-study-form]']]){
      await route(id,ready);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile overflow at '+id);
      if(id==='home'||id==='spsa')await shot('mobile-'+id);
    }
    assert.deepEqual(errors,[]);
    console.log('Verified both topics, quizzes, five material links, ten demo routes with pause/replay, theme, projection and mobile views.');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
