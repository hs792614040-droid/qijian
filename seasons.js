// 四季相伴。树是已有记录的视图，不复制手记正文。
(()=>{
'use strict'
const {esc:E,icon:I,$}=G
let api
function light(dark){
 const h=new Date().getHours()
 return dark?['lanterns','月下花灯','小船回来了。']:h<11?['dawn','清晨薄雾','小猫醒了，正趴在窗边看雾散开。']:h<16?['noon','午后晴湖','风吹过湖面，窗台上晒着一条尾巴。']:['evening','湖畔暮色','风铃响了。小猫还坐在老地方。']
}
const v=(id,html,cls='',attr='')=>`<button type="button" data-v="${id}" class="${cls}" ${attr}>${html}</button>`
const art=(id,alt='')=>`<img alt="${alt}" src="art/${id}.webp" draggable="false">`
const time=t=>new Date(t).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})
const when=t=>time(t)+' '+new Date(t).toTimeString().slice(0,5)
const mood=['叶子','果实','花朵','星灯'],groups=['手记','旅行','朋友','星瓶']
const story=[
 '我在门口种了一排小萝卜。红的那头朝下，绿的那头给你当路标。',
 '上回走夜路，我把灯芯拨高了一点。原来月光底下，我们俩的影子会碰到一起。',
 '回家才发现，背上扎着一片你院子里的叶子。现在它是我的书签。',
 '我拿一罐蜂蜜去换了两只杯子。天气凉下来，我们就泡花茶。',
 '河水退了，露出一块扁扁的大石头。刚好够我们并排坐着晾脚。',
 '藏在树洞里的果子不见了。春天一到，洞口竟然长出两棵小树。',
 '我在地图的空白处画了一扇窗。从天上飞过时，我认得这盏灯。',
 '我做了一支竹笛，头一天只会响一个音。第二天，窗外有只鸟教了我另一个。'
]
function records(){
 const s=api.read(),a=s.notes.map(n=>({k:0,t:n.time,name:n.mood||'随笔',body:n.text}))
 for(const x of G.s.artworks)if(x.type==='postcard')a.push({k:1,t:x.createdAt,name:x.title,body:x.body,img:x.image})
 G.s.trail.book.forEach((f,i)=>{
  if(!f.met)return
  const [key,name,kind,quote]=G.trail.pals[i]
  a.push({k:2,t:f.first||0,name:kind+' · '+name,pal:key,body:quote+'\n\n相遇 '+f.met+' 次，招待 '+f.hosted+' 次。'+(f.hosted?'\n\n'+name+'留下的便条\n'+story[i]:'\n下次来做客时，请它吃点东西，就能读到它的便条。')})
 })
 const stars=s.stars||[],bottles=new Map(),end=api.nightIndex(stars)
 for(const star of stars){
  const id=star.group??0
  if(id>=end)continue
  if(!bottles.has(id))bottles.set(id,[])
  bottles.get(id).push(star)
 }
 for(const [id,list] of bottles){
  list.sort((a,b)=>a.time-b.time)
  a.push({k:3,t:list[list.length-1].time,name:'第 '+(id+1)+' 瓶星星',body:list.map(n=>time(n.time)+'\n'+n.text).join('\n\n')})
 }
 return a.sort((a,b)=>b.t-a.t)
}
function side(shortcut){
 const journal=shortcut==='journal'
 const link=journal?'<button data-q="journal">'+art('diary')+'<span>心情手记 '+I('chevron-right',15)+'</span></button>':v('tree',art('time-tree')+'<span>时光树 '+I('chevron-right',15)+'</span>')
 return link+`<button data-q="prefs">${I('settings-2',18)}偏好设置</button>`
}
const shortcuts={
 journal:[['letters','envelope','未来信箱'],['tree:1','backpack','旅行明信片'],['year','notebook-pen','年度回忆']],
 shelf:[['breathe','leaf','呼吸练习'],['release','feather','烦恼漂流瓶'],['bed','moon','睡前陪伴']]
}
function links(page){
 if(page==='space'){
  const memories=records(),awards=badgeList(memories)
  const tile=(id,icon,label,count)=>v(id,I(icon,19)+'<span>'+label+'<small>'+count+'</small></span>'+I('chevron-right',18))
  return '<div class="space-links v-keepsakes">'+
   tile('tree','trees','时光树',memories.length+' 份回忆')+
   tile('badges','badge-check','纪念章',awards.filter(([,earned])=>earned).length+' / '+awards.length+' 枚')+'</div>'
 }
 return '<div class="v-links">'+shortcuts[page].map(([key,ic,t])=>v(key,I(ic==='envelope'?'pen-line':ic==='backpack'?'image':ic,20)+t)).join('')+'</div>'
}
function view(){
 const season=G.s.season==='auto'?['winter','spring','summer','fall'][Math.floor((new Date().getMonth()+1)%12/3)]:G.s.season
 const backdrop=document.documentElement.classList.contains('night')?'dusk':{winter:'frost',spring:'courtyard',summer:'midsummer',fall:'maple'}[season]
 return 'url(art/'+backdrop+'.webp)'
}
function yard(){
 const info=api.yardNews(),all=records()
 return `<section class="qintro v-head"><h1 tabindex="-1">庭院</h1>${v('weather',I('sun-moon',18)+'<span>'+skyLabel()+'</span>')}</section>
 <section class="v-spread">
 <button class="v-yard" style="--view:${view()}" data-q="garden"><span><b>${E(info.headline)}</b><small>${E(info.line)}</small><em>走进庭院 ${I('arrow-right',17)}</em></span></button>
 ${v('tree','<span><b>时光树</b><small>'+ (all.length?'枝头有 '+all.length+' 份回忆':'写篇手记，长出第一片叶子')+'</small><em>看看回忆 '+I('arrow-right',17)+'</em></span>','v-tree')}
 </section>
 <div class="v-chapters">${api.yardStrip()}</div>
 <div class="v-tools">${[['layout','chair','布置庭院','家具、石径与木篱'],['map','forest','旅行地图','看足迹与风景印章'],['shop','waffle','小店','食物、摆件与护身符'],['orchard','plant','玻璃温室','种一棵果树']].map(([id,p,title,label])=>v(id,G.pic(p,68)+'<span>'+title+'<small>'+label+'</small></span>')).join('')}</div>`
}
const marks=['<path fill="#a9ef99" d="M5 28Q-1 8 30 3Q32 30 5 28M5 28L24 10" stroke="#407958" stroke-width="1.6"/>','<path d="M17 10Q17 3 26 4Q25 10 17 10" fill="#d2ef7e"/><path d="M16 12C-1 4 4 34 16 29C28 34 34 4 16 12" fill="#fc9256" stroke="#ffe4a1"/><circle cx="11" cy="16" r="2" fill="white"/>','<g fill="#ffbdd5">'+[0,72,144,216,288].map(d=>'<ellipse cx="16" cy="8" rx="6" ry="7" transform="rotate('+d+' 16 16)"/>').join('')+'</g><circle cx="16" cy="16" r="5" fill="#ffd05c"/>','<path d="M16 1L20 11L31 12L23 20L25 31L16 25L7 31L9 20L1 12L12 11Z" fill="#ffe878" stroke="#fff5c4"/>']
const sign=k=>`<svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">${marks[k]}</svg>`
const spots=[[48,20],[31,34],[66,33],[47,46],[15,48],[84,48],[63,53],[29,55]]
let filter=-1,offset=0,activeYear=0
function tree(k=-1,start=0,year=0,focus=''){
 filter=k;offset=start;activeYear=year
 const all=records(),years=[...new Set([new Date().getFullYear(),...all.filter(n=>n.t).map(n=>new Date(n.t).getFullYear())])].sort((a,b)=>b-a)
 const base=year?all.filter(n=>n.t&&new Date(n.t).getFullYear()===year):all
 const indices=new Map(all.map((n,i)=>[n,i]))
 const list=base.map(n=>({...n,i:indices.get(n)})).filter(n=>k===-1||n.k===k),shown=list.slice(start,start+8)
 const options='<label class="v-period">'+I('calendar-days',16)+'<select aria-label="回忆年份" id="v-year"><option value="0">全部年份</option>'+years.map(y=>'<option value="'+y+'" '+(y===year?'selected':'')+'>'+y+' 年</option>').join('')+'</select>'+I('chevron-down',14)+'</label>'
 api.modal(year?'年度回忆':'时光树',`<div class="memory-tree">
 <div class="v-canopy">${shown.map((n,j)=>v('read:'+n.i,sign(n.k),'v-fruit',`aria-label="打开${E(n.name)}" style="left:${spots[j][0]}%;top:${spots[j][1]}%"`)).join('')}
 <div class="v-canopy-bar"><span>${list.length?'轻点枝头的'+(mood[k]||'标记'):year?'这一年还没有记录':'还没有记录'}</span>${options}</div></div>
 <div class="v-filters" role="group" aria-label="回忆类型">${['全部',...groups].map((g,i)=>v('filter:'+(i-1),(i?sign(i-1):'')+g+' '+(i?base.filter(n=>n.k===i-1).length:base.length),'','aria-pressed="'+(i-1===k)+'"')).join('')}</div>
 <div class="v-rows">${shown.map(n=>v('read:'+n.i,sign(n.k)+'<span>'+E(n.name)+'</span><small>'+(n.t?time(n.t):'从前')+'</small>'+I('chevron-right',16))).join('')||'<p>'+(['写篇手记，留下一片叶子。','小猫旅行回来，拆开明信片就会结出果实。','旅途中认识的新朋友，会在树上开花。','写满十张星笺，星瓶会变成一盏灯。'][k]||'手记、旅行、朋友和星瓶都会留在这里。')+'</p>'}</div>
 ${list.length>8?'<div class="actions">'+(start?v('prev','上一页'):'')+'<small>'+(start/8+1)+' / '+Math.ceil(list.length/8)+'</small>'+(list.length>start+8?v('next','下一页'):'')+'</div>':''}</div>`,focus)
}
function read(i){
 const n=records()[i]
 if(!n)return tree()
 const image=n.pal?G.trail.paint(n.pal,105):n.img&&/^sprite:(sea|forest|town|hill|lake)$/.test(n.img)?G.pic(n.img.slice(7),162):''
 api.modal(groups[n.k],`<div class="v-paper">${image}<h3>${E(n.name)}</h3><small>${n.t?when(n.t):''}</small><p>${E(n.body)}</p></div>${v('back',I('chevron-left',17)+'返回回忆')}`)
}


const stamp=t=>Number.isSafeInteger(t)&&t>=0&&t<8e15
const validLetters=a=>a==null||Array.isArray(a)&&a.every(n=>n&&typeof n.id==='string'&&/^[\w-]+$/.test(n.id)&&typeof n.text==='string'&&n.text.length<=4000&&stamp(n.at)&&stamp(n.sent)&&n.at>n.sent)&&new Set(a.map(n=>n.id)).size===a.length
const letters=()=>api.read().letters||[]
function mailbox(){
 api.modal('未来信箱',`<div class="v-letter">${art('evening')}<p>给往后的自己留一封信。到约定的时间，回到这里拆开。</p></div>
 ${v('write','写一封信','solid')}<div class="v-rows">${letters().map(n=>v('letter:'+n.id,I('feather',18)+'<span>'+when(n.at)+'</span><small>'+(n.at<=Date.now()?'可以拆开':'未到日期')+'</small>'+I('chevron-right',16))).join('')}</div>`)
}
function write(){
 const d=new Date(Date.now()+86400000)
 api.modal('给未来的自己',`<div class="v-form"><label>信的内容<textarea id="v-text" rows="7" maxlength="4000" autocomplete="off" placeholder="那时的你，窗外是什么天气？"></textarea></label>
 <label>本机拆信时间<input type="datetime-local" id="v-at" value="${new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}"></label>
 <small>保存在当前账号或访客空间。时间到了再来查看，不发送系统通知。</small><div class="actions">${v('seal','封好这封信','solid')}${v('letters','取消')}</div></div>`,'#v-text')
}
function release(){
 api.modal('烦恼漂流瓶',`<div class="v-letter">${art('noon')}<p>写在这里。放走或关闭后，文字就不再保留。</p></div>
 <textarea id="v-text" aria-label="想放下的事" rows="5" autocomplete="off" maxlength="3000"></textarea>
 ${v('drift','放进湖里','solid')}`,'#v-text')
}
const skyTypes=['auto','clear','cloud','rain','snow'],skyNames=['随季节','晴天','多云','小雨','落雪']
function sky(){
 const type=G.s.sky||'auto'
 return type!=='auto'?type:G.s.ambience==='rain'?'rain':G.s.season==='winter'||G.s.season==='auto'&&[11,0,1].includes(new Date().getMonth())?'snow':'clear'
}
const skyLabel=()=>skyNames[skyTypes.indexOf(sky())]
const boost=()=>sky()==='rain'?1.2:sky()==='clear'?1.1:1
function weather(){
 api.modal('庭院天气',`<div class="v-letter">${art(({rain:'rain',snow:'frost',clear:'courtyard',cloud:'veranda'})[sky()])}<p>当前 · ${skyLabel()}。这里的天气由你决定，不读取定位，也不改变声音设置。</p></div>
 <div class="v-filters">${skyTypes.map((k,i)=>v('sky:'+k,skyNames[i],'','aria-pressed="'+(k===(G.s.sky||'auto'))+'"')).join('')}</div><p>菜园第一次浇水时，晴天生长加快 10%，小雨加快 20%。之后换天气也不会影响这批菜。</p>`)
}
const furniture={lamp:'小灯',plant:'盆栽',chair:'木椅',table:'茶桌',cushion:'靠枕',shelf:'书架',path:'石径',fence:'木篱'}
const validLayout=a=>Array.isArray(a)&&a.length<=8&&a.every(n=>n&&typeof n.key==='string'&&Object.hasOwn(furniture,n.key)&&Number.isFinite(n.x)&&n.x>=10&&n.x<=90&&Number.isFinite(n.y)&&n.y>=28&&n.y<=78)&&new Set(a.map(n=>n.key)).size===a.length
const validGarden=s=>s&&(s.sky==null||skyTypes.includes(s.sky))&&(s.layout==null||validLayout(s.layout))&&(s.grove==null||stamp(s.grove.start)&&stamp(s.grove.fruit)&&stamp(s.grove.jars)&&stamp(s.grove.gold))
let layout=[]
function piece(k){return k==='path'||k==='fence'?'<i class="v-'+k+'"></i>':G.pic(k,92)}
function place(a,edit=false){
 return a.map(n=>`<${edit?'button':'div'} class="v-piece" style="left:${n.x}%;top:${n.y}%;z-index:${Math.round(n.y)}" ${edit?'data-piece="'+n.key+'" aria-label="移动'+furniture[n.key]+'"':''}>${piece(n.key)}</${edit?'button':'div'}>`).join('')
}
function furnish(){
 let surface=$('#v-surface')
 if(!surface){surface=document.createElement('div');surface.id='v-surface';surface.setAttribute('aria-hidden','true');$('#objects').before(surface)}
 const key=JSON.stringify(G.s.layout||[])
 if(surface.dataset.layout!==key){surface.dataset.layout=key;surface.innerHTML=validLayout(G.s.layout)?place(G.s.layout):''}
}
function design(){
 const options=Object.keys(furniture)
 api.modal('布置庭院',`<div class="v-plan" style="--view:${view()}">${place(layout,true)}</div>
 <div class="v-filters">${options.map(k=>v('piece:'+k,furniture[k],'','aria-pressed="'+layout.some(x=>x.key===k)+'"')).join('')}</div>
 <small>点名称摆上或收起。拖动摆件，或用方向键微调位置。</small>
 <div class="actions">${v('apply','保存布置','solid')}${v('clear','全部收起')}</div>`)
 for(const el of document.querySelectorAll('[data-piece]')){
  const item=layout.find(n=>n.key===el.dataset.piece)
  function move(x,y){
   item.x=Math.max(10,Math.min(90,x));item.y=Math.max(28,Math.min(78,y))
   el.style.left=item.x+'%';el.style.top=item.y+'%';el.style.zIndex=Math.round(item.y)
  }
  el.onpointerdown=e=>el.setPointerCapture(e.pointerId)
  el.onpointermove=e=>{
   if(!el.hasPointerCapture(e.pointerId))return
   const r=el.parentNode.getBoundingClientRect()
   move((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)
  }
  el.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault();move(item.x+2*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),item.y+2*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
  }
 }
}
function map(){
 const visits=G.s.visits||{}
 api.modal('旅行地图',`<div class="v-map">${Object.entries(G.destinations).filter(([k])=>k!=='lake'||G.lakeOpen()).map(([k,d])=>`<article>${G.pic(k,120)}<b>${E(d.name)}</b><small>${visits[k]?'已去过 '+visits[k]+' 次 · 已盖章':'还没去过'}</small>${visits[k]?'<i>到访</i>':''}</article>`).join('')}</div>
 <p>${G.lakeOpen()?'朝雾湖已开放。每次从湖边回来，都会为温室带回一颗蜜橙种子。':'收到两个不同地方的明信片后，会发现第五条小路，通往朝雾湖。'}</p><div class="actions"><button class="solid" data-q="travelNow">${G.s.trip?'查看旅程':'准备出行'}</button>${v('tree:1','读明信片')}</div>`)
}
function badgeList(a){
 return [['第一片叶',a.some(n=>!n.k),'留下一篇手记'],['一路风光',Object.values(G.s.visits||{}).filter(Boolean).length>=4,'走过四个地方'],['常来坐坐',G.s.trail.book.some(x=>x.hosted>=3),'招待同一位朋友三次'],['菜园丰收',G.s.farm.picked.every(Boolean),'收齐六种菜'],['满天星',a.some(n=>n.k===3),'装满一个星瓶'],['甜橙季',G.s.grove?.jars,'做一次果酱']]
}
function badges(){
 const tests=badgeList(records())
 api.modal('纪念章','<div class="v-rows">'+tests.map(([t,on,h],i)=>'<div>'+sign(i%4)+'<span>'+t+'<small>'+h+'</small></span>'+(on?'已收集':'未收集')+'</div>').join('')+'</div>')
}
const grove=()=>G.s.grove||{start:0,fruit:0,jars:0,gold:0}
const harvests=()=>G.s.farm.picked.reduce((a,b)=>a+b,0)
const seeds=()=>Math.max(0,Math.floor(harvests()/5)+(Number(G.s.visits?.lake)||0)-grove().gold)
function orchard(){
 const x=grove(),left=Math.ceil((x.start+900000-Date.now())/1000),ripe=x.start&&left<=0
 api.modal('玻璃温室',`<div class="v-grove">${art('courtyard')}<div class="v-sapling">${G.pic('plant',132)}${x.start?[[-19,4],[4,21],[23,0],[-9,33],[18,34]].map(([x,y])=>'<i style="left:calc(50% + '+x+'px);top:'+(25+y)+'px;background:'+(ripe?'#ff962e':'#9fae54')+'"></i>').join(''):''}</div><b>蜜橙树</b></div><p>菜园每收获 5 次，或去一趟朝雾湖，可以得到一颗蜜橙种子。种下 15 分钟后可摘两颗蜜橙，成熟后不会枯萎。</p>
 <p>种子 ${seeds()} · 蜜橙 ${x.fruit} · 已做果酱 ${x.jars} 罐</p>
 <div class="actions">${v('plant',x.start?ripe?'摘蜜橙':'还有 '+Math.ceil(left/60)+' 分钟 · 刷新':'种下蜜橙','solid',!x.start&&!seeds()?'disabled':'')}<button data-q="farm">去菜园</button></div>
 <hr><h3>蜜橙草莓酱</h3><p>蜜橙 2 颗 + 草莓 1 份，烤成一份奶油华夫饼，可以带去旅行。</p>${v('jam','烤华夫饼','sub',x.fruit>=2&&G.s.farm.stock[3]?'':'disabled')}`)
}


let busy=false
async function save(changes,after){
 if(busy)return
 busy=true
 const s=G.s,before=Object.fromEntries(Object.keys(changes).map(k=>[k,s[k]])),head=$('#sheet-title')
 try{
  Object.assign(s,changes)
  if(!await G.save({silent:true})){Object.assign(s,before);api.status('未能保存，请检查剩余空间。');return}
  if(G.s===s&&$('#sheet').open&&head===$('#sheet-title'))after()
 }finally{busy=false}
}
async function mailSave(next){
 if(busy)return
 busy=true
 const head=$('#sheet-title')
 try{
  if(await api.persist({...api.read(),letters:next})&&$('#sheet').open&&head===$('#sheet-title')){
   if($('#house').dataset.page==='today')api.render(false)
   mailbox()
  }
 }finally{busy=false}
}
async function act(a,k){
 switch(a){
 case 'tree':return tree(k==null?-1:+k)
 case 'year':return tree(-1,0,new Date().getFullYear())
 case 'filter':return tree(+k,0,activeYear,'[data-v="filter:'+k+'"]')
 case 'prev':case 'next':return tree(filter,offset+(a==='next'?8:-8),activeYear)
 case 'back':return tree(filter,offset,activeYear)
 case 'read':return read(+k)
 case 'letters':return mailbox()
 case 'write':return write()
 case 'seal':{
  const text=$('#v-text').value.trim(),at=+new Date($('#v-at').value),sent=Date.now()
  if(!text)return api.status('先写几句话吧。')
  if(!stamp(at)||at<=sent)return api.status('请选择未来的拆信时间。')
  return mailSave([{id:G.id(),sent,at,text},...letters()])
 }
 case 'letter':{
  const n=letters().find(x=>x.id===k)
  if(!n)return mailbox()
  api.modal('给自己的信',`<div class="v-paper"><small>写于 ${when(n.sent)}</small><p>${n.at>Date.now()?when(n.at)+' 才能拆开。':E(n.text)}</p></div><div class="actions">${v('letters','返回信箱')}${v('forget:'+k,'删除信件')}</div>`)
  return
 }
 case 'forget':return api.modal('删除这封信？','<p>删除后无法恢复。</p><div class="actions">'+v('letter:'+k,'保留')+v('remove:'+k,'确认删除','sub')+'</div>')
 case 'remove':return mailSave(letters().filter(x=>x.id!==k))
 case 'release':return release()
 case 'drift':
  if(!$('#v-text').value.trim())return api.status('先写下一件想放走的事。')
  $('#v-text').value=''
  return api.modal('随水漂远','<div class="v-drift"><svg width="42" height="66" viewBox="0 0 42 66" aria-hidden="true"><path d="M17 6H26V19Q38 27 35 36L32 57Q21 62 10 57L7 36Q6 27 17 19Z" fill="#abe5dd" stroke="#347e78" stroke-width="2"/><path d="M14 30L26 28L28 51L16 53Z" fill="#fff6c6"/><path d="M15 5H28" stroke="#a06330" stroke-width="7"/></svg></div><p>瓶子漂远了。刚才的文字没有保存。</p>')
 case 'breathe':api.navigate('calm');$('#calm-breathe').hidden=false;$('#calm-breathe').click();$('#calm-breathe').focus();return
 case 'bed':return api.bed()
 case 'badges':return badges()
 case 'weather':return weather()
 case 'sky':return save({sky:k},()=>{api.close();G.appearance();api.render(false)})
 case 'layout':layout=validLayout(G.s.layout)?G.s.layout.map(n=>({...n})):[];return design()
 case 'piece':{
  const j=layout.findIndex(n=>n.key===k)
  if(j>=0)layout.splice(j,1)
  else layout.push({key:k,x:[22,76,40,60,15,84,33,66][layout.length],y:52+(layout.length%3)*9})
  design();$('#sheet [data-v="piece:'+k+'"]').focus();return
 }
 case 'clear':layout=[];return design()
 case 'apply':return save({layout},()=>{furnish();api.close();if(G.app.hidden)api.navigate('garden');if(G.s.scene!=='yard')G.scene('yard')})
 case 'map':return map()
 case 'shop':api.navigate('garden');return G.visitPlace('shop')
 case 'orchard':return orchard()
 case 'plant':{
  const x=grove()
  if(x.start){
   if(Date.now()-x.start<900000)return orchard()
   return save({grove:{...x,start:0,fruit:x.fruit+2}},orchard)
  }
  if(!seeds())return
  return save({grove:{...x,start:Date.now(),gold:x.gold+1}},orchard)
 }
 case 'jam':{
  const x=grove(),s=G.s,stock=s.farm.stock.slice()
  if(x.fruit<2||!stock[3])return
  stock[3]--
  return save({grove:{...x,fruit:x.fruit-2,jars:x.jars+1},farm:{...s.farm,stock,cooked:s.farm.cooked+1},inv:{...s.inv,waffle:(s.inv.waffle||0)+1}},()=>{orchard();api.status('做好了，奶油华夫饼已放入仓库。')})
 }
 }
}
// Walk inside a bounded band, stopping before the pointer reaches the cat.
let lastPet=null,frame=0,rest=0,round=0
function stop(){
 cancelAnimationFrame(frame);frame=0;clearTimeout(rest)
 if(lastPet){
  lastPet.classList.remove('v-moving','v-doze')
  if(lastPet.querySelector('.v-step'))lastPet.innerHTML=G.kitten.picture()
 }
}
function safe(p){
 return p&&p.isConnected&&!document.hidden&&!G.app.hidden&&!$('#scene').hidden&&!G.s.trip&&!G.calm&&!G.s.reduce&&!G.s.tutorial&&!G.depth()&&G.s.scene==='yard'&&!$('#sheet').open&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!p.matches(':focus-visible')&&!(matchMedia('(hover:hover)').matches&&p.matches(':hover'))
}
function walk(){
 const p=$('#objects .pet[data-pose]')
 if(frame||!safe(p)||p.classList.contains('v-doze'))return
 if(lastPet!==p){
  lastPet=p;round=0
  p.addEventListener('pointerenter',stop);p.addEventListener('focus',stop)
 }
 if(++round%4===0){
  p.classList.add('v-doze');p.innerHTML='<span class="v-step">'+G.pic('sleep',122)+'</span><b>z z Z</b>'
  rest=setTimeout(stop,6900);return
 }
 const w=p.parentElement.clientWidth,from=p.offsetLeft/w,to=(round%3===1?.36:round%3===2?.60:.5)-p.offsetWidth/w/2
 const start=performance.now(),duration=Math.max(1700,Math.abs(to-from)*14200)
 p.classList.add('v-moving')
 p.innerHTML=art('step0')
 const img=p.firstElementChild
 img.className='v-step';img.style.scale=to<from?'-1 1':'1'
 let prev=-1
 function draw(t){
  if(!safe(p)||!img.isConnected){stop();return}
  const progress=Math.min(1,(t-start)/duration)
  p.style.left=100*(from+(to-from)*progress)+'%'
  const i=Math.max(0,Math.floor((t-start)/145))%4
  if(i!==prev){img.src='art/step'+i+'.webp';prev=i}
  if(progress<1)frame=requestAnimationFrame(draw)
  else{stop();G.kitten.greet()}
 }
 frame=requestAnimationFrame(draw)
}
function init(h){
 api=h
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-v]')
  if(!b||b.disabled||api.locked()||busy)return
  act(...b.dataset.v.split(':'))
 })
 document.addEventListener('change',e=>{if(e.target.id==='v-year')tree(filter,0,+e.target.value,'#v-year')})
 document.addEventListener('visibilitychange',stop)
 setInterval(()=>{if(!G.app.hidden)walk()},9300)
}
G.seven={init,light,side,view,skyLabel,yard,links,validLetters,validGarden,sky,boost,furnish,story}
})()
