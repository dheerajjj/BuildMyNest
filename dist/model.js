const styles=['Palm House','Brick Court','Malabar','Slate Villa']
const finishes=[
 ['Honey oak','Oak laminate','Ivory porcelain','Matt sage','Brushed brass','#dcb98c'],
 ['Earth','Walnut veneer','Terracotta tile','Warm limewash','Antique bronze','#cc8665'],
 ['Heritage','Teak veneer','Kota stone','Cream plaster','Brass','#bb966e'],
 ['Midnight','Charcoal laminate','Grey porcelain','Soft white','Black steel','#899396']
]
const initial={w:30,d:50,beds:2,face:'East',side:3,front:5,rear:3,rate:2200,style:0,finish:0,mirror:0}
function parseBrief(raw){
 const s=raw.toLowerCase(), patch={}
 const size=s.match(/(\d+(?:\.\d+)?)\s*(?:ft|feet|')?\s*(?:x|×|by|\*)\s*(\d+(?:\.\d+)?)/)
 if(size&&!/metre|meter|\dm\b|yard/.test(s)){patch.w=+size[1];patch.d=+size[2]}
 const count=s.match(/(\d+)\s*(?:bhk|bed)/)
 if(count) patch.beds=+count[1]
 const face=s.match(/\b(north|south|east|west)\b/)
 if(face&&!/\b(north|south)[ -]?(east|west)/.test(s)) patch.face=face[1][0].toUpperCase()+face[1].slice(1)
 const style=['modern|palm','brick','kerala|malabar','slate|dark'].findIndex(x=>new RegExp(x).test(s))
 if(style>=0)patch.style=patch.finish=style
 return patch
}
function layout(p){
 const W=p.w-2*p.side,D=p.d-p.front-p.rear
 const a=(W-3.5)*[.5,.52,.48,.54][p.style],b=W-a-3.5
 const rooms=[],n=p.beds===3?3:2
 const row=D/n
 if(Math.min(a,b)<8||row<9)return {error:'Too tight for this layout. Try a wider or deeper plot, or fewer bedrooms. Keep required setbacks.'}
 function add(name,x,y,w,d,color){
 rooms.push({name,x:p.mirror?W-x-w:x,y,w,d,color})
 }
 const wood=finishes[p.finish][5]
 add('Passage',a,0,3.5,D,'#efe8db')
 add('Living',0,0,a,row,wood)
 add('Kitchen',a+3.5,0,b,row,'#b4cbb8')
 add('Bed 1',0,row,a,row,'#efdac7')
 const split=p.beds===2?row*.52:row*.56
 if(p.beds===2&&row<15)return {error:'Allow at least 30 ft of usable depth for this two-bedroom arrangement.'}
 add(p.beds===2?'Bed 2':'Dining',a+3.5,row,b,p.beds===2?row-5:split,'#e3d6ba')
 add('Bath',a+3.5,p.beds===2?2*row-5:row+split,b,p.beds===2?5:row-split,'#bfd6da')
 if(p.beds===3){add('Bed 2',0,2*row,a,row,'#e3d6ba');add('Bed 3',a+3.5,2*row,b,row,'#efdac7')}
 const area=W*D
 return {W,D,area,cost:area*p.rate,rooms}
}
