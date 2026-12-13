import {local,box,quad,P,cyl,tube,glow,max,min,cos,sin,PI} from './mesh.js'

// 학생회관 as the school photograph shows it from the north: the salmon tower carries an
// overhanging lookout storey under a deep roof slab, an aerial mast stands on the main
// roof beside it, and the name 동국대학교 with the university's flower stands on a steel
// frame at the west end of the roof, facing the slope below.
const steel=0x6f7377,letter=0x6c737a
// Hangul drawn as strokes in a unit square, u to the reader's right and v up: bars as
// [u0,v0,u1,v1] and rings as [u,v,r].
const glyphs={
  동:{bars:[[.18,.95,.82,.95],[.18,.95,.18,.66],[.18,.66,.84,.66],[.5,.6,.5,.5],[.04,.5,.96,.5]],rings:[[.5,.2,.17]]},
  국:{bars:[[.16,.95,.84,.95],[.84,.95,.84,.66],[.04,.56,.96,.56],[.5,.56,.5,.43],[.18,.36,.84,.36],[.84,.36,.84,.02]],rings:[]},
  대:{bars:[[.06,.86,.5,.86],[.06,.86,.06,.14],[.06,.14,.54,.14],[.7,.98,.7,.02],[.92,.98,.92,.02],[.7,.53,.92,.53]],rings:[]},
  학:{bars:[[.18,.98,.38,.98],[.04,.86,.54,.86],[.74,.98,.74,.42],[.74,.72,.9,.72],[.12,.32,.86,.32],[.86,.32,.86,.02]],rings:[[.29,.6,.15]]},
  교:{bars:[[.16,.92,.84,.92],[.84,.92,.84,.56],[.34,.46,.34,.24],[.66,.46,.66,.24],[.04,.2,.96,.2]],rings:[]},
}
// Draw a word in the local plane z=d, reading towards local -x from x0 (so it reads left to
// right for someone facing the local -z side).
function word(text,x0,y0,d,size,gap,c){
  const w=.12*size
  Array.from(text).forEach((ch,k)=>{
    const g=glyphs[ch],ox=x0-k*(size+gap)
    const at=(u,v)=>[ox-u*size,y0+v*size]
    for(const [u0,v0,u1,v1] of g.bars){
      const [a,b]=at(u0,v0),[e,f]=at(u1,v1)
      box((a+e)/2,min(b,f)-w/2,d,abs(a-e)+w,abs(b-f)+w,.16,c)
    }
    for(const [u,v,r] of g.rings){
      const [cx,cy]=at(u,v),R=r*size,n=14
      for(let i=0;i<n;i++){
        const t0=i/n*2*PI,t1=(i+1)/n*2*PI
        const p=(t,rr)=>P(cx+cos(t)*rr,cy+sin(t)*rr,d-.08)
        quad(p(t0,R-w/2),p(t1,R-w/2),p(t1,R+w/2),p(t0,R+w/2),c)
        const q=(t,rr)=>P(cx+cos(t)*rr,cy+sin(t)*rr,d+.08)
        quad(q(t0,R-w/2),q(t1,R-w/2),q(t1,R+w/2),q(t0,R+w/2),c)
      }
    }
  })
}
const abs=Math.abs
// The university's flower: petals in red, orange and yellow fanned round a point.
function flower(cx,cy,d,R){
  const petals=[[.35,0xd8432b],[.95,0xe9622b],[1.55,0xf08a2c],[2.15,0xf6b733],[2.75,0xf3a12f],[3.35,0xe5582a],[3.95,0xd8432b],[4.55,0xef7a2c],[5.15,0xf6c03a],[5.75,0xe9622b]]
  for(const [t,c] of petals){
    const L=R*(.75+.25*sin(t*3)),s=.2
    const p=(r,a,z)=>P(cx+cos(a)*r,cy+sin(a)*r,z)
    for(const z of [d-.06,d+.06]){
      quad(p(R*.18,t,z),p(L*.55,t-s,z),p(L,t,z),p(L*.55,t+s,z),c)
    }
  }
}
export function studentUnion(blocks){
  const tower=blocks.find(b=>b.n===7),main=blocks.find(b=>b.roof==='garden')
  if(!tower||!main)return
  // The lookout storey and its roof slab over the tower.
  const X=tower.pts.map(p=>p[0]),Z=tower.pts.map(p=>p[1])
  const cx=(min(...X)+max(...X))/2,cz=(min(...Z)+max(...Z))/2,w=max(...X)-min(...X),d=max(...Z)-min(...Z),t=tower.top
  box(cx,t,cz,w+1.6,3.3,d+1.6,0xd8a18a)
  for(const [sx,sz,L,ang] of [[0,-1,w+1.6,0],[0,1,w+1.6,PI],[-1,0,d+1.6,-PI/2],[1,0,d+1.6,PI/2]]){
    local(cx+sx*(w/2+.8),t,cz+sz*(d/2+.8),ang,()=>{
      for(let u=-L/2+.9;u<L/2-.6;u+=1.5)box(u,1,-.05,1.25,1.55,.1,0x3a4d58,'windows')
      box(0,.85,-.08,L,.12,.18,0xe3c3b2)
    })
  }
  box(cx,t+3.3,cz,w+4.6,.7,d+4.6,0xe2d2c4)
  // The dark glazed strip up the tower's north-west face.
  const F=tower.top-main.top,y0=tower.top-7*F
  local(-183.75,y0,-168.45,Math.atan2(-2.3,2.9),()=>{
    box(0,F*.6,-.06,1.7,7*F-F*.9,.14,0x2c3a42,'windows')
    for(let j=1;j<7;j++)box(0,j*F,-.14,1.8,.1,.1,0x55504c)
  })
  box(cx,t+4,cz,w+4.7,.12,d+4.7,0xb7aba0)
  // An aerial mast with two arms on the main roof by the tower.
  const mx=-188.6,mz=-160.5,mt=main.top
  box(mx,mt,mz,1.4,.4,1.4,0xa9a49b)
  cyl(mx,mt+.4,mz,.09,9,steel,6)
  for(const h of [6.5,8.4])box(mx,mt+h,mz,2.2,.06,.06,steel)
  for(const h of [6.5,8.4])for(const s of [-1,1])box(mx+s*1.05,mt+h-.5,mz,.05,.55,.05,steel)
  // The name sign: a steel frame along the north parapet near the west end, its grey
  // letters reading from the east, and the flower at the west end.
  const sz=-168.9,ang=Math.atan2(2.6,28.1),size=2,gap=.42,y=mt+1.9
  local(-201.6,mt,sz,ang,()=>{
    for(const u of [5.4,2.7,0,-2.7,-5.4,-8.1])box(u,0,.3,.14,y-mt+size+.3,.14,steel)
    for(const h of [1.2,y-mt+size*.5,y-mt+size+.15])box(-1.3,h,.3,14.2,.09,.1,steel)
    for(const u of [5.4,0,-5.4])tube([u,0,1.6],[u,y-mt+size*.8,.36],.05,steel,5)
    word('동국대학교',5.9,y-mt,.05,size,gap,letter)
    flower(-7.6,y-mt+size*.48,.05,1.35)
    glow(-.8,y-mt+size*.5,-.8,13,0xfff1d6)
  })
}
