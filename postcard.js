// Cards are painted on demand. No diary text or rendered image is cached on disk.
(()=>{
'use strict'
let artwork
function illustrations(){
 if(!artwork)artwork=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='card-scenes.js'
  script.onload=()=>G.cardScenes?resolve(G.cardScenes):reject()
  script.onerror=()=>{artwork=null;reject()}
  document.head.appendChild(script)
 })
 return artwork
}
const family='WenKai, "Kaiti SC", KaiTi, "Noto Serif SC", serif'
const setType=(c,size)=>{c.font=size+'px '+family}
const pad=n=>String(n).padStart(2,'0')
function splitText(ctx,text){
 const splitter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null
 const lines=[]
 const measure=new Map()
 for(const paragraph of text.replace(/\r\n?/g,'\n').split('\n')){
  const letters=splitter?Array.from(splitter.segment(paragraph),it=>it.segment):Array.from(paragraph)
  let line='',width=0
  for(const ch of letters){
   if(!measure.has(ch))measure.set(ch,ctx.measureText(ch).width)
   const w=measure.get(ch)
   const limit=/^[，。！？、；：…」”〉》）)]$/.test(ch)?916:873
   if(line&&width+w>limit){lines.push(line);line='';width=0}
   line+=ch;width+=w
  }
  lines.push(line)
 }
 const pages=[]
 for(let i=0;i<lines.length;i+=8)pages.push(lines.slice(i,i+8))
 return pages
}
function paint(ctx,photo,scene,item,isStar,pages,page){
 const d=new Date(item.time),date=`${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`
 const sea=['#825332','#25425d','#315253','#2e3d62'][scene]
 ctx.fillStyle='#faf4e6';ctx.fillRect(0,0,1080,1350)
 ctx.save()
 ctx.beginPath();ctx.rect(35,35,1010,528);ctx.clip()
 ctx.drawImage(photo,35,35,1010,528)
 ctx.restore()
 ctx.strokeStyle='#b8985d88';ctx.lineWidth=1.4
 ctx.strokeRect(21,21,1038,1308)
 ctx.textAlign='left';ctx.fillStyle=sea;setType(ctx,43)
 ctx.fillText(isStar?'星夜寄语':'心情手记',88,658)
 setType(ctx,30);ctx.fillStyle='#765d43'
 ctx.fillText(date+'    '+['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][d.getDay()],90,713)
 ctx.save()
 ctx.translate(912,639);ctx.rotate(-.15);ctx.fillStyle=ctx.strokeStyle='#a6442c'
 for(const radius of [73,64]){
  ctx.lineWidth=radius===73?2.8:1.4;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke()
 }
 ctx.textAlign='center';setType(ctx,28);ctx.fillText('栖 间',0,-16)
 ctx.fillRect(-47,-5,94,1.8);setType(ctx,25);ctx.fillText(isStar?'星 笺':item.mood||'随 笔',0,31)
 ctx.restore()
 ctx.fillStyle='#303932';setType(ctx,42)
 const body=pages[page]
 for(let i=0;i<8;i++){
  const y=800+i*58
  ctx.fillStyle='#bca7804d';ctx.fillRect(89,y+13,901,1.2)
  ctx.fillStyle='#293d36'
  if(body[i])ctx.fillText(body[i],90,y,916)
 }
 ctx.fillStyle=sea;setType(ctx,27)
 ctx.fillText(Object.keys(G.cardScenes)[scene],90,1283)
 ctx.textAlign='right'
 ctx.fillText(pages.length>1?`${page+1}  /  ${pages.length}`:pad(d.getHours())+' : '+pad(d.getMinutes()),990,1283)
 ctx.textAlign='left'
}
G.postcard=async(root,item,isStar)=>{
 const img=root.querySelector('img'),select=root.querySelector('select'),save=root.querySelector('.print-card')
 const pager=root.querySelector('.print-pager'),label=pager.querySelector('output'),message=root.querySelector('.card-info')
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const ctx=canvas.getContext('2d')
 let page=0
 try{
  const [files]=await Promise.all([illustrations(),document.fonts.load('42px WenKai','栖间手记星笺').catch(()=>{})])
  if(!root.isConnected)return
  setType(ctx,42)
  const pages=splitText(ctx,item.text||item.mood||'')
  for(const key of Object.keys(files))select.add(new Option(key,key))
  select.selectedIndex=isStar?3:document.documentElement.classList.contains('night')?1:0
  async function draw(){
   select.disabled=save.disabled=true
   pager.hidden=pages.length===1
   pager.querySelectorAll('button').forEach(b=>b.disabled=true)
   try{
    const photo=new Image()
    photo.src=files[select.value]
    await photo.decode()
    if(!root.isConnected)return
    paint(ctx,photo,select.selectedIndex,item,isStar,pages,page)
    img.src=canvas.toDataURL('image/jpeg',.94)
    img.alt=select.value+'，'+pages[page].join('\n')
    label.textContent=(page+1)+' / '+pages.length
    save.disabled=false
    message.textContent=pages.length>1?'长文已分页，每次保存当前页。':'仅含这条记录和日期，图片保存在本机。'
   }catch{message.textContent='图片加载失败，请换一幅画再试。'}
   finally{
    select.disabled=false
    pager.firstElementChild.disabled=page===0
    pager.lastElementChild.disabled=page===pages.length-1
   }
  }
  pager.firstElementChild.onclick=()=>{page--;draw()}
  pager.lastElementChild.onclick=()=>{page++;draw()}
  select.onchange=draw
  save.onclick=async()=>{
   if(save.disabled)return
   save.disabled=true
   try{
    const file=`栖间-${isStar?'星笺':'手记'}-${item.time}${pages.length>1?'-'+(page+1):''}.jpg`
    const sent=await G.share(file,img.src)
    message.textContent=sent?'已交给系统保存，可在下载或所选位置查看。':'已取消保存。'
   }catch{message.textContent='可长按图片或用右键另存为。'}
   finally{save.disabled=false}
  }
  await draw()
 }catch{message.textContent='无法制作明信片，请检查本地文件是否完整。'}
}
})()

