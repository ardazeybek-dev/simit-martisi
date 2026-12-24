// A phone that stays slow at the lowest quality: one more resolution step, then a steady 30 fps; two capped flights in a row start the next one capped.
// Usage: PORT=8791 node tests/slowphone.cjs
const path=require('path');const pw=require(path.join(process.env.APPDATA,'npm/node_modules/@playwright/cli/node_modules/playwright'));setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},85000).unref();
(async()=>{const b=await pw.chromium.launch({args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2});await c.route(/supabase/,r=>r.abort());
await c.addInitScript(()=>{for(const[k,v]of Object.entries({'reset-2026-10-31':'1','eco-reset-2026-11-09':'1',tut:'true','daily-auto':'"x"'}))localStorage.setItem('simit-martisi-'+k,v);if(!localStorage.getItem('simit-martisi-quality'))localStorage.setItem('simit-martisi-quality',JSON.stringify({q:0,max:0,t:Date.now()}))});
const p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'  ok ':'  FAIL',n,x===undefined?'':x)};
const open=async()=>{await p.goto('http://localhost:'+(process.env.PORT||8765)+'/?weather=clear&city=istanbul');await p.waitForFunction(()=>window.__game&&__game.state==='title')};
const fly=()=>p.evaluate(()=>{__game.startGame();__game.setGod(true)}).then(()=>p.waitForFunction(()=>__game.state==='play'));
const cnt=()=>p.evaluate(()=>new Promise(r=>{let n=0,raf=0,t0=performance.now(),l=__game.renderer.info.render.frame;const f=()=>{raf++;const k=__game.renderer.info.render.frame;if(k!==l){n++;l=k}if(performance.now()-t0<2500)requestAnimationFrame(f);else r([n/2.5,raf/2.5])};requestAnimationFrame(f)}));
const st=()=>p.evaluate(()=>[__game.quality,__game.deep,__game.cap30,__game.renderer.getPixelRatio(),localStorage.getItem('simit-martisi-cap')]);
await open();await fly();let s=await st();ok('takes off uncapped',!s[2]&&s[0]===0&&s[3]===1.2,s.join(' '));
await p.evaluate(()=>{__game.slowStep(.3)});s=await st();ok('one slow window changes nothing',!s[1]&&!s[2]);
await p.evaluate(()=>{__game.slowStep(.3)});s=await st();ok('GPU-bound: pixel ratio 1',s[1]&&!s[2]&&s[3]===1,s.join(' '));
const a=await cnt();await p.evaluate(()=>{__game.slowStep(.3);__game.slowStep(.3)});s=await st();ok('still slow: capped',s[2]);
const d0=await p.evaluate(()=>[__game.dist,performance.now()]);const q=await cnt();const d1=await p.evaluate(()=>[__game.dist,performance.now()]);
ok('draws ~30 frames',q[0]>=26&&q[0]<=31.5,`before ${a.map(x=>x.toFixed(1))} after ${q.map(x=>x.toFixed(1))}`);
const v=(d1[0]-d0[0])/((d1[1]-d0[1])/1000),sp=await p.evaluate(()=>__game.speed);ok('flight speed unchanged',v>sp*.35&&v<sp*.75||Math.abs(v/sp-1)<.25,`${v.toFixed(1)} m/s, speed ${sp.toFixed(1)}`);
await p.evaluate(()=>localStorage.setItem('simit-martisi-cap',JSON.stringify({n:2,t:Date.now()})));await open();ok('menu is not capped',(await cnt())[0]>31||a[0]<35);await fly();s=await st();ok('starts capped after two capped flights',s[2],s.join(' '));
await p.evaluate(()=>localStorage.setItem('simit-martisi-cap',JSON.stringify({n:2,t:Date.now()-9e7})));await open();await fly();s=await st();ok('tries again after a day',!s[2]);
ok('no page errors',!e.length,e[0]);console.log(bad?'FAILED '+bad:'SLOWPHONE OK');await b.close();process.exit(bad?1:0)})();
