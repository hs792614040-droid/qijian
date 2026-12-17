// Local accounts. The guest stores and the encrypted stores never share a write path.
(()=>{
'use strict'
const tabKey='qijian-tab-v1',database='qijian-accounts-v1'
const encoder=new TextEncoder(),decoder=new TextDecoder()
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('')
const fail=text=>{throw new AccountError(text)}
class AccountError extends Error{}
const normalize=s=>s.trim().normalize('NFKC').toLowerCase()
const cleanCode=s=>s.replace(/[\s-]/g,'').toUpperCase()
const code=()=>hex(random(16)).toUpperCase().match(/..../g).join('-')
let db,session,queue=Promise.resolve(),gone=false
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel(database):null
function check(){
 if(!window.crypto?.subtle||!window.indexedDB)fail('此环境不支持加密账号。请在电脑上双击「打开栖间.html」，或使用 HTTPS。仍可返回登录页，以访客身份进入。')
 try{sessionStorage.setItem(tabKey+'-test','1');sessionStorage.removeItem(tabKey+'-test')}
 catch{fail('请允许浏览器使用本机存储，再打开账号功能。')}
}
async function connect(){
 check()
 if(db)return db
 const request=indexedDB.open(database,1)
 request.onupgradeneeded=()=>{
  for(const name of ['users','house','garden'])request.result.createObjectStore(name)
 }
 db=await new Promise((resolve,reject)=>{
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 db.onversionchange=()=>{db.close();db=null}
 return db
}
async function read(id,store='users'){
 const conn=await connect()
 return new Promise((resolve,reject)=>{
  const r=conn.transaction(store).objectStore(store).get(id)
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
 })
}
// Compare the revision in the same transaction as replacement. Never wait for crypto in a live IDB transaction.
async function commit(id,update){
 const conn=await connect()
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction(['users','house','garden'],'readwrite')
  const users=tx.objectStore('users'),r=users.get(id)
  let caught
  r.onsuccess=()=>{
   try{update(r.result,users,tx)}catch(error){caught=error;tx.abort()}
  }
  tx.oncomplete=resolve;tx.onabort=()=>reject(caught||tx.error)
 })
}
const aes=bytes=>crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
async function derive(secret,salt,iterations){
 const input=await crypto.subtle.importKey('raw',encoder.encode(secret),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},input,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
const params=(iv,label)=>({name:'AES-GCM',iv,additionalData:encoder.encode(label)})
async function seal(key,bytes,label){
 const iv=random(12)
 return {iv,data:await crypto.subtle.encrypt(params(iv,label),key,bytes)}
}
const unseal=(key,blob,label)=>crypto.subtle.decrypt(params(blob.iv,label),key,blob.data)
const pack=(key,id,store,value)=>seal(key,encoder.encode(JSON.stringify(value)),id+'/'+store)
const unpack=async(key,id,store,blob)=>JSON.parse(decoder.decode(await unseal(key,blob,id+'/'+store)))
async function wrap(id,mode,secret,raw){
 const salt=random(16),iterations=600000
 return {salt,iterations,...await seal(await derive(secret,salt,iterations),raw,id+'/'+mode)}
}
async function unlock(record,mode,secret){
 const field=record?.[mode]
 const key=await derive(secret,field?.salt||random(16),field?.iterations||600000)
 if(field)try{return new Uint8Array(await unseal(key,field,record.id+'/'+mode))}catch{}
 fail(mode==='recovery'?'账号或恢复码不正确，已换发的旧码无法使用。':'账号或密码不正确，请再试一次。')
}
function stale(){
 if(gone)return
 gone=true
 history.replaceState({skipOpening:true},'','#login')
 sessionStorage.removeItem(tabKey)
 document.documentElement.classList.add('shield')
 location.reload()
}
const active=current=>session&&current?.tab?.version===session.version&&current.tab.owner===session.owner
function guard(current){
 if(!active(current)){stale();fail('登录已过期，请重新登录。')}
}
function matches(current,expected){
 if(current?.rev!==expected.rev)fail('账号已在另一窗口更新，请重新操作。')
}
function broadcast(id){channel?.postMessage(id)}
async function verifySession(){
 if(!session||gone)return
 const current=await read(session.id)
 if(!active(current))stale()
}
if(channel)channel.onmessage=event=>{if(event.data===session?.id)verifySession().catch(()=>{})}
window.addEventListener('pageshow',e=>{if(e.persisted)verifySession().catch(()=>{})})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)verifySession().catch(()=>{})})
async function newTab(record,raw){
 const material=random(32),version=hex(random(16))
 record.tab={version,box:await seal(await aes(material),raw,record.id+'/tab/'+version)}
 record.rev=hex(random(16))
 return {id:record.id,version,token:hex(material)}
}
function enter(ticket){
 sessionStorage.setItem(tabKey,JSON.stringify(ticket))
 history.replaceState(null,'','#today')
 location.reload()
}
async function boot(){
 let cached
 const forget=()=>{try{sessionStorage.removeItem(tabKey)}catch{}}
 try{cached=JSON.parse(sessionStorage.getItem(tabKey))}catch{return forget()}
 if(!cached)return
 if(typeof cached.id!=='string'||typeof cached.token!=='string'||!/^[0-9a-f]{64}$/.test(cached.token))return forget()
 const u=await read(cached.id)
 if(!u?.tab||u.tab.version!==cached.version)return forget()
 const material=Uint8Array.from(cached.token.match(/../g),s=>parseInt(s,16))
 let raw
 try{raw=await unseal(await aes(material),u.tab.box,u.id+'/tab/'+cached.version)}
 catch{return forget()}
 const key=await aes(raw),owner=hex(random(16))
 new Uint8Array(raw).fill(0)
 // Duplicating a browser tab copies its sessionStorage. Claim this page and
 // read both encrypted stores in one transaction so an older clone cannot
 // replace progress with an outdated copy, even without BroadcastChannel.
 let houseRead,gardenRead
 await commit(u.id,(current,users,tx)=>{
  if(current?.tab?.version!==cached.version)return
  current.tab.owner=owner
  users.put(current,u.id)
  houseRead=tx.objectStore('house').get(u.id)
  gardenRead=tx.objectStore('garden').get(u.id)
 })
 if(!houseRead)return forget()
 const [house,garden]=await Promise.all([unpack(key,u.id,'house',houseRead.result),unpack(key,u.id,'garden',gardenRead.result)])
 session={id:u.id,version:cached.version,owner,name:u.name,key,created:u.created}
 broadcast(u.id)
 return {house,garden}
}
function write(values){
 if(!session)throw Error('Guest')
 const {key,id}=session
 const task=queue.then(async()=>{
  const parts=await Promise.all(Object.entries(values).map(async([k,v])=>[k,await pack(key,id,k,v)]))
  await commit(id,(u,users,tx)=>{
   guard(u)
   for(const [k,blob] of parts)tx.objectStore(k).put(blob,id)
  })
 })
 queue=task.catch(()=>{})
 return task
}
async function create(name,password,initial){
 const id=normalize(name)
 if(!/^[\p{L}\p{N}_-]{2,24}$/u.test(id))fail('账号请用 2 至 24 个汉字、字母、数字、下划线或短横线。')
 if(await read(id))fail('本机已有这个账号。请直接登录，或换一个名字。')
 const raw=random(32),key=await aes(raw),recovery=code()
 const [pw,reset,house,garden]=await Promise.all([
  wrap(id,'password',password,raw),wrap(id,'recovery',cleanCode(recovery),raw),
  pack(key,id,'house',initial.house),pack(key,id,'garden',initial.garden)
 ])
 const record={id,name:name.trim().normalize('NFKC'),password:pw,recovery:reset,created:Date.now()}
 const ticket=await newTab(record,raw)
 await commit(id,(existing,users,tx)=>{
  if(existing)fail('本机已有这个账号，请直接登录。')
  users.add(record,id)
  tx.objectStore('house').add(house,id);tx.objectStore('garden').add(garden,id)
 })
 raw.fill(0)
 return {ticket,recovery,name:record.name}
}
async function login(name,password){
 const id=normalize(name),u=await read(id)
 const raw=await unlock(u,'password',password),next={...u}
 const ticket=await newTab(next,raw)
 raw.fill(0)
 await commit(id,(current,users)=>{matches(current,u);users.put(next,id)})
 broadcast(id);return ticket
}
// A recovery resets the optional screen PIN, not the stored entries. Password changes do not alter the recovery code.
async function change(mode,name,secret,password){
 const id=session?.id||normalize(name),u=await read(id),reset=mode==='recover'
 const raw=await unlock(u,reset?'recovery':'password',reset?cleanCode(secret):secret)
 const next={...u,rev:hex(random(16))}
 const recovery=mode==='password'?null:code()
 if(password)next.password=await wrap(id,'password',password,raw)
 if(recovery)next.recovery=await wrap(id,'recovery',cleanCode(recovery),raw)
 let ticket,house
 if(reset){
  ticket=await newTab(next,raw)
  const key=await aes(raw)
  const saved=await read(id,'house')
  const content=await unpack(key,id,'house',saved)
  if(content.pin)house={previous:saved.iv,data:await pack(key,id,'house',{...content,pin:null})}
 }
 raw.fill(0)
 await commit(id,(current,users,tx)=>{
  matches(current,u)
  if(!reset)guard(current)
  users.put(next,id)
  if(house){
   const store=tx.objectStore('house'),r=store.get(id)
   r.onsuccess=()=>{if(hex(r.result.iv)!==hex(house.previous))tx.abort();else store.put(house.data,id)}
  }
 })
 broadcast(id)
 return {ticket,recovery,name:u.name}
}
async function leave(remove,password){
 const {id}=session
 await queue
 const u=await read(id)
 if(remove)(await unlock(u,'password',password)).fill(0)
 await commit(id,(current,users,tx)=>{
  matches(current,u);guard(current)
  if(remove){
   for(const store of ['users','house','garden'])tx.objectStore(store).delete(id)
  }else users.put({...u,tab:null,rev:hex(random(16))},id)
 })
 broadcast(id);stale()
}
G.accounts={boot,write,enter,create,login,change,leave,check,
 get name(){return session?.name},get created(){return session?.created},
 get busy(){return queue},message:e=>e instanceof AccountError?e.message:'操作未完成，请确认浏览器允许本机存储且空间充足。'}
})()


;(()=>{
'use strict'
const {accounts:A,esc:E,icon:I,$}=G
const person=`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="7.5" r="4.1"/><path d="M4 21c0-4.3 3.7-6.7 8-6.7s8 2.4 8 6.7"/></svg>`
const avatar=()=>A.name?`<b class="monogram">${E(Array.from(A.name)[0])}</b>`:person
A.header=()=>`<button type="button" class="acc-head" data-q="account" aria-label="${A.name?'管理账号 '+E(A.name):'登录或注册'}">${avatar()}<span>${A.name?E(A.name):'登录'}</span></button>`
A.card=()=>`<section class="identity block"><div class="acc-avatar">${avatar()}</div><div><h3>${A.name?E(A.name):'访客空间'}</h3><small>${A.name?'本机账号 · 独立存档':'记录仅保存在此浏览器'}</small></div>
 <div class="actions">${A.name?'<button class="sub" data-q="account">管理账号</button>':'<button class="solid" data-q="account">登录</button><button class="outline" data-q="signup">注册</button>'}</div></section>`
A.setup=({modal,close,logo,guest,canCopy,getHouse,empty,hasDraft})=>{
 const entryPage=!A.name?G.entry(logo):null
 const sheet=entryPage?.host||$('#sheet')
 let busy=false,username='',receipt=null
 const title={login:'欢迎回来',signup:'创建本机账号',recover:'找回密码',manage:'我的账号',password:'修改密码',rotate:'更换恢复码',logout:'退出登录',delete:'删除本机账号',receipt:'保存恢复码'}
 const cta={login:'登录',signup:'注册并生成恢复码',recover:'重设密码',password:'保存新密码',rotate:'生成新恢复码',delete:'永久删除此账号',logout:'确认退出'}
 const action=(key,label,cls='')=>`<button type="button" class="${cls}" data-account="${key}">${label}</button>`
 const back=()=>action(A.name?'manage':'login',I('arrow-left',18)+(A.name?'返回账号':'返回登录'),'acc-back')
 const field=(id,label,hint,auto='new-password')=>{
  const pwd=!['username','code'].includes(id)
  return `<div class="acc-field"><label for="acc-${id}">${label}</label><div>
  <input id="acc-${id}" name="${id}" type="${pwd?'password':'text'}" placeholder="${hint}" value="${id==='username'?E(username):''}" maxlength="${id==='username'?48:128}" autocomplete="${auto}" spellcheck="false" autocapitalize="off" autocorrect="off" required>
  ${pwd?action('show',I('eye',18),'acc-eye').replace('type="button"',`type="button" aria-label="显示${label}" aria-pressed="false"`):''}</div></div>`
 }
 function view(mode,content,focus){
  if(entryPage)entryPage.render(mode,title[mode],content)
  else modal(title[mode],`<div id="account" data-view="${mode}">${content}</div>`,focus)
  const msg=sheet.querySelector('.msg')
  msg.setAttribute('role','alert')
  sheet.querySelector('#account form')?.addEventListener('submit',submit)
 }
 function say(text){
  const msg=sheet.querySelector('.msg')
  msg.textContent=text
  msg.scrollIntoView({block:'nearest'})
 }
 function identity(){
  return `<div class="acc-who">${avatar()}<div><strong>${E(A.name)}</strong><small>本机账号 · ${new Date(A.created).toLocaleDateString('zh-CN')} 注册</small></div></div>`
 }
 function open(mode=A.name?'manage':'login',fromHistory=false){
  if(busy||receipt){entryPage?.restore();return}
  if(entryPage)entryPage.route(mode,fromHistory)
  if(mode==='manage'){
   const line=(k,t,i)=>action(k,I(i,20)+'<span>'+t+'</span>'+I('chevron-right',18),'qrow')
   view(mode,identity()+`<div class="account-links">${line('password','修改密码','lock-keyhole') }${line('rotate','更换恢复码','shield-check') }${line('export','备份与恢复','download')}</div>
    <small>本机账号仅在最近打开的登录标签页中使用。共用设备时，请在离开前退出登录。</small>
    <div class="qline">${action('logout','退出登录','outline')}${action('delete','删除账号','danger')}</div>`)
   return
  }
  const entry=['login','signup','recover'].includes(mode)
  const tabs=entry&&mode!=='recover'?'':back()
  const links={
   login:`<div class="switch">还没有账号？${action('signup','注册本机账号')}</div>${action('guest','以访客身份进入 '+I('chevron-right',16),'guest-link')}`,
   signup:`<div class="switch">已有账号？${action('login','返回登录')}</div>`
  }
  const blurb={
   login:'手记、星笺和庭院保存在这台设备上。',
   signup:'无需手机号或邮箱。账号仅在本机当前浏览器可用。',
   recover:'用注册时保存的恢复码设置新密码。原记录会保留，旧码和原应用锁码会失效。',
   password:'修改登录密码后，原恢复码仍可使用。',
   rotate:'新码生成后，原恢复码立即失效。登录密码和记录保持不变。',
   logout:'即将回到登录页。已保存的记录会留在这个账号中。',
   delete:'此账号的记录、星笺、庭院和作品将从本机删除，恢复码也将失效。此操作无法撤销。访客和其他账号不受影响。'
  }
  const prompt=hasDraft()&&['login','signup','recover','logout'].includes(mode)?'<small class="warn">切换空间会关闭未保存的草稿，请先保存需要的内容。</small>':''
  const old=['login','password','rotate','delete'].includes(mode)
  const fresh=['signup','recover','password'].includes(mode)
  const dangerous=['logout','delete'].includes(mode)
  const focus=dangerous?'#account .acc-back':null
  view(mode,`${tabs}${entry?'':identity()}<p>${blurb[mode]}</p>${prompt}
   <form autocomplete="on">
   ${entry?field('username','账号',mode==='signup'?'2–24 个汉字、字母、数字、_ 或 -':'请输入本机账号','username'):''}
   ${mode==='recover'?field('code','恢复码','可粘贴带短横线的完整恢复码','off'):''}
   ${old?field('current',mode==='login'?'密码':'当前密码','请输入登录密码','current-password'):''}
   ${fresh?field('next',mode==='signup'?'登录密码':'新密码','至少 8 位，建议使用长密码')+field('repeat','确认密码','请再次输入密码'):''}
   ${mode==='signup'&&!canCopy()?'<small>若要复制访客记录，请先进入访客空间并解锁。</small>':mode==='signup'?'<label class="acc-check"><input type="checkbox" name="carry"><span>复制访客记录和庭院到新账号<small>原件仍在访客空间，任何使用此浏览器的人都可查看未上锁的访客记录。</small></span></label>':''}
   ${mode==='recover'?'<small>遗失恢复码时，可登录后在「我的账号」里换发。密码和恢复码都丢失时，无法解锁原存档。</small>':''}
   ${mode==='delete'?'<label class="acc-check"><input type="checkbox" required name="erase"><span>我确认删除此账号及其本机记录</span></label>':''}
   ${mode==='login'?action('recover','忘记密码？','forgot'):''}
   <button type="submit" class="solid ${mode==='delete'?'acc-delete':''}">${cta[mode]}</button></form>
   ${links[mode]||''}
   ${mode==='signup'?'<small>请单独保存恢复码。清除浏览器数据后，恢复码不能替代存档备份。</small>':''}`,focus)
 }
 function showReceipt(result){
  receipt=result
  view('receipt',`<p><strong>${E(result.name)}</strong> 的恢复码只在这里显示一次。请保存到安全的位置，任何持有码的人都可以重设密码。</p>
   <code id="acc-key">${result.recovery}</code>
   <div class="actions">${action('copy',I('book-open',18)+'复制','outline') }${action('download',I('download',18)+'保存为文件','outline')}</div>
   <label class="acc-check"><input id="kept" type="checkbox"><span>我已经单独保存了恢复码</span></label>
   ${action('finish',result.ticket?'进入栖间':'返回账号','solid').replace('type="button"','type="button" disabled')}`)
  $('#kept').onchange=e=>sheet.querySelector('[data-account="finish"]').disabled=!e.target.checked
  if(!entryPage)sheet.querySelector('[data-q="close"]').hidden=true
  sheet.querySelector('[data-account="copy"]').focus({preventScroll:true})
 }
 function reset(){
  username='';receipt=null
  sheet.replaceChildren();entryPage?.hide()
 }
 A.cancel=()=>{
  if(!$('#account'))return false
  if(busy||receipt){entryPage?.restore();if(receipt)say('请先保存恢复码并勾选确认。');return true}
  reset();return false
 }
 async function submit(event){
  event.preventDefault()
  if(busy)return
  const form=event.target,mode=$('#account').dataset.view,data=new FormData(form)
  const current=data.get('current'),next=data.get('next')
  if(data.has('username'))username=data.get('username').trim()
  if(data.has('username')&&!username)return say('请输入账号。')
  if(next!==null){
   if(Array.from(next).length<8||!next.trim())return say('密码至少需要 8 位，不能全是空格。')
   if(next!==data.get('repeat'))return say('两次输入的密码不一致。')
   if(mode==='password'&&next===current)return say('请设置与原密码不同的新密码。')
  }
  const submitter=form.querySelector('[type=submit]')
  busy=true;submitter.disabled=true;submitter.textContent='请稍候…'
  form.setAttribute('aria-busy','true')
  sheet.querySelector('.msg').textContent=''
  try{
   A.check()
   await A.busy
   if(mode==='login')return A.enter(await A.login(username,current))
   if(mode==='signup'){
    const initial=data.has('carry')&&canCopy()?{house:{...getHouse(),pin:null},garden:{...G.s,notify:false}}:{house:empty(),garden:G.defaults()}
    return showReceipt(await A.create(username,next,initial))
   }
   if(mode==='logout'||mode==='delete'){
    if(mode==='logout'&&!await G.save({silent:true}))return say('最后一次庭院保存失败，请先导出备份。')
    return await A.leave(mode==='delete',current)
   }
   const result=await A.change(mode,username,data.get('code')||current,next)
   if(result.recovery)showReceipt(result)
   else view('password',`<p>密码已修改，下次登录请使用新密码。</p>${action('manage','返回账号','solid')}`)
  }catch(error){say(A.message(error))}
  finally{busy=false;submitter.disabled=false;submitter.textContent=cta[mode];form.removeAttribute('aria-busy')}
 }
 sheet.addEventListener('click',async event=>{
  const btn=event.target.closest('[data-account]')
  if(!btn||busy)return
  const a=btn.dataset.account
  if($('#acc-username'))username=$('#acc-username').value.trim()
  if(a==='show'){
   const input=btn.previousElementSibling,show=input.type==='password'
   input.type=show?'text':'password';btn.innerHTML=I(show?'eye-off':'eye',18)
   btn.setAttribute('aria-pressed',String(show));btn.setAttribute('aria-label',(show?'隐藏':'显示')+input.labels[0].textContent)
   input.focus();return
  }
  if(a==='guest')return guest()
  if(a==='export'){reset();return G.accountPrivacy()}
  if(a==='finish'){
   if(!$('#kept')?.checked)return
   if(receipt.ticket){try{A.enter(receipt.ticket)}catch{say('账号已保存，请重新打开网页后登录。')}return}
   receipt=null;open('manage');return
  }
  if(a==='copy'){
   try{await navigator.clipboard.writeText(receipt.recovery);say('恢复码已复制，请妥善保存。')}
   catch{const range=document.createRange();range.selectNodeContents($('#acc-key'));getSelection().removeAllRanges();getSelection().addRange(range);say('已选中，请手动复制。')}
   return
  }
  if(a==='download'){
   try{await G.share('栖间-恢复码-'+G.day()+'.txt',`栖间 · 本机账号恢复码\n账号　${receipt.name}\n恢复码　${receipt.recovery}\n\n请勿分享。请在原浏览器中使用「忘记密码」重设登录密码。此文件不包含存档。`)}
   catch{say('未能保存文件，请复制恢复码。')}
   return
  }
  open(a)
 })
 return open
}
})()

