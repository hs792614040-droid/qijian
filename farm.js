// 栖间 · 晴坡菜园。作物用时间戳结算，照料和采摘只在用户操作时发生。
(()=>{
'use strict'
const {icon:I}=G
window.ICONS['shopping-basket']='<path d="M3 10h18l-2 10H5zM2 10h20M6 10l4-7m8 7-4-7M9 14v3m6-3v3"/>'
const crops=[
 ['lettuce','生菜',0,0,25,4,[]],
 ['carrot','胡萝卜',0,2,60,7,['weed']],
 ['tomato','番茄',2,4,150,11,['pollinate']],
 ['berry','草莓',4,6,300,16,['weed','pollinate']],
 ['corn','甜玉米',6,8,600,22,['weed','pollinate']],
 ['pumpkin','南瓜',9,12,1200,32,['weed','pollinate']]
].map(([art,name,unlock,price,time,value,care],i)=>({art,name,unlock,price,time,value,care,i}))
const land=[0,0,0,2,5,9]
const meals={
 wrap:[[0,1],[1,1]],
 rice:[[2,2],[1,1]],
 crepe:[[3,2]],
 chowder:[[4,1],[5,1]]
}
const zero=()=>Array(6).fill(0)
const fresh=()=>({beds:Array(6).fill(null),last:Array(6).fill(-1),stock:zero(),picked:zero(),cooked:0,goal:null})
const amount=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9
const index=i=>Number.isInteger(i)&&i>=0&&i<6
const six=(list,fn)=>Array.isArray(list)&&list.length===6&&list.every(fn)
const valid=f=>!!f&&(f.goal==null||typeof f.goal==="string"&&Object.hasOwn(meals,f.goal))&&six(f.stock,amount)&&six(f.picked,amount)&&amount(f.cooked)&&six(f.last,x=>x===-1||index(x))&&
 six(f.beds,p=>p===null||p&&index(p.crop)&&Number.isSafeInteger(p.start)&&p.start>=0&&p.start<8.64e15&&
 (p.speed==null||[1,1.1,1.2].includes(p.speed))&&amount(p.done)&&p.done<=crops[p.crop].care.length&&(!p.done||p.start>0))
const s=()=>G.s.farm, sum=a=>a.reduce((x,y)=>x+y,0), total=()=>sum(s().picked)
const plant=k=>`<img class="veg" alt="" draggable="false" src="art/grow-${typeof k==='number'?crops[k].art:k}.webp">`
const btn=(a,t,cl='',attr='')=>`<button type="button" class="${cl}" data-grow="${a}" ${attr}>${t}</button>`
const clock=seconds=>seconds<60?seconds+'秒':Math.floor(seconds/60)+'分'+(seconds%60?seconds%60+'秒':'')
const root=()=>document.querySelector('#pages [data-page="gardenFarm"] .farm')
const steps={water:'浇水',weed:'除草',pollinate:'授粉',ripe:'收获'}
const symbols={water:'droplet',weed:'sprout',pollinate:'flower-2',ripe:'check'}
let pane='seed',selected=0,saving=false, timer,modal,close,activeTask
function stage(i,now=Date.now()){
 const p=s().beds[i]
 if(land[i]>total())return {action:'locked'}
 if(!p)return {action:'empty'}
 const c=crops[p.crop]
 const speed=p.speed||1,elapsed=p.start?Math.max(0,(now-p.start)*speed/1000):0
 const progress=Math.min(1,elapsed/c.time)
 const gate=[.4,.73][p.done]
 const task=c.care[p.done]
 const action=!p.start?'water':task&&progress>=gate?task:progress>=1?'ripe':'grow'
 return {action,c,p,progress,task,wait:Math.max(0,Math.ceil((c.time*(task?gate:1)-elapsed)/speed)),left:Math.max(0,Math.ceil((c.time-elapsed)/speed))}
}
function yieldFor(i,k){return s().last[i]!==-1&&s().last[i]!==k?2:1}
function bed(i,d=stage(i)){
 const {action:a,c,progress:p,task,wait}=d
 const last=s().last[i],open=a==='empty',locked=a==='locked'
 let text=locked?'收获 '+land[i]+' 次开放':open?pane==='seed'?'种'+crops[selected].name+(yieldFor(i,selected)>1?' ×2':''):'选种子':a==='grow'?clock(wait)+'后'+(steps[task]||'成熟'):steps[a]
 let contents=''
 if(open)contents=`${last>=0?`<span class="bed-name">上茬 · ${crops[last].name}</span>`:''}<span class="bed-plus">${I('plus',24)}</span>`
 else if(locked)contents=`<span class="bed-plus">${I('lock-keyhole',20)}</span>`
 else if(a==='water')contents='<span class="grain-row"><i></i><i></i><i></i></span>'
 else{
  const art=a==='ripe'?c.i:p<.38?'sprout':p<.73||task?'bud':c.i
  contents=`<span class="plant-row ${a==='ripe'?'lush':''}">${plant(art)}${plant(art)}${plant(art)}</span>`
 }
 const attr=`data-phase="${d.c?(p<.38?0:p<.73?1:2):0}" data-stage="${a}" aria-label="第 ${i+1} 块地，${c?c.name+'，':open&&last>=0?'上茬'+crops[last].name+'，':''}${text}"`
 return btn('bed:'+i,`<span class="box-soil"></span>${contents}
 ${c?`<span class="bed-name">${c.name}${yieldFor(i,c.i)>1?' ×2':''}</span>`:''}
 <span class="grow-label">${symbols[a]?I(symbols[a],15):''}<span>${text}</span></span>
 ${a==='grow'?`<span class="growth"><i style="width:${p*100}%"></i></span>`:''}`,'crop-bed',attr)
}
function stats(){
 const t=total()
 return `<button type="button" class="field-link" data-q="flowerField" aria-label="进入薰衣草花圃，紫花 ${G.s.clovers} 株，蓝花 ${G.s.trail.blue} 株">${G.pic('clover',25)}<b>${G.s.clovers}</b>${G.pic('lucky',25)}<b>${G.s.trail.blue}</b> 花圃 ${I('chevron-right',14)}</button>
 <span>${I('sprout',19)}已收获 <b>${t}</b> 次</span>
 ${btn('guide',I('circle-help',20)+'玩法','how')}`
}
function harvestPlan(key){
 const f=s()
 const parts=meals[key].map(([i,n])=>{
  const crop=crops[i],missing=need(i,n)
  const growing=f.beds.reduce((sum,b,j)=>sum+(b?.crop===i?yieldFor(j,i):0),0)
  const label=!missing?'已备好':growing>=missing?'地里有 '+growing+' 份':crop.unlock>total()?'还差 '+(crop.unlock-total())+' 次收获':'再种 '+(missing-growing)+' 份'
  return btn('plan:'+i,plant(i)+`<span>${crop.name} ${Math.min(n,f.stock[i])}/${n}<small>${label}</small></span>`,'ingredient',missing?'':'disabled')
 })
 const ready=meals[key].every(([i,n])=>!need(i,n))
 return `<div class="harvest-plan"><div class="goal-name">${G.pic(key,45)}<span><small>正在备菜</small><b>${G.items[key].name}</b></span>${btn("stop",I("x",17),"stop-plan",'aria-label="取消备菜"')}</div><div class="goal-rows">${parts.join("")}${ready?btn("cook:"+key,"制作","solid"):""}</div></div>`
}
function milestone(){
 if(s().goal)return harvestPlan(s().goal)
 const t=total(),next=crops.find(c=>c.unlock>t)
 return `<div class="milestone">${next?plant(next.i):I('sparkles',25)}
 <div>${next?'再收获 '+(next.unlock-t)+' 次解锁'+next.name:'六种作物都已解锁'}<small>${t?'同一块地换种别的作物，收成翻倍。':'点空地播种，再点一次浇水。'}</small></div></div>`
}
function seedList(){
 const t=total(),choice=crops[selected]
 return `<div class="seed-list">${crops.map(c=>{
  const locked=c.unlock>t
  return btn('seed:'+c.i,`${plant(c.i)}<span><b>${c.name}</b><small>${clock(Math.ceil(c.time/G.seven.boost()))} · ${c.care.length+1} 次照料</small></span>
  <span class="price">${locked?I('lock-keyhole',14)+' '+c.unlock+' 次':c.price?G.pic('clover',20)+' '+c.price:'免费'}</span>`,'seed '+(locked?'unopened':''),`aria-pressed="${c.i===selected}"`)
 }).join('')}</div>
 <div class="seed-guide">${I('droplet',18)}<span>${choice.name} · 浇水${choice.care.map(k=>' → '+steps[k]).join('')} → 收获</span></div>
 <p class="farm-tip">播种时按地块扣费。薰衣草可以自己种，也能用收成换。</p>`
}
function basket(){
 return `<div class="seed-list">${crops.map(c=>btn('sell:'+c.i,`${plant(c.i)}<span><b>${c.name} × ${s().stock[c.i]}</b><small>已采收 ${s().picked[c.i]} 次</small></span><span class="price">卖一份 ${G.pic('clover',18)}+${c.value}</span>`,'seed',s().stock[c.i]?'':'disabled')).join('')}</div><p class="farm-tip">只出售菜篮里的收成。想给小猫做便当，可以先留一些。</p>`
}
const need=(i,n)=>Math.max(0,n-s().stock[i])
function kitchen(){
 return `<div class="meal-list">${Object.entries(meals).map(([key,list])=>{
  const missing=list.some(([i,n])=>need(i,n))
  const owned=G.s.inv[key]||0
  return `<div class="recipe"><div>${G.pic(key,51)}<div><b>${G.items[key].name}</b><small>${list.map(([i,n])=>`<span class="${need(i,n)?'lack':''}">${crops[i].name} ${s().stock[i]}/${n}</span>`).join('　')}</small></div>
  ${missing?btn(s().goal===key?'stop':'goal:'+key,s().goal===key?'取消备菜':'备菜','cook plan'):btn('cook:'+key,'制作','cook')}</div>
  ${owned?`<div class="pack"><small>便当 × ${owned}</small>${G.s.trip?'旅途中':G.s.bag.food===key?'已装入背包':btn('pack:'+key,'装入背包 '+I('backpack',15))}</div>`:''}</div>`
 }).join('')}</div>
 <p class="farm-tip">选「备菜」，菜地旁会列出还缺的食材。数字表示现有数量 / 所需数量。制作一份便当会扣除相应食材。带南瓜玉米汤出行，会多带回一份特产。</p>
 <div class="kitchen-actions">${G.s.bag.food||G.s.trip?'<button type="button" class="solid" data-q="travelNow">'+I('map-pin',17)+(G.s.trip?'查看旅途':'准备出行')+'</button>':''}
 <button type="button" class="sub to-garden" data-back>${I('paw-print',18)}${G.depth()>1?'返回上一层':'回到庭院'}</button></div>`
}
function panel(){
 return `<div class="grow-tabs" role="group" aria-label="菜园工具">${[['seed','种子','sprout'],['basket','菜篮','shopping-basket'],['cook','厨房','flame']].map(([k,t,icon])=>btn('pane:'+k,I(icon,17)+t+(k==='basket'?' '+sum(s().stock):''),'',`aria-pressed="${pane===k}"`)).join('')}</div>
 ${pane==='seed'?seedList():pane==='basket'?basket():kitchen()}`
}
function view(){
 if(crops[selected].unlock>total())selected=0
 return `<section class="farm">
 <header class="farm-head"><h1 tabindex="-1">晴坡菜园</h1><div class="farm-balance">${stats()}</div></header>
 <div class="farm-grid"><div class="grow-left"><div class="field">
 <div class="field-label">${I('sun',17)}<span>${G.seven.skyLabel()}${G.seven.boost()>1?' · 生长加快 '+Math.round((G.seven.boost()-1)*100)+'%':' · 轮作双收'}</span></div>
 <div class="beds">${land.map((_,i)=>bed(i)).join('')}</div></div>
 <div class="farm-line">${milestone()}</div></div>
 <aside class="farm-tools" aria-label="种子、菜篮与厨房">${panel()}</aside></div>
 <div role="status" aria-live="polite" class="grow-status" hidden></div></section>`
}
function say(text){
 const el=root()?.querySelector('.grow-status')
 if(!el)return
 clearTimeout(timer);el.textContent=text;el.hidden=false
 timer=setTimeout(()=>el.hidden=true,3400)
}
function repaint(focus){
 const el=root()
 if(!el)return
 const was=document.activeElement?.dataset.grow
 el.querySelector('.beds').innerHTML=land.map((_,i)=>bed(i)).join('')
 el.querySelector('.farm-balance').innerHTML=stats()
 el.querySelector('.farm-tools').innerHTML=panel()
 el.querySelector('.farm-line').innerHTML=milestone()
 if(focus||was)el.querySelector('[data-grow="'+(focus||was)+'"]')?.focus({preventScroll:true})
}
function live(){
 if(document.hidden||!G.s?.farm)return
 const el=root()
  if(!el)return
 const now=Date.now()
 el.querySelectorAll('.crop-bed').forEach((node,i)=>{
  const d=stage(i,now)
  if(node.dataset.stage!==d.action||d.action==="grow"&&Number(node.dataset.phase)!==(d.progress<.38?0:d.progress<.73?1:2)){
   const focused=document.activeElement===node
   node.outerHTML=bed(i,d)
   if(focused)el.querySelector('[data-grow="bed:'+i+'"]')?.focus({preventScroll:true})
  }else if(d.action==='grow'){
   const text=clock(d.wait)+'后'+(steps[d.task]||'成熟')
   const span=node.querySelector('.grow-label span')
   if(span.textContent!==text){
    span.textContent=text
    node.setAttribute('aria-label','第 '+(i+1)+' 块地，'+d.c.name+'，'+text)
    node.querySelector('.growth i').style.width=d.progress*100+'%'
   }
  }
 })
}
setInterval(live,500)
document.addEventListener('visibilitychange',live)

async function change(mutate,focus,fx){
 if(saving)return
 saving=true
 const state=G.s
 const before={farm:structuredClone(state.farm),inv:{...state.inv},bag:{...state.bag},clovers:state.clovers,discovered:{...state.discovered},events:state.events.slice()}
 try{
  const message=mutate()
  if(!message)return
  if(!await G.save({silent:true})){
   Object.assign(state,before);repaint();say('保存失败，本次操作已撤回。请检查本机存储。');return
  }
  if(state!==G.s)return
  repaint(focus);say(message)
  if(fx&&root()){
   const target=root().querySelector('[data-grow="'+focus+'"]')
   if(target)target.classList.add(fx)
  }
 }finally{saving=false}
}
function care(i,d){
 const weed=d.action==='weed'
 const text=weed?'点掉三丛杂草，让菜苗多晒一点太阳。':'轻点三朵花，帮它们传递花粉。'
 activeTask={i,plot:d.p,step:d.p.done}
 modal(d.c.name+' · '+steps[d.action],`<p>${text}</p><div class="care-scene">${plant('soil')}${plant('bud')}
 ${[0,1,2].map(j=>btn('tend:'+j,I(weed?'sprout':'flower-2',30),'target '+(weed?'weed':'pollen'),`aria-label="${steps[d.action]} 第 ${j+1} 处"`)).join('')}</div>
 <p class="care-count" role="status">已完成 0 / 3</p>`)
}
function tend(b){
 const task=activeTask
 if(!task||b.disabled)return
 const d=stage(task.i)
 if(d.p!==task.plot||d.p?.done!==task.step||!['weed','pollinate'].includes(d.action)){close();return}
 b.disabled=true
 const next=document.querySelectorAll('#sheet .target:not(:disabled)')
 document.querySelector('#sheet .care-count').textContent='已完成 '+(3-next.length)+' / 3'
 if(next.length){next[0].focus({preventScroll:true});return}
 activeTask=null;close()
 change(()=>{d.p.done++;const next=stage(task.i);return d.c.name+'已'+steps[d.action]+'，'+(next.action==='ripe'?'可以收获了。':next.action==='grow'?clock(next.wait)+'后可以'+(steps[next.task]||'收获')+'。':'接着点菜地'+steps[next.action]+'。')},'bed:'+task.i,'just-watered')
}
function useBed(i){
 const f=s(),d=stage(i),{action:a,c,p}=d,key='bed:'+i
 if(a==='locked')return say('再收获 '+(land[i]-total())+' 次，就能开垦这块地。')
 if(a==='empty'){
  if(pane!=='seed'){pane='seed';repaint('pane:seed');say('选好种子，再点空地播种。');return}
  const seed=crops[selected]
  if(seed.unlock>total())return
  if(G.s.clovers<seed.price)return say('薰衣草不足。先种免费的生菜，或去菜篮卖些菜。')
  return change(()=>{
   G.s.clovers-=seed.price
   f.beds[i]={crop:selected,start:0,done:0}
   return '种下了'+seed.name+'。点这块地浇水，就会开始生长。'
  },key,'just-sown')
 }
 if(a==='water')return change(()=>{p.start=Date.now();p.speed=G.seven.boost();const next=stage(i);return c.name+'已浇水，'+(next.task?clock(next.wait)+'后记得'+steps[next.task]+'。':clock(next.left)+'后可以收获。')},key,'just-watered')
 if(a==='grow'){
  const needed=d.task?'再等 '+clock(d.wait)+' 就能'+steps[d.task]+'。':'照料已完成。'
  return say(c.name+'还需 '+clock(d.left)+' 长成。'+needed)
 }
 if(a==='weed'||a==='pollinate')return care(i,d)
 if(a==='ripe')return change(()=>{
  const n=yieldFor(i,c.i)
  f.stock[c.i]+=n;f.last[i]=c.i;f.picked[c.i]++;f.beds[i]=null
  const unlocked=crops.find(x=>x.unlock===total())
  G.log('在晴坡菜园收获了'+c.name+' ×'+n)
  return '收获'+c.name+' ×'+n+(n===2?' · 轮作加成':'')+(unlocked?'，新种子「'+unlocked.name+'」已解锁！':'，放进了菜篮。')
 },key,'just-picked')
}
function guide(){
 modal('种菜手册',`<div class="grow-guide">
 <h3>从生菜开始</h3><p>选种子，点一块空地播种，再点一次浇水。生菜最多等 25 秒。晴天或小雨会加快首次浇水后的生长。种子播下时才扣薰衣草，生菜一直免费。</p>
 <h3>什么时候照料？</h3><p>地块会提示下一步。胡萝卜要除草，番茄要授粉，后面的作物两样都要。离开页面也会生长，回来补齐照料就能采摘，作物不会枯死。</p>
 <h3>怎样多收一份？</h3><p>同一块地连续两次种不同的作物，就能收两份。每采摘一块地计一次，不按份数计算。</p>
 <h3>收成有什么用？</h3><p>菜篮可以卖菜换薰衣草，厨房可以做旅行便当。点「备菜」后，再点清单里的食材，就能选种或找到对应的菜地。收获 2、5、9 次后各多一块地。</p>
 <div class="grow-index">${crops.map(c=>`<div>${plant(c.i)}${c.name}<small>${s().picked[c.i]?'收获 '+s().picked[c.i]+' 次':c.unlock>total()?c.unlock+' 次解锁':'尚未收获'}</small></div>`).join('')}</div></div>`)
}
function act(b){
 if(saving||!root())return
 const [cmd,k]=b.dataset.grow.split(':'),i=Number(k),f=s()
 if(cmd==='guide')return guide()
 if(cmd==='bed'&&index(i))return useBed(i)
 if(cmd==='tend')return tend(b)
 if(cmd==='pane'){
  pane=k;repaint('pane:'+k);return
 }
 if(cmd==='seed'&&index(i)){
  const c=crops[i]
  if(total()<c.unlock)return say('再收获 '+(c.unlock-total())+' 次解锁'+c.name+'。')
  selected=i;repaint('seed:'+i)
  if(G.s.clovers<c.price)return say('还差 '+(c.price-G.s.clovers)+' 株紫色薰衣草。可以去菜篮卖菜，或先种免费的生菜。')
  const empty=f.beds.findIndex((p,j)=>!p&&land[j]<=total())
  if(empty===-1)return say('地块都种满了，收获后再来播种。')
  const field=root().querySelector('.field')
  if(field.getBoundingClientRect().top<0)field.scrollIntoView({block:'center',behavior:G.s.reduce?'instant':'smooth'})
  say('选好了'+c.name+'，点空地播种。')
 }
 if(cmd==='stop'&&f.goal){
  return change(()=>{f.goal=null;return '已取消备菜，食材都还在。'},'pane:'+pane)
 }
 if(cmd==='plan'&&index(i)){
  const crop=crops[i], amount=meals[f.goal]?.find(x=>x[0]===i)?.[1]
  if(!amount)return
  if(total()<crop.unlock)return say('再收获 '+(crop.unlock-total())+' 次解锁'+crop.name+'。')
  const beds=f.beds.map((p,j)=>p?.crop===i?j:-1).filter(j=>j>=0)
  const j=beds.find(j=>stage(j).action==='ripe')??beds.find(j=>stage(j).action!=='grow')??beds[0]
  if(j!==undefined&&beds.reduce((n,t)=>n+yieldFor(t,i),0)>=need(i,amount)){
   const target=root().querySelector('[data-grow="bed:'+j+'"]')
   target.focus({preventScroll:true});target.scrollIntoView({block:'center'})
   target.classList.add('find-bed');setTimeout(()=>target.classList.remove('find-bed'),1800)
   return say(crop.name+'在第 '+(j+1)+' 块地，'+(steps[stage(j).action]?'可以'+steps[stage(j).action]+'了。':'正在生长。'))
  }
  pane='seed'
  return act({dataset:{grow:'seed:'+i}})
 }
 if(cmd==='sell'&&index(i)&&f.stock[i]>0){
  const c=crops[i]
  return change(()=>{f.stock[i]--;G.s.clovers+=c.value;G.log('卖出'+c.name+'，获得 '+c.value+' 株薰衣草');return '卖出一份'+c.name+'，薰衣草 +'+c.value},b.dataset.grow)
 }
 if(!Object.hasOwn(meals,k))return
 const food=G.items[k]
 if(cmd==='goal'){
  const next=meals[k].find(([j,n])=>need(j,n)>f.beds.reduce((count,p,i)=>count+(p?.crop===j?yieldFor(i,j):0),0)&&crops[j].unlock<=total())
  change(()=>{f.goal=k;return '已开始准备'+food.name+'。点清单里的食材可以选种或找地块。'},'stop').then(()=>{
   if(root()&&s()===f&&f.goal===k){
    pane='seed';selected=next?next[0]:0
    repaint('stop')
    root().querySelector('.harvest-plan').scrollIntoView({block:'nearest'})
   }
  })
  return
 }
 if(cmd==='cook'&&meals[k].every(([j,n])=>!need(j,n))){
  pane='cook'
  return change(()=>{
   if(f.goal===k)f.goal=null
   for(const [j,n] of meals[k])f.stock[j]-=n
   G.s.inv[k]=(G.s.inv[k]||0)+1
   G.s.discovered||={};G.s.discovered[k]=true;f.cooked++
   G.log('用自种的食材做了'+food.name)
   return food.name+'已做好，可以装入背包了。'
  },G.s.trip||G.s.bag.food===k?'pane:cook':'pack:'+k).then(()=>root()?.querySelector('.farm-tools')?.scrollIntoView({block:'nearest'}))
 }
 if(cmd==='pack'&&!G.s.trip&&G.s.inv[k]>0){
  const prev=G.s.bag.food
  return change(()=>{G.s.bag.food=k;return food.name+'已装进背包。'+(prev?'原便当留在物品栏。':'')},'pane:cook')
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-grow]')
 if(b&&!b.disabled)act(b)
})
function headline(){
 const states=land.map((_,i)=>stage(i))
 const target=['ripe','water','weed','pollinate','grow'].map(a=>states.find(d=>d.action===a)).find(Boolean)
 const art='art/grow-'+(target?.c.art||'carrot')+'.webp'
 const text=!target?states.filter(d=>d.action==='empty').length+' 块地可以播种':target.c.name+({ripe:'可以摘了',water:'等着浇水',weed:'该除草了',pollinate:'该授粉了',grow:'正在长'}[target.action])
 return {art,img:plant(target?.c.i??1),ready:target?.action==='ripe',text}
}
function show(cook=false){
 pane=cook?'cook':'seed';selected=0
 if(G.current()==='gardenFarm')G.redraw()
 else G.visitPlace('gardenFarm')
}
G.register({gardenFarm(r){
 r.innerHTML=`<div class="garden-veil q"><article class="garden-plot">
 <header><button data-back>${I('chevron-left',18)}${G.depth()>1?'返回':'回到庭院'}</button><span>寄心庭院</span><button data-close aria-label="关闭菜园">${I('x',20)}</button></header>
 <div class="panel-body">${view()}</div></article></div>`
}})
G.farm={fresh,valid,show,headline,meals,
 setup(api){modal=api.modal;close=api.close;G.openKitchen=()=>show(true)},

 refresh:live}
})()

