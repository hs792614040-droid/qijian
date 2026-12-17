(()=>{
'use strict'
// Constellations are arranged for both tall and landscape windows.
const charts=[
 [[16,39],[31,27],[49,42],[67,21],[84,32],[91,12],[60,10],[43,14],[24,10],[7,22]],
 [[8,29],[23,16],[39,26],[54,12],[69,26],[87,12],[92,37],[74,42],[52,35],[27,41]],
 [[12,14],[23,31],[39,38],[47,20],[62,32],[79,17],[91,25],[81,42],[58,9],[33,11]]
]
const gleam='M0 -6 Q.7 -.7 5 0 Q.7 .7 0 6 Q-.7 .7 -5 0 Q-.7 -.7 0 -6'
const grains=[[50,92,1.4],[36,88,.9],[62,85,1],[48,77,.8],[27,75,1.1],[73,73,.9],[59,67,1.3],[39,62,1],[52,52,.7],[67,55,.65]]
function flask(count){
 const stars=grains.slice(0,Math.min(10,count)).map(([x,y,s])=>`<path d="${gleam}" transform="translate(${x} ${y}) scale(${s})"/>`).join('')
 return `<svg class="flask" viewBox="0 0 100 116" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
 <radialGradient id="glass" cx=".46" cy=".45" r=".57"><stop stop-color="#162047" stop-opacity=".3"/><stop offset=".72" stop-color="#789fdf" stop-opacity=".35"/><stop offset=".95" stop-color="#c2ecff" stop-opacity=".66"/><stop offset="1" stop-color="#f4dd9c"/></radialGradient>
 <linearGradient id="gold" x2=".9" y2=".2"><stop stop-color="#ad6435"/><stop offset=".4" stop-color="#ffe69a"/><stop offset="1" stop-color="#99482a"/></linearGradient>
 </defs>
 <path d="M34 24H66V36Q66 40 73 44C102 60 89 106 61 107H39C10 106 -2 61 27 44Q34 40 34 36Z" fill="url(#glass)" stroke="#fff3cd" stroke-width="1.6"/>
 <path d="M31 8Q50 4 69 8L66 22H34Z" fill="url(#gold)" stroke="#ffd490"/><ellipse cx="50" cy="8" rx="19" ry="3" fill="#ffdf9b"/>
 <rect x="28" y="18" width="44" height="8" rx="4" fill="url(#glass)" stroke="#f8edd8" stroke-width="1.5"/>
 <path d="M34 30Q50 34 66 30M34 34Q52 38 68 31Q92 11 86 26Q86 31 68 31Q88 42 83 48Q74 49 68 31L63 50" stroke="#ffd784" stroke-width="2.3" fill="none" stroke-linecap="round"/>
 <path d="M64 45A8 8 0 1 0 72 57Q61 58 64 45" fill="#ffe9a2"/>
 <path d="M21 67Q23 56 32 51M20 74v2M72 94Q78 89 80 82" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
 <g fill="#fff1ac" class="bottled">${stars}</g></svg>`
}
function fill(room,done){
 const map=room.querySelector('.skymap'),jar=room.querySelector('.flask')
 const finish=()=>{
  if(!room.isConnected||!room.classList.contains('collecting'))return
  room.classList.remove('collecting')
  document.removeEventListener('visibilitychange',finish)
  done()
 }
 room.classList.add('collecting')
 if(G.s.reduce||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||!map.animate)return finish()
 document.addEventListener('visibilitychange',finish,{once:true})
 room.inert=true
 const box=jar.getBoundingClientRect()
 const trails=document.createElementNS('http://www.w3.org/2000/svg','svg')
 trails.setAttribute('class','star-trails')
 const bounds=room.getBoundingClientRect()
 room.append(trails)
 const pool=jar.querySelector('.bottled')
 pool.innerHTML=grains.map(([x,y,s])=>`<path d="${gleam}" transform="translate(${x} ${y}) scale(${s})"/>`).join('')
 map.querySelector('svg').animate([{opacity:1},{opacity:0}],{delay:230,duration:390,fill:'forwards'})
 const flights=[...map.querySelectorAll('.spark')].map((star,i)=>{
  const r=star.getBoundingClientRect(),x=box.left+box.width*.5-r.left-r.width/2,y=box.top+box.height*.1-r.top-r.height/2
  const line=document.createElementNS(trails.namespaceURI,'path')
  const left=r.left+r.width/2-bounds.left,top=r.top+r.height/2-bounds.top
  line.setAttribute('d',`M${left} ${top} q${x*.81} -43 ${x} ${y}`)
  line.setAttribute('pathLength','1')
  trails.append(line)
  const delay=370+i*71,easing='cubic-bezier(.3,.05,.65,1)'
  line.animate([{strokeDashoffset:.14,opacity:0},{opacity:.8,offset:.6},{strokeDashoffset:-.86,opacity:0}],{duration:960,delay,easing,fill:'both'})
  pool.children[i].animate([{opacity:0},{opacity:1}],{delay:delay+910,duration:110,fill:'both'})
  const keys=Array.from({length:31},(_,j)=>{
   const t=j/30,u=1-t
   // Quadratic flight ending at the neck of the bottle.
   const dx=x*t*(1+.62*u),dy=y*t*t-86*u*t
   return {transform:`translate(${dx}px,${dy}px) rotate(${t*210}deg) scale(${1.25-t*.97})`,opacity:Math.min(1,u*7)}
  })
  return star.animate(keys,{delay,duration:950,fill:'forwards',easing}).finished
 })
 Promise.allSettled(flights).then(finish)
}
G.nightSky={charts,flask,fill}
})()

