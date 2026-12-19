window.panos=[]
let stopVR=()=>{},spot=0
function panorama(m){
 const rooms=['Garden',...m.rooms.filter(r=>r.name!=='Passage'&&r.name!=='Dining').map(r=>r.name)]
 if(spot>=rooms.length)spot=0
 const index=({Garden:4,Living:0,Kitchen:1,Bath:3})[rooms[spot]]??2
 $('#drawing').innerHTML='<div class="chips compact">'+rooms.map((s,i)=>'<button class="'+(i===spot?'selected':'')+'" onclick="spot='+i+';update()">'+s+'</button>').join('')+'</div><canvas tabindex="0" id="vr" style="touch-action:none;aspect-ratio:1.55"></canvas><div class="chips compact"><button id="left">← Left</button><button id="right">Right →</button><button id="plus">＋</button><button id="minus">−</button><button id="expand">Expand</button></div><small>Drag to look around or use arrow keys. Choose a room to move. Oak show home · fixed viewpoints, shared bedroom example. Your exact dimensions appear on the floor plan.</small>'
 const c=$('#vr'),T=THREE
 let renderer
 try{renderer=new T.WebGLRenderer({canvas:c})}catch{c.replaceWith('Enable WebGL for panoramic viewing.');return}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1.55,.1,100)
 const geo=new T.SphereGeometry(10,96,64);geo.scale(-1,1,1)
 let yaw=Math.PI/2,pitch=0,drag,dead=false,map,mat
 function draw(){
 const w=c.clientWidth,h=c.clientHeight
 renderer.setSize(w*1.5,h*1.5,false);camera.aspect=w/h
 pitch=Math.max(-1.1,Math.min(1.1,pitch))
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function load(){
 if(dead)return
 map=new T.TextureLoader().load(panos[index],()=>{if(!dead)draw()})
 map.colorSpace=T.SRGBColorSpace;mat=new T.MeshBasicMaterial({map})
 scene.add(new T.Mesh(geo,mat))
 }
 if(panos[index])load()
 else{const s=document.createElement('script');s.src='v'+index+'.js';s.onload=load;s.onerror=()=>{if(!dead)c.replaceWith('Panorama unavailable. Reopen this room to retry.')};document.head.append(s)}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=e}
 c.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag.clientX)*.005;pitch+=(e.clientY-drag.clientY)*.005;drag=e;draw()}}
 c.onpointerup=c.onpointercancel=()=>drag=null
 c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=({ArrowLeft:.15,ArrowRight:-.15}[e.key]||0);pitch+=({ArrowUp:.12,ArrowDown:-.12}[e.key]||0);draw()}}
 $('#left').onclick=()=>{yaw+=.52;draw()};$('#right').onclick=()=>{yaw-=.52;draw()}
 $('#plus').onclick=()=>{camera.fov=Math.max(35,camera.fov-10);draw()}
 $('#minus').onclick=()=>{camera.fov=Math.min(95,camera.fov+10);draw()}
 $('#expand').onclick=e=>{const on=$('#drawing').classList.toggle('wide');e.target.textContent=on?'Close':'Expand';draw()}
 const observer=new ResizeObserver(draw);observer.observe(c)
 stopVR=()=>{dead=true;observer.disconnect();geo.dispose();mat?.dispose();map?.dispose();renderer.dispose();renderer.forceContextLoss();stopVR=()=>{}}
}
function furnished(m,p){
 const {W,D}=m
 const rect=(x,y,w,h,f='#fff',s=.045)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#544f49" stroke-width="${s}"/>`
 const line=(x,y,a,b)=>`<path d="M${x} ${y}L${a} ${b}" stroke="#494944" stroke-width=".06"/>`
 const wood=finishes[p.finish][5]
 return `<svg viewBox="-4 -4 ${W+8} ${D+9}" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="boards" width="4" height=".48" patternUnits="userSpaceOnUse">${rect(0,0,4,.48,'#efe6d8',.018)}</pattern></defs>
 ${m.rooms.map(r=>{
 const {name:n,x,w,d}=r,y=D-r.y-d,a=w/2
 if(n==='Passage')return rect(x,0,w,D,'#f6f2ea')+rect(x+.2,D-.2,w-.4,.4,'white',0)
 let items=''
 if(n.startsWith('Bed')){
 items=rect(a-2.55,.35,5.1,6.4)+rect(a-2.5,2,5,4.7,wood)+rect(a-2.25,.64,2,1)+rect(a+.25,.64,2,1)+rect(a-2.5,2,5,.52,'#eee9de')
 for(const k of [a-3.7,a+2.6])items+=rect(k,.35,1.1,1.35,wood)+`<circle cx="${k+.55}" cy="1" r=".33" fill="#fff4b3"/>`
 }else if(n==='Kitchen'){
 items=rect(.25,.25,w-.5,2,wood)+rect(x<.1?.25:w-2.25,2.25,2,d-2.6,wood)+rect(a-1,.45,2,1.5)+rect(a-.84,.6,1.68,1.2,'#cad1cc')
 }else if(n==='Bath'){
 items=rect(.25,.25,3,3)+line(.25,.25,3.25,3.25)+line(.25,3.25,3.25,.25)+rect(w-2.45,.25,2.1,1.4)+`<ellipse cx="${a+.6}" cy="1.4" rx=".7" ry="1" fill="white" stroke="#555" stroke-width=".07"/>`
 }else if(n==='Living'){
 items=rect(a-3.4,.5,6.8,6,'#e1d6bd')+rect(a-3.2,.55,6.4,2.6,wood)+rect(a-3.2,3.15,2.1,2,wood)+rect(a-.6,4,2.7,1.45)
 for(let j=0;j<3;j++)items+=rect(a-3+j*2,1,1.94,2,'#faf3e9')
 }else{
 items=rect(a-2,.9,4,2.35,wood)
 for(const k of [a-1.9,a+.25])items+=rect(k,.2,1.55,.7)+rect(k,3.25,1.55,.8)
 }
 const edge=x<.1?w:0,dir=edge?-1:1,L=Math.min(3,d-.6),b=(d-L)/2
 return `<g transform="translate(${x} ${y})">${rect(0,0,w,d,n==='Bath'?'#e3eceb':'url(#boards)',.31)}${items}
 ${rect(edge-.18,b,.36,L,'#fff',0)}${line(edge,b,edge+dir*L,b)}
 <path d="M${edge+dir*L} ${b} Q${edge+dir*L} ${b+L} ${edge} ${b+L}" stroke="#777" stroke-width=".055" stroke-dasharray=".16 .09" fill="none"/>
 ${rect(w-edge-.12,d*.32,.24,d*.36,'#cbecf0')}
 <g transform="translate(${a} ${d*.71})">${rect(-3.45,-.96,6.9,2.18,'#ffffffee',0)}<text text-anchor="middle" font-size=".93">${n}</text><text text-anchor="middle" y=".96" font-size=".76">${fmt(w)} × ${fmt(d)}</text></g></g>`
 }).join('')}
 ${line(0,-1,W,-1)+line(-1,0,-1,D)}
 <g text-anchor="middle" font-size="1.05"><text x="${W/2}" y="-1.6">${fmt(W)} ft</text><text transform="translate(-1.7 ${D/2}) rotate(-90)">${fmt(D)} ft</text><text x="${W/2}" y="${D+2}">${p.face} entry · dimensions in feet</text></g></svg>`
}
function elevations(){
 const k=layout(p).rooms.find(r=>r.name==='Kitchen')
 return [k.w,k.d].map((ft,i)=>{
 const mm=Math.floor(ft*304.8),run=mm-(i?600:0),count=Math.floor(run/600)
 return `<h3>Elevation ${i?'B · return':'A · sink wall'}</h3><small>${mm} mm wall · ${count} bays × 600 mm · ${run-count*600} mm allowance ${i?'· 600 mm corner reserved':''}</small>
 <svg viewBox="-520 -350 ${run+800} 3250" style="width:100%" stroke="#263632" fill="none" stroke-width="9">
 <path d="M0 0H${run}V2600H0Z M0 1750H${run}M0 2500H${run}M0 -120H${run}"/>
 ${Array.from({length:count},(_,j)=>`<g transform="translate(${600*j} 0)"><rect y="1780" width="600" height="720"/><rect y="400" width="600" height="750"/><path d="M0 400L600 775L0 1150M0 1780L600 2140L0 2500" stroke-dasharray="25 16"/><path d="M220 1840h160M220 1090h160"/></g>`).join('')}
 ${i?'':`<path d="M${300+600*Math.floor(count/2)} 1750v-310h120v75"/>`}
 <g stroke="none" fill="#243832" font-size="104"><text x="-490" y="430">2200</text><text x="-490" y="1150">1450</text><text x="-460" y="1750">850</text><text x="-460" y="2600">FFL</text><text x="${run/2-220}" y="-170">${run} mm</text></g></svg>`
 }).join('')+'<small>Concept only · heights above finished floor in mm. Confirm services, openings and appliance sizes before ordering.</small>'
}
