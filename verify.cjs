const assert=require('node:assert/strict'),fs=require('node:fs')
const {initial,layout,parseBrief}=new Function(fs.readFileSync('dist/model.js','utf8')+';return {initial,layout,parseBrief}')()
let tested=0
for(let w=20;w<=80;w+=2)for(let d=25;d<=100;d+=3)
for(let style=0;style<4;style++)for(let beds=1;beds<=3;beds++)for(let mirror=0;mirror<=1;mirror++){
 const m=layout({...initial,w,d,style,beds,mirror})
 if(m.error)continue
 tested++
 assert.equal(m.rooms.filter(r=>r.name.startsWith('Bed')).length,beds)
 assert(Math.abs(m.rooms.reduce((s,r)=>s+r.w*r.d,0)-m.area)<1e-6)
 for(const a of m.rooms){
 assert(a.x>=-1e-6&&a.y>=0&&a.x+a.w<=m.W+1e-6&&a.y+a.d<=m.D+1e-6)
 for(const b of m.rooms)if(a!==b)assert(a.x+a.w<=b.x+1e-6||b.x+b.w<=a.x+1e-6||a.y+a.d<=b.y+1e-6||b.y+b.d<=a.y+1e-6)
 }
}
assert.deepEqual(parseBrief('36 by 60, 3 bhk, west facing, Kerala'),{w:36,d:60,beds:3,face:'West',style:2,finish:2})
console.log(tested,'zone layouts passed')
