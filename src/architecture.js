import {buildings,entrances,streets,paths,bridges} from './footprints.js'
import {grade,inside,exclude} from './land.js'
import {parts} from './massing.js'
import {group,local,box,tri,quad,P,slab,cyl,tube,orb,tone,pick,rand,sin,cos,abs,min,max,hypot,clamp,PI,glow} from './mesh.js'
const cream=0xf0e7d4,slate=0x46505a,sill=0xd3cbbc,stone=0xb7a18d
const walks=streets.concat(paths).map(([,pts])=>pts)
// The bridge reaches Hyehwa Hall on its fourth floor, as the campus map describes.
const bridgeFloors={'혜화관':3}
const levels=new Map()
function pathDistance(x,z){
  let best=Infinity
  for(const pts of walks)for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[c,d]=pts[i],dx=c-a,dz=d-b,k=dx*dx+dz*dz||1
    const t=clamp(((x-a)*dx+(z-b)*dz)/k)
    best=min(best,hypot(a+dx*t-x,b+dz*t-z))
  }
  return best
}
// Where a mapped walkway ends at a door, it gives the direction people arrive from.
function approach(x,z){
  for(const pts of walks)for(let i=0;i<pts.length;i++){
    if(hypot(pts[i][0]-x,pts[i][1]-z)>1.5)continue
    const q=pts[i===0?1:i-1]
    if(!q)continue
    const L=hypot(q[0]-x,q[1]-z)||1
    return [(q[0]-x)/L,(q[1]-z)/L]
  }
  return null
}
// Each door is placed on the facade it opens from: the edge through the mapped
// entrance whose outward side meets the arriving path, else the longest edge.
function doorSites(name,pts,area){
  const sites=new Map(),add=(i,u,floor)=>{if(!sites.has(i))sites.set(i,[]);sites.get(i).push([u,floor])}
  const edge=i=>{
    const [x,z]=pts[i],[a,b]=pts[(i+1)%pts.length],dx=a-x,dz=b-z,L=hypot(dx,dz)
    const ang=Math.atan2(dz,dx)+(area<0?PI:0)
    return {x,z,dx,dz,L,nx:sin(ang),nz:-cos(ang)}
  }
  const mapped=entrances.filter(e=>e[0]===name)
  for(const [,ex,ez] of mapped){
    const dir=approach(ex,ez)
    let best=null
    for(let i=0;i<pts.length;i++){
      const e=edge(i)
      if(e.L<6.6)continue
      const t=clamp(((ex-e.x)*e.dx+(ez-e.z)*e.dz)/(e.L*e.L))
      if(hypot(e.x+e.dx*t-ex,e.z+e.dz*t-ez)>1.6)continue
      const score=(dir?dir[0]*e.nx+dir[1]*e.nz:0)*10+e.L*.01
      if(!best||score>best.score)best={i,t,L:e.L,score}
    }
    if(!best)continue
    const u=(area<0?.5-best.t:best.t-.5)*best.L,room=best.L/2-3.2
    add(best.i,clamp(u,-room,room),bridges.some(b=>hypot(b.at(-1)[0]-ex,b.at(-1)[1]-ez)<1)?bridgeFloors[name]:undefined)
  }
  if(mapped.length)return sites
  // Unmapped buildings get one door on the facade closest to a walkway.
  const faces=[]
  for(let i=0;i<pts.length;i++){
    const e=edge(i)
    if(e.L<8)continue
    faces.push([pathDistance(e.x+e.dx/2+e.nx*4,e.z+e.dz/2+e.nz*4)-e.L*.04,i])
  }
  faces.sort((a,b)=>a[0]-b[0])
  if(faces.length&&faces[0][0]<14)add(faces[0][1],0)
  return sites
}
// A glazed entry, its canopy, and the landing and steps down to the outside grade.
// Local frame: x runs along the facade, -z points outward, y is relative to the floor base.
function doorway(u,floor,n,ground,trim,bridgeFloor){
  const W=4.2,depth=bridgeFloor===undefined?3.2:2.2
  const samples=[]
  for(const s of [-1,0,1])for(const z of [-.7,-depth+.2])samples.push(ground(u+s*(W/2+.6),z))
  const G=max(...samples)
  const j=bridgeFloor??min(n-1,Math.ceil((G-.3)/floor))
  const level=j*floor,top=bridgeFloor===undefined?max(level,G+.04):level
  const base=bridgeFloor===undefined?min(...samples,level)-.8:level-.6
  box(u,base,-depth/2,W+1.8,top-base,depth,0xcfc5b3)
  box(u,top,-depth/2,W+1.5,.012,depth-.3,0xdcd3c3)
  box(u,top,-1.05,2.5,.016,1.2,0x3e3b36)
  // Surround, dark reveal, then glass doors, sidelights and transom.
  box(u,level-.06,-.3,W+1,3.66,.62,trim)
  box(u,level+.02,-.62,W,3.02,.04,0x253038)
  for(const [x,w] of [[-1.56,.98],[-.52,1.04],[.52,1.04],[1.56,.98]])box(u+x,level+.04,-.66,w-.08,2.4,.04,0x5d8794,'windows')
  box(u,level+2.54,-.66,W-.1,.42,.04,0x5d8794,'windows')
  for(const x of [-2.07,-1.04,0,1.04,2.07])box(u+x,level+.02,-.68,.075,2.98,.07,0x2a3034)
  box(u,level+2.44,-.68,W,.08,.07,0x2a3034)
  for(const s of [-1,1])box(u+s*.14,level+.82,-.72,.045,.72,.05,0xd9dcdc)
  // Flat canopy with downlights and a lit name panel above it.
  box(u,level+3.22,-1.6,W+2.1,.24,3.2,0xf3eee3)
  box(u,level+3.12,-3.17,W+2.1,.44,.09,0x4a545b)
  for(const s of [-1,1]){
    box(u+s*1.25,level+3.18,-2.05,.42,.04,.42,0xffe2a6,'lamp')
    box(u+s*(W/2+.72),level+2.05,-.66,.16,.42,.14,0xffe6b4,'lamp')
  }
  box(u,level+3.56,-.64,3,.56,.08,0x39424a)
  box(u,level+3.69,-.69,2.4,.28,.03,0xf3e8cf,'lamp')
  glow(u,level+2.9,-2,6,0xffc679)
  glow(u,top+.06,-2.1,6.4,0xffb663,1)
  if(bridgeFloor!==undefined)return
  // Flight down the slope until the treads meet the terrain.
  let y=top,z=-depth,k=0
  while(k<40){
    const g=max(ground(u-W/2,z-.32),ground(u,z-.32),ground(u+W/2,z-.32))
    if(y-.165<g+.04)break
    y-=.165
    const foot=min(g,y)-.7
    box(u,foot,z-.16,W+.5,y-foot,.33,k%2?0xd5cbbb:0xcbc0ae)
    box(u,y,z-.035,W+.44,.012,.05,0xa39784)
    for(const s of [-1,1])box(u+s*(W/2+.42),foot,z-.16,.32,y+.24-foot,.34,0xb3a998)
    z-=.32;k++
  }
  if(k>1)for(const s of [-1,1]){
    const x=u+s*(W/2+.2)
    tube([x,top+.92,-depth+.1],[x,y+.92,z+.2],.035,0x4f5a5c,6)
    for(const [q,h] of [[-depth+.1,top],[z+.2,y]])cyl(x,h,q,.03,.92,0x4f5a5c,6)
  }
}
function pane(x,y,z,w,h,c){
  box(x,y,z,w,h,.095,c,rand()<.46?'windows':'solid')
}
function roofTech(x,y,z,w){
  box(x,y,z,w,.24,2.4,0x77736b)
  for(let i=0;i<Math.floor(w/1.6);i++){
    const a=x-w*.5+1+i*1.6
    box(a,y+.24,z,1.38,1.1,1.82,0xc1c5bc)
    cyl(a,y+1.34,z,.5,.07,slate,12)
    cyl(a,y+1.41,z,.22,.03,0xbfc3ba,8)
    for(let j=0;j<3;j++)box(a,y+.5+j*.2,z-.922,.97,.07,.04,0x737a79)
  }
}
function sign(x,y,z,ang){
  const letters={D:['1110','1001','1001','1001','1110'],O:['0110','1001','1001','1001','0110'],
    N:['1001','1101','1111','1011','1001'],G:['0111','1000','1011','1001','0111'],
    U:['1001','1001','1001','1001','0110'],K:['1001','1010','1100','1010','1001']}
  local(x,y,z,ang,()=>{
    for(const a of [-6,-3,0,3,6])box(a,0,0,.1,2.7,.12,slate)
    for(let i=0;i<4;i++)box(0,.77+i*.53,0,14.6,.066,.12,slate)
    Array.from('DONGGUK').forEach((l,j)=>letters[l].forEach((row,i)=>Array.from(row).forEach((v,k)=>{
      if(v==='1')box(5.1-(j*5+k)*.34,2.22-i*.34,-.18,.35,.35,.23,cream,'lamp')
    })))
    for(let i=-2;i<=2;i++)tube([-5.05,1,-.2],[-5.05+i*.72,2.91-i*i*.29,-.2],.35,0xe67017,6,.03,'lantern')
  })
}
// Roof treatments of the lower wings: a planted deck, a field of solar panels, or glazed roof lights.
const within=(x,z,pts,m)=>[[0,0],[-m,0],[m,0],[0,-m],[0,m]].every(([a,b])=>inside(x+a,z+b,pts))
const extent=pts=>{const X=pts.map(p=>p[0]),Z=pts.map(p=>p[1]);return [min(...X),max(...X),min(...Z),max(...Z)]}
function roofGarden({pts,top}){
  slab(pts,top,.3,0x86755f,0x62794a)
  const [x0,x1,z0,z1]=extent(pts),long=x1-x0>z1-z0
  // A paved walk down the middle with benches, and planting either side in autumn colour.
  for(let t=0;t<1;t+=.02){
    const x=long?x0+(x1-x0)*t:(x0+x1)/2,z=long?(z0+z1)/2:z0+(z1-z0)*t
    if(within(x,z,pts,1.3))box(x,top+.3,z,long?(x1-x0)*.02+.02:1.6,.03,long?1.6:(z1-z0)*.02+.02,0xc9bfae)
  }
  for(let k=0;k<70;k++){
    const x=rand(x0,x1),z=rand(z0,z1),r=rand(.45,1.05)
    if(!within(x,z,pts,r+.5)||(long?abs(z-(z0+z1)/2):abs(x-(x0+x1)/2))<1.4)continue
    orb(x,top+.3,z,r,r*rand(.6,.9),r,pick([0x5b7a3c,0x6f8a42,0x4d6a35,0xa8742f,0x9b4a2b,0xc39a3a]),7)
  }
  for(let k=0;k<4;k++){
    const t=(k+.5)/4,x=long?x0+(x1-x0)*t:(x0+x1)/2+1.3,z=long?(z0+z1)/2+1.3:z0+(z1-z0)*t
    if(within(x,z,pts,1.6))box(x,top+.3,z,long?1.6:.5,.45,long?.5:1.6,0x8a6a4c)
  }
}
function solarRoof({pts,top}){
  const [x0,x1,z0,z1]=extent(pts)
  for(let z=z0+1.8;z<z1-1;z+=2.5)for(let x=x0+1.4;x<x1-.9;x+=1.06){
    if(!within(x,z,pts,1.2))continue
    const c=tone(0x26364d,rand(.9,1.12))
    quad(P(x-.5,top+1.1,z-.8),P(x+.5,top+1.1,z-.8),P(x+.5,top+.5,z+.75),P(x-.5,top+.5,z+.75),c)
    box(x,top+.05,z+.55,1.04,.5,.1,0x8d9396)
    box(x,top+.05,z-.65,1.04,1.06,.1,0x8d9396)
  }
}
function roofLights({pts,top}){
  const [x0,x1,z0,z1]=extent(pts),long=x1-x0>z1-z0,count=max(1,Math.floor((long?x1-x0:z1-z0)/22))
  for(let k=0;k<count;k++){
    const t=(k+.5)/count,x=long?x0+(x1-x0)*t:(x0+x1)/2,z=long?(z0+z1)/2:z0+(z1-z0)*t
    if(!within(x,z,pts,3.6))continue
    box(x,top,z,6.4,.55,5.2,cream)
    box(x,top+.55,z,5.8,1.5,4.6,0x7aa3ac,'windows')
    for(let i=-2;i<=2;i++)box(x+i*1.45,top+.55,z,.08,1.55,4.66,0xe8e2d4)
    box(x,top+2.05,z,6.1,.16,4.9,0xe8e2d4)
  }
}
function campusBlock(name,n,pts){
  group(name)
  const X=pts.map(p=>p[0]),Z=pts.map(p=>p[1]),cx=(max(...X)+min(...X))/2,cz=(max(...Z)+min(...Z))/2
  const low=min(...pts.map(p=>grade(...p))),high=max(...pts.map(p=>grade(...p)))
  const isMain=name==='본관',law=name==='법학관'||name==='만해관',lib=name==='중앙도서관'
  const glass=isMain||law||lib||name==='다향관'||name==='신공학관'
  if(law||lib||name==='과학관')n=4
  if(isMain)n=5
  if(name.startsWith('카페'))n=1
  const floor=isMain?4.16:name==='체육관'?5.7:glass?4.14:3.63
  const hillside=high-low>5
  const y0=(isMain?6.94:lib||law?15.25:name==='신공학관'?-10.6:hillside?.26*high+.74*low:high+.2)
  const blocks=parts(name,n,pts).map(b=>({...b,top:y0+b.n*floor}))
  const top=max(...blocks.map(b=>b.top))
  const blockAt=(x,z)=>blocks.find(b=>inside(x,z,b.pts))
  const topAt=(x,z)=>(blockAt(x,z)||{top}).top
  const wall=glass?0xebe6da:pick([0xe3daca,0xd6c2a9,0xe1d7c7,0xc1b4a2])
  const trim=glass?0xf6efdd:0xe5dacc,window=glass?0x497988:0x42505f
  const roofColor=isMain?0x94978a:name==='다향관'?0x8c796b:law?0x94877b:lib?0x89897a:name==='체육관'?0xe0e3df:0xa3a09a
  for(const b of blocks)slab(b.pts,low-5,b.top-low+5,wall,roofColor)
  let area=0
  pts.forEach(([x,z],i)=>{const [a,b]=pts[(i+1)%pts.length];area+=x*b-a*z})
  const sites=doorSites(name,pts,area),doors=[]
  levels.set(name,{y0,floor})
  for(const [i,list] of sites){
    const [x,z]=pts[i],[a,b]=pts[(i+1)%pts.length],ang=Math.atan2(b-z,a-x)+(area<0?PI:0)
    for(const [u,bridgeFloor] of list)doors.push({x:(x+a)/2+u*cos(ang),z:(z+b)/2+u*sin(ang),bridgeFloor})
  }
  for(const block of blocks){
    const q=block.pts,n=block.n
    for(let i=0;i<q.length;i++){
      const [x,z]=q[i],[a,b]=q[(i+1)%q.length],L=hypot(a-x,b-z)
      if(L<.35)continue
      const ang=Math.atan2(b-z,a-x)+(area<0?PI:0),mx=(x+a)/2,mz=(z+b)/2
      // A face shared with a wing behind it shows only the storeys that rise above that wing.
      const next=blocks.find(o=>o!==block&&inside(mx+sin(ang)*.6,mz-cos(ang)*.6,o.pts))
      const nb=next?next.n:0
      if(nb>=n)continue
      local(mx,y0,mz,ang,()=>{
        box(0,n*floor-.15,0,L+.15,.7,.49,trim)
        box(0,n*floor+.55,0,L+.18,.09,.58,slate)
        if(!nb)box(0,low-y0-1,0,L,.91+y0-low,.29,0x9e9482)
        if(L<2.2)return
        if(name==='원흥관'||name==='혜화관'||name==='과학관'){
          for(let k=0;k<L-.1;k+=4.4)box(k-L/2+.11,nb*floor,-.27,.3,(n-nb)*floor,.58,cream)
        }
        const faceGround=grade(mx,mz)
        if(!nb&&y0-faceGround>3.3){
          for(let j=1;j<=(y0-faceGround)/3.3;j++){
            for(let k=1.5;k<L-1;k+=3.5)box(k-L/2,-j*3.3+.56,-.17,2.25,1.77,.12,0x405260)
            box(0,-j*3.3,-.08,L,.18,.36,sill)
          }
        }
        if(isMain||lib||law){
          for(let j=nb+1;j<=n;j++){
            const lip=isMain?2.56:lib?1.05:.5
            box(0,j*floor-.52,-.23,L+.18,.53,lip,cream)
            box(0,j*floor-.62,-.23,L,.12,lip-.05,0x796f64)
            if(isMain)for(let m=0;m<3;m++)box(0,j*floor-.86-m*.18,-.94,L,.08,.16,0x959b96)
          }
          if(law||lib){
            for(let j=0;j<L-1;j+=5.1){
              const u=j-L*.5+.39
              box(u,nb*floor,-.35,.58,(n-nb)*floor,.8,trim)
            }
          }
          if(isMain&&n-nb>1){
            for(let j=0;j<L;j+=7)box(j-L*.5+.54,nb*floor+.2,-.38,.48,(n-nb-1)*floor,.88,cream)
          }
        }
        const count=max(1,Math.floor(L/(glass?2.05:3.4))),step=L/count
        for(let j=nb;j<n;j++){
          let y=j*floor
          box(0,y,-.04,L,.29,glass?.72:.29,trim)
          if(glass)box(0,y+.29,-.04,L,.23,.4,slate)
          for(let k=0;k<count;k++){
            const u=-L/2+(k+.5)*step,w=step*(law&&j!==3?.81:lib?.94:glass?.966:.69)
            if(name==='다향관'&&k>3&&k<count-3){
              for(let q=0;q<4;q++)box(u,y+q*floor/4,-.27,step,.065,.14,0xb2a997)
              if(j===0)box(u,y+.24,-.38,step,2.66,.11,0x29434b)
              continue
            }
            const h=law&&j!==3?floor-1.5:glass?floor-.73:2.04,v=y+(glass?.54:.84)
            pane(u,v,-.069,w,h,tone(isMain?(j===4?0x50a2a1:0x33444d):lib?0x2b627b:window,rand(.61,1.29)))
            if(glass){
              box(u,v+h*.68,-.14,step,.075,.1,0xa4baba)
              box(u,v,-.15,w,.48,.1,0x355866)
              if(k%4===0)box(u-w/2,y+.4,-.235,.24,floor-.4,.48,trim)
            }else{
              box(u,v,-.142,.09,h,.1,sill)
              box(u,v-.11,-.14,w+.28,.12,.33,trim)
            }
          }
        }
        if(nb)return
        // Doors mapped on the whole footprint open from whichever wing holds that stretch of wall.
        const ground=(lu,lz)=>{const [gx,gy,gz]=P(lu,0,lz);return grade(gx,gz)-gy}
        const room=max(0,L/2-3.2)
        for(const d of doors){
          if(d.used)continue
          const dx=d.x-mx,dz=d.z-mz,u=dx*cos(ang)+dz*sin(ang)
          if(abs(dx*sin(ang)-dz*cos(ang))>.3||abs(u)>L/2+.01)continue
          d.used=true
          doorway(clamp(u,-room,room),floor,n,ground,trim,d.bridgeFloor)
        }
      })
    }
  }
  for(const b of blocks){
    if(b.roof==='garden')roofGarden(b)
    if(b.roof==='solar')solarRoof(b)
    if(b.roof==='lantern')roofLights(b)
  }
  if(!isMain&&!lib&&!law&&name!=='다향관'&&name!=='체육관')for(let k=0;k<6;k++){
    const x=rand(min(...X),max(...X)),z=rand(min(...Z),max(...Z)),b=blockAt(x,z)
    if(!b||b.roof||![[-4,-3],[4,-3],[-4,3],[4,3]].every(([a,c])=>inside(x+a,z+c,b.pts)))continue
    if(!k||k===2){
      box(x,b.top,z,6.4,2.12,5,wall)
      box(x,b.top+2.12,z,6.7,.26,5.4,sill)
      box(x,b.top+.12,z-2.51,1,1.9,.12,slate)
    }else roofTech(x,b.top,z,5.1)
  }
  if(name==='법학관'){
    sign(64,topAt(66,-12)+.6,-12,-PI/2)
    // Glazed stair tower and recessed central entry on the Paljeongdo side.
    box(62.1,y0,-30,2.95,17.6,5,0x5e8892)
    box(62.1,top+1,-30,3.34,.35,5.45,cream)
    for(let i=0;i<12;i++)box(62.1,y0+i*1.48,-30,3,.089,5.08,0xc2ccc9)
    for(let j=0;j<8;j++)roofTech(94,top,-17+j*2.53,9)
    box(114,top,-12,13.2,1.05,17,sill)
    for(let i=0;i<4;i++)roofTech(114,top+1.05,-18+i*3.5,10)
    for(let i=0;i<3;i++)box(70+i*4,topAt(70,-11)+.02,-11,.14,.12,60,0x918779)
  }
  if(name==='만해관'){
    box(95,top,34,7.66,.45,65,0xbbbbae)
    for(let k=0;k<21;k++)roofTech(95,top+.45,4+k*3.04,6.5)
    for(let i=0;i<4;i++){
      box(92,y0+i*floor+.29,70.85,19.68,.32,1.5,cream)
      box(92,y0+i*floor+.48,71.32,19.4,1.13,.22,0x3f768e)
    }
  }
  if(name==='다향관'){
    box(1,top,-63,9,.34,8,0xc8cac1)
    roofTech(1,top+.34,-62,6.6)
    for(let j=0;j<11;j++)box(22,top+.05,-66+j*.95,31,.05,.051,0x716556)
  }
  if(name==='체육관')local(-33,top,-177,-.09,()=>{
    for(let i=-16;i<=16;i++){
      const h=1.9*(1-(i/17)**2)
      box(i,0,0,1,h,43.7,0xe0dfd6)
      box(i,h,0,.11,.06,43.7,0x959a9e)
    }
  })
  if(isMain){
    box(-53,top,-21,20,.74,38.6,0x6f8285)
    for(let i=0;i<25;i++)box(-53,top+.74,-39.5+i*1.51,19.6,.12,1.43,i%2?0x476d91:0x446e90)
    box(-39,top,-20,7,.52,40,0xbcbeb9)
    for(let i=0;i<3;i++)roofTech(-66,top,-30+i*8,4.94)
    for(let i=0;i<5;i++)box(-30+i*.44,14.95,-20,1.4,.66-i*.093,23,trim)
    for(let i=0;i<3;i++){
      cyl(-29,15,-12-i*4,.082,14,0xc5c4bf,8)
      box(-29,27,-13.5-i*4,.08,1.9,3,i===1?0xe96829:cream)
    }
  }
  if(lib){
    box(-53,top,62,8.6,.3,60,0xb4b7a9)
    box(-73,top,58,17,.28,34,0x7b867d)
    for(let i=0;i<5;i++)roofTech(-69,top,33+i*2.7,8.1)
    for(let i=0;i<6;i++)box(-47+i*.63,14.7,61,1.3,1.04-i*.091,28,trim)
    for(const z of [55,69])box(-43,15,z,6,14.8,1.42,cream)
    box(-43,29.8,62,6.44,1.35,15.54,cream)
    for(let i=0;i<10;i++)box(-43,31.15,55+i*1.55,6.44,.41,.35,sill)
  }
}
function myeongjin(){
  group('명진관')
  local(13,15.23,48,0,()=>{
    const ash=0xb9aea0,dark=0x424959,rim=0xe1d0b7
    function masonry(w,d,h,kind){
      box(0,-.5,0,w,h+.5,d,ash)
      box(0,0,0,w+.28,.66,d+.3,0x91816f)
      box(0,h-.27,0,w+.43,.36,d+.43,rim)
      box(0,h+.09,0,w+.26,.11,d+.26,slate)
      for(let s of [-1,1]){
        local(0,0,-s*d/2,s===1?0:PI,()=>face(w,h,kind))
        local(s*w/2,0,0,s*PI/2,()=>face(d,h,'side'))
      }
    }
    function face(w,h,kind){
      const n=kind==='wing'?6:kind==='end'?3:Math.max(1,Math.floor(w/4.2))
      const step=(w-1.6)/n
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*step
        for(let j=0;j<3;j++){
          const y=.98+j*4.07,k=kind==='end'?1:3,ww=(step-.84)/k
          box(x,y-.13,-.075,step-.52,2.66,.2,0x877766)
          for(let m=0;m<k;m++){
            const u=x+(m-(k-1)/2)*ww
            pane(u,y,-.19,ww-.11,2.45,tone(dark,rand(.71,1.25)))
            box(u,y+1.6,-.25,ww,.092,.08,0x272e37)
            if(m<k-1)box(u+ww/2,y-.1,-.22,.16,2.66,.28,rim)
          }
          box(x,y-.23,-.22,step-.31,.16,.44,rim)
          box(x,y+2.47,-.19,step-.39,.14,.25,rim)
        }
        if(i>0)box(x-step/2,.6,-.07,.35,h-.8,.42,stone)
      }
      for(let j=0;j<3;j++)box(0,3.95+j*4.06,-.055,w,.12,.18,rim)
      for(let j=0;j<Math.floor(h/.32);j++){
        const y=j*.32
        if(y%4.07<.72 || y%4.07>3.72) box(0,y,-.025,w,.027,.08,0x907e6f)
      }
    }
    for(const s of [-1,1]){
      local(s*17.7,0,8.72,0,()=>{
        masonry(26.4,11.45,13,'wing')
        box(0,13.2,0,26.45,.12,11.45,0x668478)
        for(let j=0;j<13;j++)box(-12+j*2,13.32,0,.08,.06,11.4,0x536f68)
        box(0,13.34,.96,25.84,.17,.29,0x89968a)
      })
      local(s*36.45,0,10.25,0,()=>{
        masonry(11.1,23.3,13.6,'end')
        for(const z of [-11.65,11.65]){
          tri(P(-5.8,13.6,z),P(0,17,z),P(5.8,13.6,z),ash)
          for(let k=-2;k<=2;k++)box(k*.75,14.05,z,.41,1.3-abs(k)*.28,.21,slate)
        }
        for(const k of [-1,1]){
          const a=Math.atan2(3.4,5.8)
          const beam=(z,d,h,c,y=15.3)=>{
            const x=k*3
            const p=(l,t,b)=>P(x+cos(a)*l+k*sin(a)*t,y-k*sin(a)*l+cos(a)*t,z+b)
            const v=(l,t,b)=>p(l*3.56,t*h,b*d/2)
            const A=v(-1,0,-1),B=v(1,0,-1),C=v(1,0,1),D=v(-1,0,1)
            const E=v(-1,1,-1),F=v(1,1,-1),G=v(1,1,1),H=v(-1,1,1)
            for(const f of [[E,H,G,F],[A,E,F,B],[D,C,G,H],[A,D,H,E],[B,F,G,C]])tri(...f.slice(0,3),c),tri(f[2],f[3],f[0],c)
          }
          beam(0,24.15,.34,0x47585b)
          for(const j of [-1,1])beam(j*12.11,.35,.56,rim)
          for(let j=0;j<26;j++)beam(-11.5+j*.92,.065,.4,0x62707a)
        }
      })
    }
    box(0,0,7.5,9.4,22,17,0xb7aa9a)
    for(const s of [-1,1]){
      for(const x of [2.85,4.26]){
        box(s*x,0,-1.27,1.06,21.9,.84,ash)
        box(s*x,0,-1.51,1.38,3.3,1.22,stone)
        box(s*x,3.3,-1.51,1.47,.35,1.24,rim)
      }
      box(s*.97,5.25,-1.05,1.74,14.2,.2,slate,'windows')
      for(let j=0;j<15;j++)box(s*.97,5.24+j,-1.18,1.72,.085,.12,0x202c32)
      for(let j=0;j<4;j++){
        const z=2.7+j*3.6
        box(s*4.74,14,z,.16,4,1.39,slate)
        for(let i=0;i<4;i++)box(s*4.85,14+i,z,.16,.095,1.39,0x242728)
        box(s*4.86,13.74,z,.29,.27,1.72,rim)
      }
      for(let j=0;j<57;j++){
        const t=j*.37+.1
        box(s*4.735,t,7.5,.13,.014,16.45,0x9d8873)
        box(s*3.42,t,-1.7,2.61,.017,.035,0x8e7663)
      }
      for(let j=0;j<10;j++)box(s*4.42,22,.1+j*1.7,.62,.68,1,ash)
    }
    for(const x of [-2,0,2])box(x,5,-1.16,.23,14.73,.43,rim)
    box(0,0,-1.19,4.1,3.35,.21,0x322d2b)
    for(let i=0;i<16;i++){
      const a=i*PI/16,b=(i+1)*PI/16,p=(r,t)=>[r*cos(t),3.33+r*sin(t)*.83,-1.36]
      tri(P(0,3.3,-1.33),P(...p(2,a)),P(...p(2,b)),0x322d2b)
      tube(p(2.15,a),p(2.15,b),.21,rim,6)
    }
    for(const s of [-1,1])pane(s*.71,.18,-1.41,1.32,3.2,0x543d2d)
    box(0,21.18,7.5,9.77,.36,17.72,rim)
    box(0,22,7.5,9.42,.1,17,0x736f6a)
    for(const z of [-.56,15.55])for(let j=-3;j<=3;j++)box(j*1.39,22,z,.93,.81,1,ash)
    for(const x of [-2.4,2.4])box(x,22.08,7.5,.12,.14,14,0x4b5156)
    for(let j=0;j<7;j++)box(0,22.08,1.1+j*2.15,5,.12,.13,0x555e67)
    for(let i=0;i<8;i++)box(0,-.16,-5.82+i*.52,11,.27+i*.145,1.04,cream)
    for(const s of [-1,1]){
      box(s*6.2,0,-3.6,1.45,1.42,5.04,stone)
      cyl(s*6.2,1.42,-5.4,.41,1,0x605949,8,.27)
      cyl(s*6.2,2.42,-5.4,.38,.68,0xffe6a2,8,.45,'lamp')
    }
    glow(0,3,-3,9,0xffb449)
  })
}
// The Jeonggak footbridge: a gently sloping deck from the Manhae Hall walk to Hyehwa Hall.
function footbridge(){
  group('정각교')
  for(const pts of bridges){
    const [x,z]=pts[0],[a,b]=pts.at(-1),L=hypot(a-x,b-z)
    const end=levels.get('혜화관'),y0=grade(x,z)+.26
    const y1=end?end.y0+bridgeFloors['혜화관']*end.floor:grade(a,b)+.26
    const len=L-2.1,n=Math.ceil(len/1.6),h=t=>y0+(y1-y0)*t/len
    exclude([[x,z],[a,b]],2.4)
    local(x,0,z,Math.atan2(b-z,a-x),()=>{
      for(let i=0;i<n;i++){
        const t0=i*len/n,t1=(i+1)*len/n,A=h(t0),B=h(t1)
        const strip=(y,s0,s1,c)=>quad(P(t0,A+y,s0),P(t1,B+y,s0),P(t1,B+y,s1),P(t0,A+y,s1),c)
        strip(0,-1.45,1.45,0xcdc4b4)
        strip(-.62,-1.45,1.45,0x8f887c)
        for(let k=-2;k<=2;k++)strip(.004,k*.5-.02,k*.5+.02,0xb3a998)
        for(const s of [-1,1]){
          quad(P(t0,A-.62,s*1.45),P(t1,B-.62,s*1.45),P(t1,B+.14,s*1.45),P(t0,A+.14,s*1.45),0xe9e4d9)
          quad(P(t0,A+.14,s*1.36),P(t1,B+.14,s*1.36),P(t1,B+1.08,s*1.36),P(t0,A+1.08,s*1.36),0x86a8ac)
        }
      }
      for(const s of [-1,1]){
        tube([0,y0+1.12,s*1.36],[len,y1+1.12,s*1.36],.05,0xc3c7c4,6)
        for(let i=0;i<=n;i++){const t=i*len/n;cyl(t,h(t)+.12,s*1.36,.032,1,0x5f686a,5)}
        for(let i=1;i<n;i+=2)box(i*len/n,h(i*len/n)+.15,s*1.3,.12,.08,.12,0xffe3ad,'lamp')
      }
      for(const t of [len*.36,len*.72]){
        const [gx,,gz]=P(t,0,0),g=grade(gx,gz)
        if(h(t)-.62>g+.2)box(t,g-.6,0,.7,h(t)-g,1.6,0xb8b1a4)
      }
      glow(len/2,h(len/2)+.3,0,7,0xffcf8a,1)
    })
  }
}
export function architecture(){
  for(const [name,n,pts] of buildings){
    if(['명진관','동국대종각','정각원'].includes(name))continue
    campusBlock(name,n,pts)
  }
  myeongjin()
  footbridge()
}
