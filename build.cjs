(function(){
  'use strict';
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const here=__dirname,src=path.join(here,'src');
  const scriptNames=['ui.js','search-math.js','search.js','traffic.js','ci-study.js','coverage.js','normal.js','cases.js','planner.js','study.js','home.js','app.js'];
  const styleNames=['main.css','home.css','search.css','traffic.css','study.css','confidence.css','coverage.css','cases.css','planner.css'];
  const portrait='data:image/png;base64,'+fs.readFileSync(path.join(here,'assets','vletsas.png')).toString('base64');
  const scripts=scriptNames.map(name=>{
    const code=fs.readFileSync(path.join(src,name),'utf8').replace('__OPT_PORTRAIT__',()=>portrait);
    new vm.Script(code,{filename:name});
    if(/<\/script/i.test(code))throw new Error('Embedded script terminator in '+name);
    return `\n/* ${name} */\n${code}`;
  }).join('\n');
  const styles=styleNames.map(name=>fs.readFileSync(path.join(src,name),'utf8')).join('\n');
  const template=fs.readFileSync(path.join(src,'shell.html'),'utf8');
  function render(standalone){
    return template.replace('/*__STYLES__*/',()=>styles).replace('/*__SCRIPTS__*/',()=>`window.OPT_SINGLE_FILE=${!!standalone};\n${scripts}`);
  }
  fs.writeFileSync(path.join(here,'index.html'),render(false));
  const output=process.argv[2];if(output)fs.writeFileSync(path.resolve(output), render(true));
  console.log('Built index.html'+(output?' and '+path.basename(output):''));
})();
