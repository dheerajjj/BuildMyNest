const fmt=n=>+n.toFixed(2)
function plan(m,p){
 const {W,D}=m
 return '<svg viewBox="-1 -2 '+(W+2)+' '+(D+5)+'" xmlns="http://www.w3.org/2000/svg">'+
 m.rooms.map(({name,x,y,w,d,color})=>{
 const cx=x+w/2,cy=D-y-d/2
 return '<rect x="'+x+'" y="'+(D-y-d)+'" width="'+w+'" height="'+d+'" fill="'+color+'" stroke="#29463d" stroke-width=".18"/><g text-anchor="middle" font-size="1.06" fill="#183d34" transform="translate('+cx+' '+cy+') rotate('+(name==='Passage'?-90:0)+')"><text>'+name+'</text><text y="1.35" font-size=".88">'+fmt(w)+' × '+fmt(d)+'</text></g>'
 }).join('')+'<text x="'+W/2+'" y="'+(D+1.9)+'" font-size="1.1" text-anchor="middle">'+p.face+' frontage · feet</text></svg>'
}
let frame
function orbit(canvas,m,spin){
 cancelAnimationFrame(frame)
 const ctx=canvas.getContext('2d'),{W,D}=m
 canvas.width=1100;canvas.height=860
 let angle=.54,last=0,drag=null
 function draw(time){
 if(last&&spin&&drag===null)angle+=Math.min(50,time-last)*.00023
 last=time
 const c=Math.cos(angle),s=Math.sin(angle),scale=970/Math.hypot(W,D)
 const depth=(x,y)=>x*s+y*c
 const point=([x,y,z])=>[550+scale*((x-W/2)*c-(y-D/2)*s),465-scale*(depth(x-W/2,y-D/2)*.62+z*.78)]
 ctx.clearRect(0,0,1100,860)
 function face(points,color){
 ctx.beginPath();points.map(point).forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()
 ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#42382816';ctx.lineWidth=1.3;ctx.stroke()
 }
 function box(x,y,w,d,z,h,color){
 const base=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],top=base.map(([a,b])=>[a,b,z+h])
 for(let i=0;i<4;i++){
 const j=(i+1)%4
 if(depth(base[i][0]+base[j][0]-2*x-w,base[i][1]+base[j][1]-2*y-d)<0)
 face([base[i],base[j],top[j],top[i]],i%2?'#917c68':'#baac97')
 }
 face(top,color)
 }
 box(0,0,W,D,-.6,.6,'#ece3d2')
 const items=[]
 for(const {name,x,y,w,d,color} of m.rooms){
 box(x,y,w,d,0,.06,color)
 const piece=(a,b,l,k,z,h,t)=>items.push([a,b,l,k,z,h,t])
 if(name!=='Passage'){
 piece(x,y,w,.17,.06,1.4,'#fffdf3')
 const inner=x<.01?x+w:x
 const outer=x<.01?0:W
 piece(outer,y,.17,d,.06,1.4,'#fffdf3')
 const segment=(d-3)/2
 piece(inner,y,.17,segment,.06,1.4,'#fffdf3')
 piece(inner,y+d-segment,.17,segment,.06,1.4,'#fffdf3')
 }
 if(name.startsWith('Bed')){
 box(x+w/2-2.6,y+d-7,5.2,6.6,.1,1,'#fffcf6')
 box(x+w/2-2.6,y+d-7,5.2,4.1,1.1,.2,'#739588')
 for(let i of [-2.3,.2])box(x+w/2+i,y+d-2,2,1.2,1.1,.35,'#fff')
 }else if(name==='Kitchen'){
 box(x+w-2.3,y+.4,2,d-.8,.1,2.5,'#faf6ed')
 box(x+.4,y+d-2.4,w-2.7,2,.1,2.5,'#faf6ed')
 }else if(name!=='Passage'){
 box(x+1,y+.6,w-2,1.9,.1,1.3,'#fffaf0')
 if(name==='Living')box(x+2.5,y+4,w-5,2,.1,.9,'#735240')
 }
 }
 items.push([0,D,W,.17,.06,1.4,'#fff'])
 items.sort((a,b)=>depth(b[0],b[1])-depth(a[0],a[1])).forEach(v=>box(...v))
 if(spin)frame=requestAnimationFrame(draw)
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)/100;drag=e.clientX;if(!spin)draw(0)}}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 draw(0)
}
