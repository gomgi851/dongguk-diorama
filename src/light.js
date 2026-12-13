import * as T from 'three'
import {glows,lights,PI,tau,sin,cos,max,min,clamp,smooth} from './mesh.js'
import {shadows} from './land.js'
function paint(size){
  const c=document.createElement('canvas')
  c.width=c.height=size
  return c.getContext('2d')
}
function shade(model){
  const ctx=paint(2048)
  ctx.fillStyle='#fff';ctx.fillRect(0,0,2048,2048)
  ctx.setTransform(3.2,0,0,3.2,864,1024)
  for(const [x,z,r,strength] of shadows){
    if(Array.isArray(x)){
      ctx.beginPath()
      x.forEach(([u,v])=>ctx.lineTo(u,v));ctx.closePath()
      ctx.fillStyle='#635d5e';ctx.shadowColor='#352532';ctx.shadowBlur=14;ctx.fill();ctx.shadowBlur=0
    }else{
      const g=ctx.createRadialGradient(x,z,0,x,z,r)
      g.addColorStop(0,'rgba(24,14,30,'+strength+')');g.addColorStop(1,'rgba(34,19,36,0)')
      ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r)
    }
  }
  const tex=new T.CanvasTexture(ctx.canvas);tex.flipY=false
  for(const m of model.children){
    if(!m.name.endsWith('ground'))continue
    const attr=m.geometry.attributes.position,uv=[]
    for(let i=0;i<attr.count;i++)uv.push((attr.getX(i)+270)/640,(attr.getZ(i)+320)/640)
    m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    m.material.map=tex
  }
}
export function lighting(scene,model,renderer){
  shade(model)
  const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),bounce=new T.DirectionalLight(0xffe2c4,.38)
  bounce.position.set(-.2,.35,-1)
  scene.add(sun,sun.target,sky,bounce)
  const shrineLight=new T.PointLight(0xffdb97,0,12)
  const pondLight=new T.PointLight(0xffebc6,0,14)
  shrineLight.position.set(12.5,20.7,5.4)
  pondLight.position.set(15,21.2,-22.5)
  scene.add(shrineLight,pondLight)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,4096))
  sun.shadow.normalBias=.085;sun.shadow.bias=-.00009;sun.shadow.radius=2
  const ctx=paint(128),g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [at,a] of [[0,1],[.16,.66],[.36,.3],[.72,.064],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const halo=new T.CanvasTexture(ctx.canvas)
  const shadow=paint(512)
  shadow.shadowColor='#25140d';shadow.shadowBlur=14
  shadow.fillRect(43,43,426,426)
  const floor=new T.Mesh(new T.PlaneGeometry(745,649),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow.canvas),transparent:true,color:0x261711,opacity:.53,depthWrite:false}))
  floor.rotation.x=-PI/2;floor.position.set(50,-48,-2);scene.add(floor)
  const sprites=new T.Group();scene.add(sprites)
  const materials=new Map()
  for(const [xyz,size,c,flat,section] of glows){
    if(!materials.has(c)){
      const mat=flat?new T.MeshBasicMaterial():new T.SpriteMaterial()
      Object.assign(mat,{map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
      mat.color.setHex(c);materials.set(c,mat)
    }
    const mat=materials.get(c)
    const sprite=flat?new T.Mesh(new T.PlaneGeometry(1,1),mat):new T.Sprite(mat)
    sprite.scale.setScalar(size);sprite.position.set(...xyz)
    if(flat)sprite.rotation.x=-PI/2
    sprite.name=section; sprites.add(sprite)
  }
  const C=n=>new T.Color(n)
  let last='',shadowKey=''
  function update(minutes,target,width){
    const t=minutes/60
    const day=smooth(5.6,7.4,t)*(1-smooth(16.9,19.1,t)),noon=smooth(6,10,t)*(1-smooth(15,18,t))
    const on=max(1-smooth(5.6,6,t),smooth(18,18.42,t))
    const key=minutes+''
    if(key!==last){
      shrineLight.intensity=44*on
      pondLight.intensity=88*on
      sky.color.copy(C(0x859dee)).lerp(C(0xffdbce).lerp(C(0xd7e4ff),noon),day)
      sky.groundColor.copy(C(0x776396)).lerp(C(0xdfb79d),day)
      sky.intensity=.68+day*1.09
      sun.color.copy(C(0x9aaaff)).lerp(C(0xff9a4c).lerp(C(0xffefd5),noon),day)
      sun.intensity=.58+day*(2.61+.57*noon)
      bounce.intensity=.08+.65*day
      const bg=C(0x171f3a).lerp(C(0xf3baa0).lerp(C(0xf2ecde),noon),day)
      document.body.style.background='radial-gradient(ellipse at 50% 60%,#'+bg.getHexString()+',#'+bg.multiplyScalar(.78).getHexString()+')'
      for(const [m,k] of lights){
        m.emissive.setHex(k==='lantern'?0xff7519:k==='lamp'?0xffcb74:0xffbd68)
        m.emissiveIntensity=on*(k==='lantern'?1.72:k==='lamp'?2.3:.65)
      }
      for(const mat of materials.values())mat.opacity=on*(mat.isSpriteMaterial?.82:.58)
      sprites.visible=on>0
      last=key
    }
    const span=width>420?900:width>245?490:width>129?340:190
    const x=Math.round(target.x/(span*.12))*span*.12,z=Math.round(target.z/(span*.12))*span*.12
    const bin=Math.floor(minutes/4)
    const token=[span,x,z,bin].join()
    if(token!==shadowKey){
      const angle=(clamp(bin*4/60,6,18)-6)/12*PI-.322
      const height=.22+1.27*max(0,sin((t-6)/12*PI))
      sun.target.position.set(x,12,z)
      sun.position.set(x+cos(angle)*600,12+height*600,z+sin(angle)*600)
      const cam=sun.shadow.camera
      Object.assign(cam,{left:-span/2,right:span/2,top:span/2,bottom:-span/2,near:10,far:1650})
      cam.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate=true;shadowKey=token
    }
  }
  return update
}
