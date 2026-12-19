const $=s=>document.querySelector(s), main=$('main')
let p={...initial},mode=3,spin=!matchMedia('(prefers-reduced-motion: reduce)').matches
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN')
const photo=i=>'<div class="photo" style="background-position:'+[0,100,0,100][i]+'% '+[0,0,100,100][i]+'%"></div>'
const descriptions=['Modern tropical','Exposed brick','Kerala inspired','Contemporary stone']
function saved(){try{return JSON.parse(localStorage.nests||'[]')}catch{return []}}
function openDesign(i){mode=3;roomIndex=0;p={...p,style:i,finish:i};location.hash='studio'}
function restore(i){mode=3;roomIndex=0;p=saved()[i];location.hash='studio'}
function removeDesign(i){const list=saved();list.splice(i,1);localStorage.nests=JSON.stringify(list);render()}
function render(){
 stopVR();disposeTour();cancelAnimationFrame(frame)
 const page=location.hash.slice(1)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash.slice(1)===page))
 if(page==='studio')studio()
 else if(page==='saved'){
 main.innerHTML='<h1>Your designs</h1><p>Saved on this device.</p><div class="grid">'+saved().map((q,i)=>`
 <div><button class="card" style="width:100%" onclick="restore(${i})">${photo(q.style)}<h3>${styles[q.style]}</h3>${q.w} × ${q.d} ft · ${q.beds} BHK<br>${finishes[q.finish][0]} · ${q.face}</button><p><button onclick="removeDesign(${i})">Remove</button></p></div>`).join('')+'</div><a href="#studio">Create a design →</a>'
 }else{
 main.innerHTML=`<div class="hero"><div class="intro"><span class="eyebrow">Personal home studio</span>
 <h1>Your plot.<br><em>Your style.</em></h1>
 <p>Explore a floor plan, tour your rooms and estimate your build in minutes.</p>
 <button class="primary" onclick="location.hash='studio'">Design my home　↗</button></div>
 <div class="photo" id="feature"><span class="badge">01 / 04　 Palm House</span></div></div>
 <section><div class="row"><h2>Find your style</h2><small>4 collections</small></div>
 <div class="grid">${styles.map((s,i)=>`<button class="card" onclick="openDesign(${i})" onfocus="featureStyle(${i})" onmouseenter="featureStyle(${i})">${photo(i)}<h3>${s} ↗</h3><small>${descriptions[i]}</small></button>`).join('')}</div>
 <p>Exterior images are style references. The studio adapts the room layout and finishes to your brief.</p></section>`
 featureStyle(p.style)
 }
 window.scrollTo(0,0)
}
function featureStyle(i){
 $('#feature').style.backgroundPosition=[0,100,0,100][i]+'% '+(i<2?'17%':'83%')
 $('.badge').textContent='0'+(i+1)+' / 04　 '+styles[i]
}
const limits={w:['Width · ft',20,80],d:['Depth · ft',25,100],front:['Front gap · ft',0,30],rear:['Rear gap · ft',0,30],side:['Each side · ft',0,20],rate:['Rate · ₹/ft²',1,50000]}
function studio(){
 const field=k=>`<label>${limits[k][0]}<input id="${k}" type="number" step=".01" required min="${limits[k][1]}" max="${limits[k][2]}" value="${p[k]}" oninput="update()"></label>`
 const select=(k,label,values)=>`<label>${label}<select id="${k}" onchange="if(this.id==='style')document.getElementById('finish').value=this.value; update()">${values.map((v,i)=>`<option value="${typeof p[k]==='string'?v:i}" ${p[k]===(typeof p[k]==='string'?v:i)?'selected':''}>${v}</option>`).join('')}</select></label>`
 main.innerHTML=`<div class="row"><h2>Design studio</h2><button onclick="p={...initial};mode=3;roomIndex=0;studio()">Reset</button></div>
 <div class="studio"><div class="panel"><b>Tell us about your plot</b>
 <textarea id="brief" aria-label="Design request" placeholder="30 × 50 ft, east facing, 2 BHK, brick"></textarea>
 <div class="chips"><button onclick="applyBrief()">Use my brief →</button><small>Single floor · feet</small></div><small id="feedback"></small>
 <div class="fields">${field('w')+field('d')+select('face','Road side',['East','West','North','South'])}
 <label>Bedrooms<select id="beds" onchange="update()">${[1,2,3].map(n=>'<option '+(n===p.beds?'selected':'')+'>'+n+'</option>').join('')}</select></label>
 ${select('style','Design',styles)+select('finish','Interior',finishes.map(f=>f[0]))}</div>
 <details><summary>Site gaps & build rate</summary><div class="fields">${['front','rear','side','rate'].map(field).join('')}</div><small>Illustrative defaults. Confirm local setbacks and enter your own contractor rate.</small></details>
 <div id="notice" role="status"></div></div>
 <div class="panel" id="result"></div></div>`
 update()
}
function applyBrief(){
 const patch=parseBrief($('#brief').value)
 if(patch.beds!==undefined&&![1,2,3].includes(patch.beds))delete patch.beds
 for(const k in patch)$('#'+k).value=patch[k]
 $('#feedback').textContent=Object.keys(patch).length?'Applied only '+Object.entries(patch).filter(([k])=>k!=='finish').map(([k,v])=>({w:v+' ft wide',d:v+' ft deep',beds:v+' BHK',face:v,style:styles[v]})[k]).join(' · ')+'. Check the fields below.':'Try “30 by 50, 2 BHK, east facing”.'
 update()
}
function update(){
 stopVR();disposeTour();cancelAnimationFrame(frame)
 const invalid=Object.keys(limits).find(k=>!$('#'+k).validity.valid)
 $('#result').innerHTML=''
 if(invalid){const [label,min,max]=limits[invalid];$('#notice').textContent=label+' must be '+min+'–'+max+'.';$('details').open=true;return}
 const q={...p}
 for(const k of [...Object.keys(limits),'style','finish','beds'])q[k]=+$('#'+k).value
 q.face=$('#face').value
 const m=layout(q)
 $('#notice').textContent=m.error||''
 if(m.error)return
 p=q
 $('#result').innerHTML=`<div class="eyebrow">${styles[p.style]} · ${p.beds} BHK · ${p.face}</div>
 <div class="chips">${[3,4,1,2,5,6].map(i=>`<button class="${mode===i?'selected':''}" onclick="mode=${i};update()">${['3D model','Floor plan','Interiors','Renders','Walkthrough','MEP','Video study'][i]}</button>`).join('')}</div>
 <div id="drawing">${mode===0?'<canvas aria-label="Rotating cutaway of your home"></canvas>':mode===1?furnished(m,p):mode===3?renders(m):mode===4?'':mode===6?cinema():mode===5?mep(m):interior()}</div>
 <div class="chips">${mode===0?`<button onclick="spin=!spin;update()">${spin?'Pause':'Rotate'}</button><small>Drag to turn</small>`:''}
 ${mode!==2&&mode!==3&&mode!==4?'<button onclick="p.mirror=1-p.mirror;update()">Mirror plan</button>':''}</div>
 <div class="row"><div><small>Footprint</small><h3>${fmt(m.area)} ft²</h3></div><div><small>Build estimate</small><h3>${money(m.cost)}</h3></div></div>
 <small>At ₹${p.rate}/ft² · excludes land, fees and interiors. Concept only. Verify site conditions, regulations and structure before building.</small>
 <div class="chips"><button class="primary" onclick="save(this)">Save design</button><button onclick="reportPlan()">Engineer brief ↗</button></div>`
 if(mode===4)panorama(m);if(mode===6)startTour(m,p)
 if(mode===0)orbit($('canvas'),m,spin)
}
function cabinet(){
 const kitchen=layout(p).rooms.find(r=>r.name==='Kitchen')
 const run=Math.floor(kitchen.d*304.8)
 const count=Math.max(1,Math.floor((run-100)/600))
 const width=count*600
 const modules=Array.from({length:count},(_,i)=>`<g transform="translate(${i*600} 0)">
 <rect width="592" height="745" y="35" fill="${finishes[p.finish][5]}"/>
 <rect width="104" height="15" x="245" y="90" rx="7" fill="#514231"/></g>`).join('')
 return `<h3>Kitchen · base units</h3><svg width="100%" viewBox="-30 -60 ${width+60} 950"><rect width="${width}" height="850" fill="#544e43"/>${modules}<rect width="${width}" height="35" fill="#babbb7"/></svg><p>Wall zone ${run} mm · ${count} × 600 mm modules · ${run-width} mm unallocated. Illustrative straight run before sinks, appliances and openings.</p>`
}
function interior(){
 const [name,...spec]=finishes[p.finish]
 return '<div class="gallery finish'+p.finish+'" style="background-position:100% 0"></div><small>Kitchen finish reference · concept elevations below</small>'+elevations()+'<h3>'+name+'</h3><div style="border-radius:12px;height:28px;background:'+spec[4]+'"></div><table>'+['Cabinet finish','Flooring','Wall finish','Hardware'].map((k,i)=>'<tr><td>'+k+'</td><td>'+spec[i]+'</td></tr>').join('')+'</table><p>Kitchen concept · 600 mm deep worktop, 850 mm high. Confirm appliance sizes, clearances and services before fabrication.</p>'
}
function save(button){
 try{localStorage.nests=JSON.stringify([p,...saved().filter(x=>JSON.stringify(x)!==JSON.stringify(p))]);button.textContent='Saved ✓'}catch{button.textContent='Storage unavailable'}
}
function reportPlan(){
 const m=layout(p)
 $('#report').innerHTML=`<h2>${styles[p.style]} · Concept brief</h2>
 <p>Plot ${p.w} × ${p.d} ft · ${fmt(p.w*p.d/9)} sq yd · ${p.face} road<br>Gaps in feet · front ${p.front}, rear ${p.rear}, each side ${p.side}</p>
 ${furnished(m,p)}<table><tr><th>Space</th><th>Width × depth (ft)</th><th>ft²</th></tr>${m.rooms.map(r=>`<tr><td>${r.name}</td><td>${fmt(r.w)} × ${fmt(r.d)}</td><td>${fmt(r.w*r.d)}</td></tr>`).join('')}</table>
 <p>Gross footprint ${fmt(m.area)} ft² × ₹${p.rate} = ${money(m.cost)}. Excludes land, fees and interiors.</p>${interior()}
 ${mep(m,true)}<b>For professional review only</b><p>Gross zones exclude wall deductions. Verify measurements, setbacks, access, openings, ventilation, services and structural design with qualified local professionals. Unsuitable for construction or approvals.</p>`
 $('dialog').showModal()
}
window.onhashchange=render
render()
