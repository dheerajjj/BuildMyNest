// A moving camera in measured room envelopes. All positions are in feet.
let disposeTour=()=>{}
function startTour(model,selection){
 const T=window.THREE,canvas=$('#movie'),stage=$('#cinema')
 let renderer
 try{renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}
 catch{stage.innerHTML='<p>Enable hardware acceleration and WebGL to view this 3D tour.</p>';return}
 canvas.width=960;canvas.height=540
 const ctx=canvas.getContext('2d')
 const reference=new Image()
 const swatch=document.createElement('div')
 swatch.className='finish'+selection.finish
 stage.append(swatch)
 reference.src=getComputedStyle(swatch).backgroundImage.slice(5,-2)
 swatch.remove()
 renderer.setSize(960,540,false)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const camera=new T.PerspectiveCamera(68,16/9,.05,180)
 const rooms=model.rooms.filter(r=>r.name!=='Passage').sort((a,b)=>a.y-b.y)
 const [wood,wall,accent,tile]=[
 ['#b78958','#f6eee1','#738974','#efe6d7'],
 ['#744534','#f9e3c9','#aa5237','#c78058'],
 ['#955b30','#fff4d9','#355f58','#80928d'],
 ['#464341','#eeeeea','#263952','#989999']
 ][selection.finish]
 const scene=new T.Scene(),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,32)
 const cache=new Map()
 function texture(type){
 const c=document.createElement('canvas');c.width=c.height=256
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256)
 if(type==='wood'){
 for(let j=0;j<850;j++){g.fillStyle='rgba(50,20,0,'+Math.random()*.12+')';g.fillRect(Math.random()*256,Math.random()*380-120,.8,Math.random()*150)}
 }else{
 g.strokeStyle='#aaa';g.lineWidth=2;g.strokeRect(0,0,256,256)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;return map
 }
 const grain=texture('wood'),floor=texture('tile')
 function box(x,y,z,w,h,d,color,cylinder=false){
 if(!cache.has(color))cache.set(color,new T.MeshStandardMaterial({color,map:color===wood?grain:color===tile?floor:null,roughness:.72}))
 const obj=new T.Mesh(cylinder?round:cube,cache.get(color))
 obj.scale.set(w,h,d);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;scene.add(obj);return obj
 }
 const sun=new T.DirectionalLight(0xffe5bf,2.4)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:80})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0003;sun.shadow.normalBias=.025
 const glow=new T.HemisphereLight(0xfffaf1,0xffe2c9,1.65)
 const white='#fff9ee',black='#252825',metal=selection.finish===3?black:'#c49553'
 function build(r){
 scene.clear()
 const W=r.w,D=r.d,side=r.x<.01?-1:1
 scene.add(glow,sun,sun.target)
 sun.position.set(-W*.35,9,D*.69);sun.target.position.set(1,0,1)
 floor.repeat.set(W/2,D/2)
 box(0,-.08,D/2,W,.16,D,tile)
 box(0,10,D/2,W,.12,D,wall)
 box(0,5,-.06,W,10,.12,wall)
 for(const k of [-1,1]){
 box(k*W/2,5,D/2,.1,10,D,wall)
 box(k*W/2,.22,D/2,.15,.44,D,wood)
 box(k*W/2,9.65,D/2,.26,.25,D,white)
 }
 box(0,.22,.02,W,.44,.11,wood)
 if(r.name.startsWith('Bed')||r.name==='Living'){
 const px=-side*(W/2-.86)
 box(px,.75,1.65,1.3,1.5,1.3,'#bc835e',true)
 for(let k=0;k<9;k++){
 const angle=k*2.4
 box(px,2.25,1.65,.045,2.3,.045,'#405832',true)
 const leaf=box(px+.42*Math.cos(angle),3+k*.18,1.65+.42*Math.sin(angle),.64,1.7,.13,k%2?'#376140':'#789059',true)
 leaf.rotation.z=Math.cos(angle)*.94;leaf.rotation.x=Math.sin(angle)*.94
 }
 }
 const span=Math.min(8,W*.82)
 const bed=r.name.startsWith('Bed')
 function art(x,y,w,h){
 box(x,y,.13,w,h,.14,wood);box(x,y,.22,w-.14,h-.14,.06,white)
 box(x,y,.26,w*.76,h*.76,.04,accent)
 box(x,y+.15,.3,w*.43,.05,w*.43,metal,true).rotation.x=Math.PI/2
 }
 function lamp(x,z){
 box(x,8.1,z,.038,3.8,.038,black)
 box(x,6.35,z,.78,.68,.78,metal,true)
 box(x,6,z,.65,.06,.65,white,true)
 }
 function unit(x,z,w,h,d){
 box(x,h/2,z,w,h,d,wood)
 box(x,h,z,w+.06,.1,d+.05,white)
 const n=Math.ceil(w/1.9)
 for(let i=0;i<n;i++){
 let a=x-w/2+w*(i+.5)/n
 box(a,h/2,z+d/2,w/n-.04,h-.16,.06,accent)
 box(a,h-.33,z+d/2+.05,.45,.045,.06,metal)
 }
 }
 if(r.name==='Kitchen'||r.name==='Bath'){
 const kitchen=r.name==='Kitchen'
 unit(0,1,kitchen?W-.12:W*.66,2.8,2)
 box(0,2.87,1.1,1.8,.06,1.1,black)
 box(0,3.27,.41,.09,.85,.09,metal)
 box(0,3.68,.7,.09,.1,.65,metal)
 if(kitchen){
 for(let j=0;j<6;j++)box((j-2.5)*W/6,6.86,.66,W/6-.04,3,1.32,wood)
 box(0,5.34,.62,W,.05,1,white)
 unit(-W/2+1,D/2+1,2,2.8,D-2.2)
 box(W*.29,2.9,1.1,2,.08,1.35,black)
 for(let k of [-1,1])box(W*.29+k*.5,2.97,1.1,.65,.06,.65,'#626567',true)
 }else{
 box(0,5.6,.13,3.6,.16,3.6,metal,true).rotation.x=Math.PI/2
 box(0,5.6,.22,3.42,.06,3.42,'#adc0bf',true).rotation.x=Math.PI/2
 lamp(-2.5,1);lamp(2.5,1)
 }
 }else if(r.name==='Dining'){
 art(0,5,3,3);lamp(0,D*.4)
 box(0,1.4,D*.4,1,2.8,1,wood,true);box(0,2.85,D*.4,4.4,.17,4.4,wood,true)
 for(let k of [-1,1])for(let j of [-1,1])box(k*2,1,D*.4+j*1.4,1.2,2,1.2,accent,true)
 }else{
 const length=bed?6.6:3
 box(0,.05,4,span,.07,6,'#cfbc9d')
 for(let i=-8;i<=8;i++)box(i*span/17,4,.09,span/17-.045,8,.15,wood)
 art(0,5.7,3.2,2.7)
 const width=Math.min(6,W-2.5)
 box(0,.52,length/2+.48,width,1,length,wood)
 box(0,2,.55,width,2.7,.65,accent)
 box(0,1.35,length/2+.48,width,.72,length,white)
 for(let k of [-1,1]){
 box(k*width*.235,2.07,1.46,width*.42,1.27,.57,white).rotation.x=-.27
 lamp(k*(width/2+.55),1.45)
 if(bed)unit(k*(width/2+.56),1.2,1,1.6,1.5)
 else box(k*(width/2-.24),1.45,2,.54,1.75,2.95,accent)
 }
 if(bed)box(0,1.78,5.13,width+.08,.19,3.65,accent)
 else{
 box(0,.73,5.24,1.45,1.46,1.45,wood,true);box(0,1.5,5.24,3.1,.16,3.1,white,true)
 box(0,1.94,5.24,.5,.8,.5,accent,true)
 }
 }
 // Recessed window and drapery on the outside wall.
 const X=side*(W/2-.12),z=D*.47
 box(X,5,z,.12,6,D*.44,'#cce4e1')
 for(let i=-1;i<=1;i++)box(X-side*.09,5,z+i*D*.21,.1,6,.08,black)
 for(let k of [-1,1])for(let i=0;i<5;i++)box(X-side*.21,4.75,z+k*(D*.23+i*.13),.26,9,.24,i%2?white:'#ded0b9',true)
 }
 let raf,index=-1,seconds=0,start=0,playing=false,rec=null,link='',alive=true
 const duration=rooms.length*5
 const seek=$('#seek'),play=$('#play'),save=$('#export')
 seek.max=duration
 function paint(){
 const i=Math.min(rooms.length-1,Math.floor(seconds/5)),r=rooms[i]
 if(index!==i){build(r);index=i;$('#shot').textContent=(i+1)+' / '+rooms.length+' · '+r.name+' · '+fmt(r.w)+' × '+fmt(r.d)+' ft'}
 const u=.5-.5*Math.cos(Math.PI*(seconds-i*5)/5)
 const dir=r.x<.01?1:-1
 const distance=Math.min(r.d-.23,r.name==='Bath'?9:14)
 camera.position.set((u-.5)*Math.min(r.w*.5,5)*dir,5.15-.38*u,distance*(1-.11*u))
 camera.lookAt(0,3.4,.95)
 const phase=seconds-i*5
 const tileIndex=r.name==='Living'?0:r.name==='Kitchen'?1:r.name.startsWith('Bed')?2:r.name==='Bath'?3:-1
 const blend=tileIndex<0||!reference.naturalWidth?0:Math.min(1,Math.max(0,(phase-2.85)*2))
 if(blend<1){
 renderer.render(scene,camera)
 ctx.drawImage(renderer.domElement,0,0)
 }
 if(blend>0){
 const w=reference.naturalWidth/2,h=reference.naturalHeight/2
 ctx.globalAlpha=blend
 ctx.drawImage(reference,(tileIndex%2)*w+3,Math.floor(tileIndex/2)*h+(h-w*9/16)/2,w-6,w*9/16,0,0,960,540)
 ctx.globalAlpha=1
 }
 const shade=ctx.createLinearGradient(0,400,0,540)
 shade.addColorStop(0,'#07151100');shade.addColorStop(1,'#071511db')
 ctx.fillStyle=shade;ctx.fillRect(0,400,960,140)
 ctx.fillStyle='white';ctx.font='34px Georgia'
 ctx.fillText(r.name+'   /   '+finishes[selection.finish][0],30,499)
 ctx.font='bold 20px Arial';ctx.textAlign='right'
 ctx.fillText(blend>.5?'FINISH REFERENCE':fmt(r.w)+' × '+fmt(r.d)+' FT   ·   3D CONCEPT',930,499)
 ctx.textAlign='left'
 seek.value=seconds;$('#clock').textContent=Math.floor(seconds)+' / '+duration+' s'
 }
 function pause(){playing=false;cancelAnimationFrame(raf);play.textContent=seconds>=duration?'Replay':'Play'}
 function tick(t){
 seconds=Math.min(duration,Math.max(0,(t-start)/1000));paint()
 if(seconds>=duration){pause();if(rec?.state==='recording')rec.stop()}
 else raf=requestAnimationFrame(tick)
 }
 function run(){pause();if(seconds>=duration)seconds=0;start=performance.now()-seconds*1000;playing=true;play.textContent='Pause';raf=requestAnimationFrame(tick)}
 play.onclick=()=>playing?pause():run()
 seek.oninput=()=>{pause();seconds=+seek.value;paint()}
 const mime=window.MediaRecorder&&['video/webm;codecs=vp8','video/mp4','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
 if(!canvas.captureStream||!mime)save.hidden=true
 let stream
 save.onclick=()=>{
 const chunks=[]
 try{
 stream=canvas.captureStream(24);rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000})
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 rec.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop())
 if(!alive)return
 play.disabled=seek.disabled=false
 if(!chunks.length){save.textContent='Retry export';save.disabled=false;return}
 link=URL.createObjectURL(new Blob(chunks,{type:mime}))
 $('#replay').src=link;$('#replay').hidden=false
 $('#download').href=link;$('#download').download='BuildMyNest-'+selection.beds+'BHK.'+(mime.includes('mp4')?'mp4':'webm')
 $('#download').hidden=false;save.hidden=true
 }
 rec.start();seconds=0;run();play.disabled=seek.disabled=save.disabled=true;save.textContent='Recording…'
 }catch{save.textContent='Recording unavailable';save.disabled=true}
 }
 disposeTour=()=>{
 alive=false;pause();if(rec?.state==='recording')rec.stop()
 stream?.getTracks().forEach(t=>t.stop());if(link)URL.revokeObjectURL(link)
 cube.dispose();round.dispose();grain.dispose();floor.dispose();cache.forEach(m=>m.dispose());sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 disposeTour=()=>{}
 }
 paint()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)run()
}
