import {group,local,box,quad,P,cyl,tube,tone,rand,sin,cos,PI,glow} from './mesh.js'
const red=0xb53821,teal=0x19695c,sky=0x51a798,gold=0xe9ad49,ink=0x29323e,ivory=0xf0dfc1
// Each half of a hipped Korean roof sweeps from the ridge to the upturned eave.
function tiledRoof(w,d,y,h,hip){
  const p=(s,t,k,side,dy=0)=>{
    const a=side?d:w,b=side?w:d,c=side?0:hip
    const u=s*(c+(a-c)*t),v=k*(side?hip+(b-hip)*t:b*t)
    const height=y+h*((1-t)**1.85+.245*Math.pow(s,4)*(.34+.66*t))+dy
    return side?[v,height,u]:[u,height,v]
  }
  for(const side of [false,true])for(const k of [-1,1]){
    const n=Math.ceil((side?d:w)*5.8)
    const at=(s,t,dy)=>p(s,t,k,side,dy)
    for(let i=0;i<n;i++){
      const s=i/n*2-1,l=(i+1)/n*2-1
      const c=tone(ink,rand(.8,1.55))
      for(let j=0;j<8;j++){
        const t=j/8,u=t+.125
        const a=at(s,t),b=at(s,u)
        quad(P(...a),P(...b),P(...at(l,u)),P(...at(l,t)),c)
        tube(a,b,.077,0x465060,5)
        if(i===0)tube(at(s,t,.13),at(s,u,.13),.22,0x4b5662,8)
      }
      tube(at(s,1),at(l,1),.12,0x606773,7)
      tube(at(s,1,-.2),at(l,1,-.2),.11,ivory,5)
      tube(at(s,1,-.36),at(l,1,-.36),.105,teal,5)
      tube(at(s,1,-.32),at(s,.73,-.64),.093,i%3===0?sky:teal,6)
    }
  }
  for(let i=0;i<32;i++){
    const ridge=t=>[t*hip,y+h*(1.06+.12*t**4),0]
    tube(ridge(i/16-1),ridge((i+1)/16-1),.29,0x51606c,9)
  }
}
export function temple(){
  group('정각원')
  local(122,14,48,-.17,()=>{
    box(0,-4,0,30,6,22,0xa99881)
    box(0,2,0,29,.25,21,ivory)
    box(0,2.25,0,24,.56,16,0xcbb99f)
    box(0,2.81,0,21,5.8,12,teal)
    for(let k=0;k<14;k++)box(0,0,15-k*.39,7.6,1.02+k*.135,.46,ivory)
    for(const s of [-1,1]){
      for(const x of [-10.6,-6.36,-2.12,2.12,6.36,10.6]){
        cyl(x,2.8,s*6.13,.42,5.72,red,12,.3)
        cyl(x,2.8,s*6.13,.51,.44,ivory,12)
        for(let j=0;j<5;j++){
          box(x,7.65+j*.29,s*6.36,1+j*.36,.26,1+j*.39,[teal,red,sky,gold,teal][j])
        }
      }
      for(let i=-2;i<=2;i++){
        const x=i*4.24
        for(let j=-1;j<=1;j++){
          const u=x+j*1.15
          box(u,3.37,s*6.06,1.03,3.68,.09,0x6d9890,'windows')
          for(let a=-2;a<=2;a++)box(u+.19*a,3.4,s*6.16,.05,3.55,.08,teal)
          for(let a=0;a<12;a++)box(u,3.4+a*.31,s*6.16,1.07,.05,.08,teal)
        }
      }
      for(const z of [-3,0,3])cyl(s*10.55,2.8,z,.37,5.6,red,12)
      for(let j=0;j<5;j++)box(0,7+j*.23,6.18*s,22,.22,.46,[red,teal,gold,sky,red][j])
      for(let j=0;j<4;j++)box(0,8.2+j*.17,0,22+j*.68,.17,13+j*.67,j%2?teal:red)
      box(s*4.25,0,12.76,.73,2.86,5.38,0xc6b497)
    }
    box(0,7.4,6.95,4.4,1.27,.16,gold);box(0,7.46,7.04,4.26,1.15,.08,0x302822)
    for(const x of [-1.22,0,1.22]){
      for(let j=0;j<3;j++)box(x,7.75+j*.23,7.1,.61,.07,.05,gold)
      box(x,7.65,7.1,.07,.78,.05,gold)
    }
    tiledRoof(14.8,9.6,8.78,4.84,8.7)
    for(const x of [-10,-6,6,10]){
      cyl(x,6.6,7.12,.33,.72,0xed4b28,10,.4,'lantern')
      glow(x,7,7.45,4,0xff6c22)
    }
  })
  group('동국대종각')
  local(87,15.1,81,0,()=>{
    box(0,0,0,8,1,8,ivory)
    for(const k of [-1,1])for(const j of [-1,1]){
      cyl(3*k,1,3*j,.25,5.45,red,10)
      box(0,5.92,j*3,7,.38,.32,teal)
      box(3*k,5.92,0,.32,.38,7,red)
    }
    cyl(0,1.9,0,1.22,3.49,0x564832,24,.81);cyl(0,1.85,0,1.32,.25,0x665a3c,24)
    cyl(0,5,0,.25,1,0x534d33)
    tiledRoof(4.8,4.5,6.56,2.22,1.76)
  })
}
