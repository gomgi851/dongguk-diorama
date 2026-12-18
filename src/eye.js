import * as T from 'three'
import {PI,clamp,smooth} from './mesh.js'

// Each point is [eye x,y,z, target x,y,z, vertical field of view]. Aim from
// the paths and landings, rather than placing the camera inside the subject.
const spots={
  '팔정도':[13,17.08,-11.4,13,21.35,14,53],
  '코끼리상':[21.6,17.19,-22,13,17.55,-26,49],
  '부처님상':[13,17.03,-3.7,13,20.7,10,56],
  '명진관':[-1.2,17.12,20.4,13,25.4,48,54],
  '만해광장':[-94.37,6.4,-145,-101,4.2,-116,53],
  '정각원':[124,16.82,71,122,21.4,48,54],
  '남산학사':[-205.63,-12.72,28.54,-197.63,-11.39,34.12,55],
  '학생회관':[-202.5,-6.5,-202,-199,7,-168,53],
  '108계단':[-169.1,-9.03,13.7,-126,5.25,14.1,54],
  '본관':[-15.8,17.03,3.65,-32,20.7,1.4,59],
  '중앙도서관':[-30,17.1,27,-51,22.7,38,57],
  '대운동장':[116,16.27,202,114,11.5,158,50]
}

export function eyeLevel(canvas,scene,redraw){
  const camera=new T.PerspectiveCamera(50,1,.26,1150)
  camera.rotation.order='YXZ'
  const pointers=new Map()
  const sky=new T.Mesh(new T.SphereGeometry(880,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{horizon:{value:new T.Color()},zenith:{value:new T.Color()}},
    vertexShader:`varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 zenith,horizon; varying vec3 direction;
      void main(){
        vec3 d=normalize(direction);
        float t=smoothstep(-.08,.66,d.y);
        gl_FragColor=vec4(mix(horizon,zenith,sqrt(t)),1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.visible=false
  scene.add(sky)
  const haze=new T.FogExp2(0xffe6c9,.0043)
  const uniforms=sky.material.uniforms
  function light(minutes){
    const t=minutes/60
    const day=smooth(5.4,7.5,t)*(1-smooth(16.9,19.25,t))
    const noon=smooth(6,8,t)*(1-smooth(16,18,t))
    const blend=(night,dusk,blue)=>new T.Color(night).lerp(new T.Color(dusk).lerp(new T.Color(blue),noon),day)
    uniforms.horizon.value.copy(blend(0x364469,0xffab70,0xffeed6))
    uniforms.zenith.value.copy(blend(0x091329,0x745583,0x68ade8))
    haze.color.copy(uniforms.horizon.value)
  }
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=Math.min(85,baseFov*Math.max(1,1/Math.sqrt(camera.aspect)))
    if(gateView){
      // Fit both halves of the sign even in the narrow preview pane.
      const distance=Math.max(9.76,8.55/(camera.aspect*Math.tan(camera.fov*PI/360)))
      camera.position.set(-197.63-distance*.82,-12.72,34.12-distance*.572)
      sky.position.copy(camera.position)
    }
    camera.updateProjectionMatrix()
    redraw()
  }
  let baseFov=50,gateView=false
  function show(name){
    const point=spots[name]
    gateView=name==='남산학사'
    pointers.clear()
    sky.visible=!!point
    scene.fog=point?haze:null
    if(point){
      const [x,y,z,a,b,c,f]=point
      camera.position.set(x,y,z)
      sky.position.copy(camera.position)
      camera.lookAt(a,b,c)
      camera.zoom=1
      baseFov=f
      resize()
    }
    redraw()
  }
  // Stand anywhere, such as at the visitor's own GPS position.
  function place(x,y,z,yaw,pitch=0){
    gateView=false
    pointers.clear()
    sky.visible=true
    scene.fog=haze
    camera.zoom=1
    baseFov=56
    goto(x,y,z)
    orient(yaw,pitch)
    resize()
  }
  function goto(x,y,z){
    camera.position.set(x,y,z)
    sky.position.copy(camera.position)
    redraw()
  }
  function zoom(factor){
    camera.zoom=clamp(camera.zoom*factor,.82,3.8)
    camera.updateProjectionMatrix()
    redraw()
  }
  function orient(az,pitch=0){
    camera.rotation.set(clamp(pitch,-1.35,1.35),az,0)
    redraw()
  }
  const distance=()=>{
    const [a,b]=pointers.values()
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!sky.visible)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  })
  canvas.addEventListener('pointermove',e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    const two=pointers.size===2,span=two?distance():1
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    p.x=e.clientX;p.y=e.clientY
    if(two)zoom(distance()/span)
    else{
      const k=PI/180*camera.getEffectiveFOV()/canvas.clientHeight
      orient(camera.rotation.y+dx*k,camera.rotation.x+dy*k)
    }
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(event,e=>pointers.delete(e.pointerId))
  }
  canvas.addEventListener('wheel',e=>{
    if(!sky.visible)return
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-180,180)*.002))
  },{passive:false})
  return {camera,show,place,goto,orient,zoom,resize,light,get active(){return sky.visible}}
}
