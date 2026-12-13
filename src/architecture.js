import {buildings} from './footprints.js'
import {grade,inside} from './land.js'
import {group,local,box,tri,P,slab,cyl,tube,tone,pick,rand,sin,cos,abs,min,max,hypot,PI,glow} from './mesh.js'
const cream=0xf0e7d4,slate=0x46505a,sill=0xd3cbbc,stone=0xb7a18d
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
  const top=y0+n*floor
  const wall=glass?0xebe6da:pick([0xe3daca,0xd6c2a9,0xe1d7c7,0xc1b4a2])
  const trim=glass?0xf6efdd:0xe5dacc,window=glass?0x497988:0x42505f
  const roofColor=isMain?0x94978a:name==='다향관'?0x8c796b:law?0x94877b:lib?0x89897a:name==='체육관'?0xe0e3df:0xa3a09a
  slab(pts,low-5,top-low+5,wall,roofColor)
  let area=0
  pts.forEach(([x,z],i)=>{const [a,b]=pts[(i+1)%pts.length];area+=x*b-a*z})
  for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],[a,b]=pts[(i+1)%pts.length],L=hypot(a-x,b-z)
    if(L<.35)continue
    local((x+a)/2,y0,(z+b)/2,Math.atan2(b-z,a-x)+(area<0?PI:0),()=>{
      box(0,n*floor-.15,0,L+.15,.7,.49,trim)
      box(0,n*floor+.55,0,L+.18,.09,.58,slate)
      box(0,low-y0-1,0,L,.91+y0-low,.29,0x9e9482)
      if(L<2.2)return
      if(name==='원흥관'||name==='혜화관'||name==='과학관'){
        for(let k=0;k<L-.1;k+=4.4)box(k-L/2+.11,0,-.27,.3,n*floor,.58,cream)
      }
      const faceGround=grade((x+a)*.5,(z+b)*.5)
      if(y0-faceGround>3.3){
        for(let j=1;j<=(y0-faceGround)/3.3;j++){
          for(let k=1.5;k<L-1;k+=3.5)box(k-L/2,-j*3.3+.56,-.17,2.25,1.77,.12,0x405260)
          box(0,-j*3.3,-.08,L,.18,.36,sill)
        }
      }
      if(isMain||lib||law){
        for(let j=1;j<=n;j++){
          const lip=isMain?2.56:lib?1.05:.5
          box(0,j*floor-.52,-.23,L+.18,.53,lip,cream)
          box(0,j*floor-.62,-.23,L,.12,lip-.05,0x796f64)
          if(isMain)for(let m=0;m<3;m++)box(0,j*floor-.86-m*.18,-.94,L,.08,.16,0x959b96)
        }
        if(law||lib){
          for(let j=0;j<L-1;j+=5.1){
            const u=j-L*.5+.39
            box(u,0,-.35,.58,4*floor,.8,trim)
          }
        }
        if(isMain){
          for(let j=0;j<L;j+=7)box(j-L*.5+.54,.2,-.38,.48,4*floor,.88,cream)
        }
      }
      const count=max(1,Math.floor(L/(glass?2.05:3.4))),step=L/count
      for(let j=0;j<n;j++){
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
      if(L>23&&faceGround-y0<floor*n-2.8&&y0-faceGround<1.4){
        const [gx,,gz]=P(0,0,-2.35)
        local(0,grade(gx,gz)+.22-y0,0,0,()=>{
        const u=0
        box(u,.06,-.33,6,3.33,.62,0x34434b)
        for(let j=-1;j<=1;j++)pane(u+j*1.56,.17,-.66,1.42,2.76,0x62808b)
        box(u,3.39,-1.42,8,.3,3.12,trim)
        for(const s of [-1,1])box(u+s*3.62,0,-2.57,.2,3.4,.2,slate)
        box(u,3.26,-2.4,6,.12,.24,0xffdd94,'lamp')
        glow(u,2.7,-2.7,6,0xffbf67)
        })
      }
    })
  }
  if(!isMain&&!lib&&!law&&name!=='다향관'&&name!=='체육관')for(let k=0;k<6;k++){
    const x=rand(min(...X),max(...X)),z=rand(min(...Z),max(...Z))
    if(![[-4,-3],[4,-3],[-4,3],[4,3]].every(([a,b])=>inside(x+a,z+b,pts)))continue
    if(!k||k===2){
      box(x,top,z,6.4,2.12,5,wall)
      box(x,top+2.12,z,6.7,.26,5.4,sill)
      box(x,top+.12,z-2.51,1,1.9,.12,slate)
    }else roofTech(x,top,z,5.1)
  }
  if(name==='법학관'){
    sign(64,top+.6,-12,-PI/2)
    // Glazed stair tower and recessed central entry on the Paljeongdo side.
    box(62.1,y0,-30,2.95,17.6,5,0x5e8892)
    box(62.1,top+1,-30,3.34,.35,5.45,cream)
    for(let i=0;i<12;i++)box(62.1,y0+i*1.48,-30,3,.089,5.08,0xc2ccc9)
    for(let j=0;j<8;j++)roofTech(94,top,-17+j*2.53,9)
    box(114,top,-12,13.2,1.05,17,sill)
    for(let i=0;i<4;i++)roofTech(114,top+1.05,-18+i*3.5,10)
    for(let i=0;i<3;i++)box(70+i*4,top+.02,-11,.14,.12,60,0x918779)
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
    box(-53,top,-20,20,.74,40,0x6f8285)
    for(let i=0;i<26;i++)box(-53,top+.74,-39+i*1.51,19.6,.12,1.43,i%2?0x476d91:0x446e90)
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
export function architecture(){
  for(const [name,n,pts] of buildings){
    if(['명진관','동국대종각','정각원'].includes(name))continue
    campusBlock(name,n,pts)
  }
  myeongjin()
}
