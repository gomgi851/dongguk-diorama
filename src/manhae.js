import {group,local,box,quad,P,tri,slab,cyl,tube,ring,tone,rand,pick,cos,sin,abs,PI,glow} from './mesh.js'

export const courtPose=[-96,-123,.61]
const wall=0xeee9dc,rim=0xc9beb0,steel=0x555f60
function stage(){
  box(0,-.6,16,21,1.56,8.3,0x544b42)
  box(0,.96,16,21.2,.14,8.4,0x958675)
  box(0,1.1,19.6,21,5.45,.56,wall)
  for(let i=-9;i<=9;i++)box(i,1.1,19.26,.98,5.29,.13,0xbbbeb3)
  for(const s of [-1,1]){
    box(10*s,1.08,16.1,.74,5.49,7.2,wall)
    box(11.68*s,.05,17.4,3.24,4.65,5.25,wall)
    box(11.68*s,4.7,17.4,3.43,.25,5.48,0x889798)
    box(11.68*s,.18,14.75,1.5,2.52,.12,0x696d6c)
    box(9.55*s,1.1,12.5,.56,5.35,.56,wall)
    for(let j=0;j<6;j++)box(s*8.25,0,9.95+j*.35,2,.18*(j+1),.36,rim)
    box(8.5*s,1.1,18,1.1,2.8,1,0x2d3434)
  }
  box(0,6.36,15.52,22.27,.68,9.3,0xddded3)
  box(0,7.04,15.55,22.4,.17,9.44,0x81989a)
  for(let j=0;j<11;j++)box(0,7.21,11.1+.86*j,22.3,.05,.07,0xa7b6b3)
  for(let j=-4;j<=4;j++){
    cyl(j*2,6.18,11.5,.21,.17,0xffd598,8,.16,'lamp')
    glow(j*2,6.1,11.5,2,0xffab55)
  }
  for(let i=-3;i<=3;i++)box(i*2,1.11,15.3,.027,.01,6.4,0x74644d)
}
function hoop(x,z,s){
  local(x,0,z,s<0?0:PI,()=>{
    box(0,0,0,1.87,.41,1.7,0x2b5486)
    cyl(0,.41,0,.38,1.59,0x326093,8,.22)
    for(const k of [-1,1]){
      tube([-.57,.42,k*.51],[1.44,3.23,k*.27],.065,wall,7)
      tube([.63,.39,k*.51],[.05,3.79,k*.3],.065,wall,7)
      tube([.05,3.79,k*.3],[1.44,3.8,k*.27],.065,wall,7)
    }
    box(1.44,2.96,0,.11,1.08,1.88,0xecede4)
    box(1.51,3.1,0,.05,.47,.68,0xe55935)
    box(1.55,3.16,0,.05,.36,.56,wall)
    ring(1.83,3.12,0,.23,.038,0xec4817,20)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      tube([1.83+.24*cos(a),3.12,.24*sin(a)],[1.83+.15*cos(a+.25),2.73,.15*sin(a+.25)],.009,wall,4)
    }
  })
}
export function manhae(exclude){
  const [cx,cz,a]=courtPose
  local(cx,2.08,cz,a,()=>{
    const shape=[]
    // The rear stands follow a shallow arc opposite the permanent stage.
    const xy=(t,r)=>[r*sin(t),40-r*cos(t)]
    for(let j=-35;j<=35;j++)shape.push(xy(j*.0205,55))
    shape.push([37,10],[34,14],[17,16],[10,15],[-16,15],[-34,12],[-37,6])
    const points=[[-42,-25],[42,-25],[42,23],[-42,23]].map(([x,z])=>{
      const [u,,v]=P(x,0,z);return [u,v]
    })
    exclude(points,2,true)
    slab(shape,-1,1,0xb68c69,0xd6a677,'ground')
    for(let j=0;j<2900;j++){
      const x=rand(-33,33),z=rand(-14,12),s=rand(.04,.32)
      if(x*x+(z-40)**2>54*54)continue
      tri(P(x,.012,z),P(x+s*1.5,.012,z+s),P(x-s,.012,z+s*.6),pick([0xc99463,0xe5bd91,0xbf9367]),'ground')
    }
    // Slightly worn boundary lines with no turf under them.
    for(const s of [-1,1]){
      box(14*s,.015,-.6,.067,.013,14.9,0xe9caa1)
      box(0,.015,-.6+7.45*s,28,.013,.07,0xe9caa1)
      hoop(15.7*s,-.6,s)
      hoop(32*s,3.1,s)
    }
    stage()
    group('만해광장 돌계단')
    for(let j=0;j<10;j++){
      const r=54.8+.845*j,top=.39*(j+1)
      for(let k=-35;k<35;k++){
        const t=k*.0205,u=(k+1)*.0205
        const pt=(a,q,y)=>{const [x,z]=xy(a,q);return P(x,y,z)}
        const stone=tone(0xa99e8a,rand(.83,1.16))
        const access=(abs(k+.5)<1.01||abs(abs(k+.5)-23)<1.01)
        for(let l=0;l<(access?2:1);l++){
          const y=top-(access&&l===0?.195:0),q=r+(access?l*.4225:0),b=q+(access?.423:.846)
          quad(pt(t,q,y),pt(u,q,y),pt(u,b,y),pt(t,b,y),stone)
          quad(pt(t,q,y),pt(u,q,y),pt(u,q,-.38),pt(t,q,-.38),tone(stone,.73))
          if(j===9)quad(pt(t,b,y),pt(u,b,y),pt(u,b,-.6),pt(t,b,-.6),stone)
          if(abs(k+.5)===34.5){
            const f=k<0?t:u
            quad(pt(f,b,y),pt(f,q,y),pt(f,q,-.55),pt(f,b,-.55),stone)
          }
        }
      }
    }
    for(const s of [-1,1]){
      for(let i=0;i<=11;i++){
        const x=s*(13+2.14*i),z=15.4-(i/11)**3*4
        cyl(x,-.26,z,.066,4.07,steel,6)
        if(i<11)for(let j=0;j<8;j++)tube([x,.4+j*.46,z],[x+s*2.14,.4+j*.46,15.4-((i+1)/11)**3*4],.015,steel,4)
      }
      const x=26*s
      cyl(x,0,12,.16,11.2,steel,9,.1)
      for(let j=-2;j<=2;j++)for(let k=0;k<2;k++){
        box(x+.54*j,10.7+k*.52,12,.5,.49,.36,steel)
        box(x+.54*j,10.74+k*.52,11.8,.44,.4,.08,0xffedc0,'lamp')
      }
      glow(x,11,11.65,6,0xffd475)
    }
  })
}
