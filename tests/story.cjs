const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await b.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(process.cwd()+'/index.html').href)
  const results=await page.evaluate(()=>{
   let pages=0,maxLines=0,looks=new Set(),ends=new Set()
   const lines=paragraph
   paragraph=(...args)=>{const n=lines(...args);maxLines=Math.max(maxLines,n);return n}
   for(let route=0;route<3;route++){
    profile.hero=route;begin()
    for(let i=0;i<10;i++){
     if(phase!=='story'||r!==i)throw Error('Missing story '+i)
     while(phase==='story'){
      draw();pages++
      const last=beat===chapterLines().length-1
      activate(last&&(r===3||r===7)?route%2:0)
     }
     if(i===3&&p.walked!==(route%2===0))throw Error('Fedia choice')
     if(i===7&&p.city!==(route%2===0))throw Error('City choice')
     if(route===2&&altars[i])p.memories|=1<<i
     if(i!==9){go('pick');draw();activate(0)}
    }
    go('won');ends.add(finalId())
    while(beat<chapterLines().length-1){draw();activate(0)}
    draw();activate(1)
   }
   for(let id=0;id<20;id++){
    box(0,0,640,360,ink);paperDoll(320,180,6,[id]);looks.add(canvas.toDataURL())
    p.loot=[id];go('bag');draw()
   }
   return {pages,maxLines,looks:looks.size,ends:ends.size}
  })
  console.log(results)
  assert.equal(results.looks,20)
  assert.equal(results.ends,3)
  assert(results.maxLines<=3)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
