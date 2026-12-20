require('node:child_process').execFileSync('python3',['tools/yandex.py'])
require('node:fs').mkdirSync('tests/results',{recursive:true})
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const failures=[]
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:720}})
 const page=await ctx.newPage()
 page.on('pageerror',e=>{failures.push(e);console.error(e)})
 await page.route('https://candle.test/**',route=>{
   let isSDK=route.request().url().endsWith('/sdk.js')
   route.fulfill({contentType:isSDK?'text/javascript':'text/html',body:isSDK?
   `window.calls=[];window.hooks={};window.YaGames={init:async()=>({features:{LoadingAPI:{ready(){calls.push('ready')}},GameplayAPI:{start(){calls.push('start')},stop(){calls.push('stop')}}},on:(name,fn)=>hooks[name]=fn})}`:
   require('node:child_process').execFileSync('unzip',['-p','last-candle-yandex.zip','index.html'],{encoding:'utf8'})})
 })
 const press=async(...codes)=>{for(const key of codes)await page.keyboard.press(key)}
 const phase=async value=>assert.equal(await page.evaluate(()=>phase),value)
 await page.goto('https://candle.test/index.html')
 await page.waitForFunction(()=>window.calls?.length)
 await phase('menu')
 assert.equal(await page.evaluate(()=>checkpoint),null)
 await press('Enter','3','Escape','Enter')
 await phase('play')
 await page.evaluate(()=>hooks.game_api_pause());await phase('pause')
 await page.evaluate(()=>hooks.game_api_resume());await press('Escape')
 assert.deepEqual(await page.evaluate(()=>calls),['ready','start','stop','start'])
 await page.evaluate(()=>{go('pick');draw()});await press('1')
 let saved=await page.evaluate(()=>checkpoint)
 assert.equal(saved.room,1)
 await page.reload();await page.waitForFunction(()=>window.calls?.length)
 assert.deepEqual(await page.evaluate(()=>checkpoint),saved)
 await press('Enter','Escape','Enter');await phase('play')
 assert.deepEqual(await page.evaluate(()=>[r,p.hero,p.loot]),[1,2,saved.player.loot])
 await page.evaluate(()=>{p.x=128;p.y=116;spawn();for(let i=0;i<60;i++)tick();draw()})
 assert.equal(await page.evaluate(()=>countMem()),1)
 await page.screenshot({path:'tests/results/garden.png'})
 await page.evaluate(()=>{p.memories=274;go('won');draw()})
 assert.equal(await page.evaluate(()=>profile.ends),4)
 assert.equal(await page.evaluate(()=>checkpoint),null)
 await page.reload();await page.waitForFunction(()=>window.calls?.length)
 assert.equal(await page.evaluate(()=>profile.ends),4)
 await press('ArrowDown','ArrowDown','Enter')
 await phase('journal');await page.screenshot({path:'tests/results/journal.png'})
 await page.evaluate(()=>{localStorage.setItem(SAVE,'{not json')})
 await page.reload();await page.waitForFunction(()=>window.calls?.length)
 await phase('menu')
 await page.evaluate(()=>{localStorage.setItem(SAVE,JSON.stringify({checkpoint:{room:1},mode:800,hero:-1}))})
 await page.reload();await page.waitForFunction(()=>window.calls?.length)
 assert.deepEqual(await page.evaluate(()=>[checkpoint,profile.mode,profile.hero]),[null,2,0])
 await page.evaluate(()=>{profile.mode=1;begin();advance(0);p.coins=18;p.shield=0;p.inv=0;p.h=1;hurt();changed();draw();finishRun()})
 assert.deepEqual(await page.evaluate(()=>[profile.coins,profile.runs,phase]),[18,1,'lost'])
 await page.evaluate(()=>{profile.coins=500;for(let i=0;i<10;i++)buy()})
 assert.deepEqual(await page.evaluate(()=>[profile.coins,profile.level]),[65,5])
 console.log('SDK, checkpoint, altar, ending, shop, damaged save, defeat OK')
 await page.evaluate(()=>{profile.mode=1;begin();go('pause');go('menu');draw()})
 const cp=await page.evaluate(()=>checkpoint)
 await press('ArrowUp','Enter');await phase('bell');await press('Enter')
 await page.evaluate(()=>{for(let i=0;i<185;i++)tick();draw()})
 await page.screenshot({path:'tests/results/bell.png'})
 await page.evaluate(()=>{p.x=55;p.y=75;p.inv=0;p.h=1;p.shield=0;p.warm=27;tick();changed();draw()})
 await phase('lost')
 assert.deepEqual(await page.evaluate(()=>checkpoint),cp)
 assert.equal(await page.evaluate(()=>p.k===profile.record),true)
 await press('ArrowRight','Enter','Enter');await phase('story')
 await page.evaluate(()=>{advance(0);auto=true;for(let i=0;i<24000;i++){if(phase==='pick')pick(0);if(phase==='story')advance(1);if(r===6&&en.length&&en[0].a>=3){for(let j=0;j<12;j++)tick();break}tick()}draw()})
 await page.screenshot({path:'tests/results/ringer.png'})
 const result=await page.evaluate(()=>{
 let runs=[]
 for(let hero=0;hero<3;hero++)for(let mode=0;mode<3;mode++)for(let j=0;j<2;j++){
   profile.hero=hero;profile.mode=mode;profile.level=0
   start(true);seed=3891+hero*134+j*7+mode;room()
   for(let f=0;f<45000;f++){
    if(phase==='story')advance(j)
    if(phase==='pick')pick(j)
    if(['lost','won'].includes(phase))break
    tick()
    if(f%120===0){
      if(!Number.isFinite(p.x+p.y+p.h+p.pow)||shots.some(b=>!Number.isFinite(b.u+b.v)))throw Error('NaN')
      draw()
    }
   }
   runs.push([hero,mode,j,phase,r,t,p.h,p.coins])
 }
 return runs
 })
 console.log(JSON.stringify(result))
 assert(result.every(a=>a[3]==='lost'||a[3]==='won'))
 assert(result.some(a=>a[3]==='won'))
 assert.equal(failures.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
