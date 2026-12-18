import * as T from 'three'
import {grade} from './land.js'

// GPS → model metres, fitted to the OSM campus outline and both gates
// (72 points, median error 0.34 m, worst 0.61 m). The model's axes follow
// Paljeongdo, about 18.4° west of true north, and z runs south.
const A=.95064,B=.31632
export function toModel(lat,lon){
  const e=(lon-127)*88247.4,s=(37.558-lat)*110574
  return [A*e+B*s+6.88,A*s-B*e+20.95]
}
// Camera or marker yaw that faces a compass bearing (degrees clockwise from true north).
const NORTH=Math.atan2(B,A)
export const yawOf=bearing=>NORTH-bearing*Math.PI/180
// The terrain mesh spans this rectangle; beyond it there is nothing to stand on.
export const covered=(x,z)=>x>-258&&x<358&&z>-270&&z<266
// Safari reports webkitCompassHeading from magnetic north; Seoul's declination is about 9° W.
const DECLINATION=-9

function texture(size,paint){
  const c=document.createElement('canvas')
  c.width=c.height=size
  paint(c.getContext('2d'),size)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
const blue='#1f7bf2'
const overlay=extra=>new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,...extra})

// A "you are here" marker drawn over the model: a dot with a white rim, a
// translucent accuracy circle and a beam that points where the phone faces.
export function myLocation(scene,redraw){
  const root=new T.Group()
  root.name='내 위치'
  root.visible=false
  scene.add(root)
  const flat=(geometry,material,order)=>{
    const m=new T.Mesh(geometry,material)
    m.rotation.x=-Math.PI/2;m.renderOrder=order;m.frustumCulled=false
    return m
  }
  const area=flat(new T.CircleGeometry(1,72),overlay({color:blue,opacity:.13}),30)
  const rim=flat(new T.RingGeometry(.975,1,72),overlay({color:blue,opacity:.42}),31)
  const beam=new T.Group()
  beam.add(flat(new T.PlaneGeometry(1,1),overlay({map:texture(256,(g,s)=>{
    // A 64° wedge that fades towards its far edge, like a torch beam.
    const r=s/2,grad=g.createRadialGradient(r,r,0,r,r,r)
    grad.addColorStop(0,'rgba(31,123,242,.95)')
    grad.addColorStop(.5,'rgba(31,123,242,.6)')
    grad.addColorStop(1,'rgba(31,123,242,0)')
    g.fillStyle=grad
    g.beginPath();g.moveTo(r,r);g.arc(r,r,r,-Math.PI/2-.56,-Math.PI/2+.56);g.closePath();g.fill()
  })}),32))
  beam.visible=false
  const dot=new T.Sprite(new T.SpriteMaterial({depthTest:false,depthWrite:false,fog:false,toneMapped:false,map:texture(96,(g,s)=>{
    const r=s/2
    g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=s*.08;g.shadowOffsetY=s*.02
    g.fillStyle='white';g.beginPath();g.arc(r,r,s*.36,0,7);g.fill()
    g.shadowColor='transparent'
    g.fillStyle=blue;g.beginPath();g.arc(r,r,s*.26,0,7);g.fill()
  })}))
  dot.renderOrder=33;dot.frustumCulled=false
  root.add(area,rim,beam,dot)

  const state={
    lat:null,lon:null,accuracy:null,heading:null,tilt:null,
    position:null,inside:false,watching:false,hideDot:false
  }
  let watch=null,listening=false,smooth=null
  const listeners={fix:[],heading:[],error:[]}
  const emit=(type,v)=>listeners[type].forEach(f=>f(v))

  function place(){
    if(state.lat==null)return
    const [x,z]=toModel(state.lat,state.lon)
    state.inside=covered(x,z)
    root.visible=state.inside
    if(!state.inside){state.position=null;return}
    const y=grade(x,z)+.3
    state.position=new T.Vector3(x,y,z)
    root.position.copy(state.position)
    const r=Math.max(1.5,state.accuracy??0)
    area.scale.setScalar(r);rim.scale.setScalar(r)
  }
  function onFix(p){
    const {latitude,longitude,accuracy}=p.coords
    Object.assign(state,{lat:latitude,lon:longitude,accuracy})
    place()
    redraw()
    emit('fix',state)
  }
  function onFail(e){emit('error',e)}
  const screenAngle=()=>screen.orientation?.angle??window.orientation??0
  function onOrient(e){
    let h=e.webkitCompassHeading
    if(h==null||Number.isNaN(h)){
      if(!e.absolute||e.alpha==null)return
      h=360-e.alpha
    }
    h=(h+screenAngle()+DECLINATION+720)%360
    // Low-pass on the unit circle so the beam does not jitter.
    const r=h*Math.PI/180,v=[Math.cos(r),Math.sin(r)]
    smooth=smooth?[smooth[0]*.7+v[0]*.3,smooth[1]*.7+v[1]*.3]:v
    const heading=(Math.atan2(smooth[1],smooth[0])*180/Math.PI+360)%360
    // beta is 90° when an upright phone looks at the horizon.
    const tilt=screenAngle()===0&&e.beta!=null?e.beta-90:null
    const changed=state.heading==null||Math.abs(((heading-state.heading+540)%360)-180)>.4||
      tilt!=null&&(state.tilt==null||Math.abs(tilt-state.tilt)>.4)
    if(!changed)return
    state.heading=heading;state.tilt=tilt
    beam.rotation.y=yawOf(heading)
    redraw()
    emit('heading',state)
  }
  function listen(){
    if(listening)return
    listening=true
    addEventListener('ondeviceorientationabsolute' in window?'deviceorientationabsolute':'deviceorientation',onOrient)
  }
  return {
    state,
    on(type,f){listeners[type].push(f)},
    // Must run inside a tap: iOS only shows the motion prompt from a user gesture.
    start(){
      if(state.watching)return true
      if(!navigator.geolocation||!isSecureContext)return false
      const D=window.DeviceOrientationEvent
      if(typeof D?.requestPermission==='function'){
        D.requestPermission().then(s=>s==='granted'?listen():emit('error',{code:'motion'})).catch(()=>emit('error',{code:'motion'}))
      }else if(D)listen()
      state.watching=true
      watch=navigator.geolocation.watchPosition(onFix,onFail,{enableHighAccuracy:true,maximumAge:3000,timeout:25000})
      return true
    },
    stop(){
      if(watch!=null)navigator.geolocation.clearWatch(watch)
      watch=null
      removeEventListener('deviceorientationabsolute',onOrient)
      removeEventListener('deviceorientation',onOrient)
      listening=false;smooth=null
      Object.assign(state,{lat:null,lon:null,accuracy:null,heading:null,tilt:null,position:null,inside:false,watching:false})
      root.visible=false;beam.visible=false
      redraw()
    },
    // Keep the dot and beam the same size on screen at any zoom.
    update(camera,height){
      if(!root.visible)return
      let perPixel
      if(camera.isPerspectiveCamera){
        const d=Math.max(1,camera.position.distanceTo(root.position))
        perPixel=2*d*Math.tan(camera.getEffectiveFOV()*Math.PI/360)/height
      }else perPixel=(camera.top-camera.bottom)/camera.zoom/height
      dot.scale.setScalar(30*perPixel)
      beam.scale.setScalar(190*perPixel)
      // Standing at the marker in eye level, it would only cover the view.
      // A small accuracy circle would only be a halo around the dot.
      const show=!state.hideDot
      dot.visible=show
      beam.visible=show&&state.heading!=null
      area.visible=rim.visible=show&&area.scale.x>9*perPixel
    }
  }
}
