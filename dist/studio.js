let roomIndex=0,layer=0
const galleryNames=['Living','Kitchen','Bedroom','Bath','Exterior']
function renders(m){
 const r=m.rooms.find(x=>x.name===['Living','Kitchen','Bed 1','Bath'][roomIndex])
 const exterior=roomIndex===4
 const pos=i=>[0,100,0,100][i]+'% '+(i<2?0:100)+'%'
 return `<div class="gallery ${exterior?'photo':'finish'+p.finish}" style="background-position:${pos(exterior?p.style:roomIndex)}" role="img" aria-label="${galleryNames[roomIndex]} style reference">
 <div class="caption"><span>${exterior?styles[p.style]:finishes[p.finish][0]} · ${galleryNames[roomIndex]}</span>
 <button class="primary" onclick="mode=4;update()">▶ Tour my plan</button></div></div>
 <div class="chips compact">${galleryNames.map((name,i)=>`<button class="${i===roomIndex?'selected':''}" onclick="roomIndex=${i};update()">${name}</button>`).join('')}</div>
 <div class="row"><b>${r?fmt(r.w)+' × '+fmt(r.d)+' ft · '+r.name:styles[p.style]}</b><small>Style reference</small></div>
 <small>${r?'Your plan dimensions are shown above. The photo-style render illustrates materials and furnishings only.':'Exterior inspiration only. Storeys and openings can differ from your plan.'}</small>
 ${exterior?'':`<div class="chips compact">${finishes.map((f,i)=>`<button class="${p.finish===i?'selected':''}" onclick="document.getElementById('finish').value=${i};update()"><i style="background:${f[5]}"></i>${f[0]}</button>`).join('')}</div><small>${finishes[p.finish].slice(1,5).join(' · ')}</small>`}`
}
function cinema(){
 return `<div id="cinema"><canvas id="movie" aria-label="Interior camera tour"></canvas>
 <div class="row"><b id="shot"></b><small id="clock"></small></div>
 <input type="range" id="seek" aria-label="Tour time" min="0" step=".01" value="0">
 <div class="chips"><button id="play" class="primary">Play</button><button id="export">Record video</button>
 <a hidden id="download">Download video ↓</a></div>
 <video hidden controls playsinline id="replay"></video>
 <small>3D room studies alternate with finish references. Reference images illustrate the palette only. Furniture, windows and 10 ft ceilings are illustrative. Keep this tab open while recording. Changing your plan clears the recording.</small></div>`
}
const systems=['Mechanical','Electrical','Plumbing']
const colours=['#126c58','#a0440b','#1956aa']
function services(m){
 return m.rooms.flatMap(r=>{
 const wet=['Kitchen','Bath'].includes(r.name),passage=r.name==='Passage'
 const items=[[1,'L','Lighting']]
 if(!passage){
 items.push([0,wet?'V':'A',wet?'Exhaust':'Cooling provision'])
 if(wet)items.push([2,'W','Water and waste'])
 if(r.name!=='Bath')items.push([1,'P','Power provision'])
 }
 return items.map(([kind,code,desc])=>({kind,code,desc,name:r.name,
 x:r.x+r.w*({L:.5,V:.17,A:.17,P:.82,W:.82}[code]),y:m.D-r.y-r.d*(code==='P'?.75:.28)}))
 })
}
function mep(m,print=false){
 const points=services(m).filter(t=>print||layer===0||t.kind===layer-1)
 const symbols=points.map(t=>`<g transform="translate(${t.x} ${t.y})"><circle r=".74" fill="${colours[t.kind]}"/><text font-size=".94" text-anchor="middle" y=".32" fill="white">${t.code}</text></g>`).join('')
 return `<h3>MEP · service needs</h3>
 ${print?'':'<div class="chips compact">'+['All',...systems].map((v,i)=>`<button class="${layer===i?'selected':''}" onclick="layer=${i};update()">${v}</button>`).join('')+'</div>'}
 ${plan(m,p).replace('</svg>',symbols+'</svg>')}
 ${systems.map((s,i)=>{const group=points.filter(t=>t.kind===i)
 if(!group.length)return ''
 return `<h4 style="color:${colours[i]}">${s}</h4>`+[...new Set(group.map(t=>t.code))].map(c=>{
 const list=group.filter(t=>t.code===c)
 return `<p><b>${c} · ${list[0].desc}</b><br>${list.map(t=>t.name).join(', ')}</p>`
 }).join('')}).join('')}
 <small>Symbols flag room needs only. Positions are illustrative. A qualified MEP designer must determine loads, capacities, routes, clearances and code compliance.</small>`
}
