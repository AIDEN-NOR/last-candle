// Dependency-free simulation of the shipped HTML. Use Chrome tests for real rendering and audio.
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const canvas={style:{},getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})}
const stored=new Map()
const context=vm.createContext({
 console,assert,
 window:{addEventListener(){}},
 document:{getElementById:()=>canvas,createElement:()=>canvas,addEventListener(){}},
 matchMedia:()=>({matches:false}),requestAnimationFrame:()=>{},
 localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)}
})
vm.runInContext(script,context,{timeout:5000})
vm.runInContext(`
assert(loaded)
assert.equal(phase,'menu')
assert.equal(checkpoint,null)
begin()
assert(validPoint(checkpoint))
const initial=JSON.stringify(checkpoint)
startBell()
for(let i=0;i<60;i++)tick()
assert.equal(JSON.stringify(checkpoint),initial)
go('menu');restore()
assert.equal(r,0)
assert.equal(phase,'story')
assert.equal(p.bell,undefined)
let wins=0,ended=0
for(let hero=0;hero<3;hero++)for(let mode=0;mode<3;mode++)for(let route=0;route<2;route++){
 profile.hero=hero;profile.mode=mode;start(true)
 seed=3891+hero*134+route*7+mode;room()
 for(let n=0;n<45000;n++){
  if(phase==='story')advance(route)
  if(phase==='pick'){
   assert.equal(new Set(choices).size,2)
   assert(choices.every(g=>up[g]&&!p.loot.includes(g)))
   pick(route)
  }
  if(phase==='won'||phase==='lost')break
  tick()
  if(n%100===0){
   assert(Number.isFinite(p.x+p.y+p.h+p.pow))
   assert(shots.every(s=>Number.isFinite(s.u+s.v)))
  }
 }
 assert(['won','lost'].includes(phase))
 if(phase==='won'){assert.equal(r,9);wins++;ended|=p.city?1:2}
}
assert.equal(ended,3)
console.log('Campaign wins:',wins,'/ 18')
profile.hero=0;profile.mode=1;begin()
for(const id of [1,4,8]){
 r=id;room();spawn()
 for(const e of en)e.w=0
 ;[p.x,p.y]=altars[id]
 for(let i=0;i<30;i++)kindle()
}
assert.equal(countMem(),3)
go('won');draw()
assert.equal(profile.ends,4)
let goldBefore=profile.coins;finishRun();assert.equal(profile.coins,goldBefore)
assert.equal(checkpoint,null)
console.log('Checkpoints, rewards and endings OK')
`,context,{timeout:60000})
