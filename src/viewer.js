import {routeOverlay} from './route-overlay.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {eyeLevel} from './eye.js'
import {myLocation,toModel,yawOf} from './locate.js'
import {campus} from './model.js'
import {lighting} from './light.js'
import {PI,cos,sin,clamp} from './mesh.js'
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(2,Math.max(1.35,devicePixelRatio)))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(),model=campus()
// Partition repeated foliage so that off-screen trees are culled in detail views.
for(const m of model.children.slice()){
  if(!m.isInstancedMesh)continue
  const zones=new Map(),matrix=new T.Matrix4(),tint=new T.Color()
  const size=m.geometry.attributes.position.count>5000?54:115
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    const key=Math.floor(matrix.elements[12]/size)+','+Math.floor(matrix.elements[14]/size)
    if(!zones.has(key))zones.set(key,[])
    zones.get(key).push(i)
  }
  for(const indices of zones.values()){
    const piece=new T.InstancedMesh(m.geometry,m.material,indices.length)
    piece.castShadow=piece.receiveShadow=true
    indices.forEach((i,j)=>{
      m.getMatrixAt(i,matrix);m.getColorAt(i,tint)
      piece.setMatrixAt(j,matrix);piece.setColorAt(j,tint)
    })
    model.add(piece)
  }
  model.remove(m)
}
scene.add(model)
const light=lighting(scene,model,renderer)
const camera=new T.OrthographicCamera(-1,1,1,-1,1,2500)
const controls=new OrbitControls(camera,canvas)
controls.screenSpacePanning=false;controls.maxPolarAngle=PI*.435
controls.minPolarAngle=.01
controls.enableDamping=true;controls.dampingFactor=.13
const views=[
  ['팔정도',13,18,5,178,166,38],
  ['명진관',13,23,51,112,163,22],
  ['정각원',122,21,50,63,29,22],
  ['본관',-52,22,-15,122,67,32],
  ['중앙도서관',-67,24,57,139,118,37],
  ['대운동장',114,13,163,170,196,36],
  ['전경',50,2,-2,970,146,36],
  ['만해광장',-96,3.8,-123,111,80,39],
  ['코끼리상',13,16.9,-26,26,56,27],
  ['부처님상',13,20,10,25,180,14],
  ['108계단',-154,-5.6,13,139,-141,49],
  ['남산학사',-183,2,32,112,-149,20],
  ['학생회관',-202.8,12.3,-169,36,175,14]
]
const $=s=>document.querySelector(s)
let time=930,dirty=true,active=0
let routing=false,overlay
const eye=eyeLevel(canvas,scene,()=>dirty=true)
const me=myLocation(scene,()=>dirty=true)
// follow: null (free), 'center' (keep me in the middle) or 'heading' (also turn with the phone).
let follow=null,eyeAtMe=false,grab=null
const currentCamera=()=>eye.active?eye.camera:camera
function resize(){
  const aspect=innerWidth/innerHeight
  renderer.setSize(innerWidth,innerHeight,false)
  Object.assign(camera,{left:-aspect*50,right:aspect*50,top:50,bottom:-50})
  camera.updateProjectionMatrix();dirty=true
}
const icon=body=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>'
const dayIcon=icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>')
const nightIcon=icon('<path d="M20.8 14A9 9 0 0 1 10 3a9 9 0 1 0 10.8 11Z"/><path d="M17 3v5m-2.5-2.5h5"/>')
let move,playing=false,prev=0,fraction=0,names=false
const buttons=[],tags=[]
const v3=(...v)=>new T.Vector3(...v)
const framing=i=>{
  const w=views[i][4],r=innerWidth/innerHeight
  if(i===6&&routing)return Math.max(720/r,innerHeight<510?690:584)
  if(i===11)return Math.max(w/1.78,86/r)
  if(i===10)return Math.max(w/1.78,90/r)
  return i===6?Math.max(880/r,695):Math.max(w/1.78,w*.66/r)
}
const lanternObjects=[]
scene.traverse(o=>{if(o.name.startsWith('팔정도 연등'))lanternObjects.push(o)})
function festoon(on){
  for(const o of lanternObjects)o.visible=on
  $('#festoon').setAttribute('aria-pressed',on)
  renderer.shadowMap.needsUpdate=true
  dirty=true
}
$('#festoon').onclick=()=>festoon(!lanternObjects[0].visible)
function select(i,keepLanterns=false){
  if(active!==i&&!keepLanterns)festoon(i!==8&&i!==9)
  active=i
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
  const nav=$('nav'),b=buttons[i]
  nav.scrollTo({left:b.offsetLeft+b.offsetWidth/2-nav.clientWidth/2,behavior:'smooth'})
}
function fly(target=controls.target,zoom=camera.zoom,az=controls.getAzimuthalAngle(),el=PI/2-controls.getPolarAngle(),instant=false){
  const a=controls.getAzimuthalAngle(),diff=az-a
  move={t:performance.now(),from:controls.target.clone(),target:target.clone(),z:camera.zoom,dz:zoom/camera.zoom,
    a,da:Math.atan2(sin(diff),cos(diff)),e:PI/2-controls.getPolarAngle(),el,duration:instant?0:target.distanceTo(controls.target)<.1?430:1000}
  if(instant)animate(move.t)
}
function animate(now){
  const m=move,f=m.duration?clamp((now-m.t)/m.duration):1,t=f*f*(3-2*f)
  const a=m.a+t*m.da,e=m.e*(1-t)+t*m.el
  controls.target.lerpVectors(m.from,m.target,t)
  camera.position.set(900*cos(e)*sin(a),900*sin(e),900*cos(e)*cos(a)).add(controls.target)
  camera.zoom=clamp(m.z*m.dz**t,controls.minZoom,controls.maxZoom)
  camera.updateProjectionMatrix()
  controls.update();dirty=true
  if(f===1)move=null
}
function view(i,instant=false){
  if(routing&&i===6){
    if(eye.active)setEye(false)
    select(6,true)
    fly(v3(innerWidth<630?71:44,6,-12),100/framing(6),0,PI*.402,instant)
    return
  }
  const [,x,y,z,,angle,elev]=views[i]
  if(eye.active){
    if(i===6)setEye(false)
    else{
      select(i)
      eye.show(views[i][0])
      return
    }
  }
  select(i)
  fly(v3(x,y,z),100/framing(i),angle*PI/180,elev*PI/180,instant)
}
for(const i of [6,0,8,9,1,7,10,11,12,2,3,4,5]){
  const b=document.createElement('button')
  b.onclick=()=>{release();view(i)}
  b.innerHTML=(i===6?icon('<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15"/>'):'')+views[i][0]
  buttons[i]=b;$('nav').append(b)
  if(i!==6){
    const tag=document.createElement('button');tag.textContent=views[i][0];tag.className='glass'
    tag.onclick=b.onclick;tags[i]=tag;$('#labels').append(tag)
  }
}
function setTime(n){
  time=n
  const stamp=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
  $('output').textContent=stamp
  $('#time').value=n
  $('#time').setAttribute('aria-valuetext',stamp)
  $('#sun').innerHTML=n>=360&&n<1080?dayIcon:nightIcon
  dirty=true
}
function play(on){
  playing=on
  const b=$('#play')
  b.innerHTML=icon(on?'<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>':'<path d="M6 4q0-2 2-1l13 8q2 1 0 2L8 21q-2 1-2-1Z"/>')
  b.title=on?'시간 일시정지':'시간 재생'
  b.setAttribute('aria-label',b.title)
  b.setAttribute('aria-pressed',on)
  prev=performance.now()
}
$('#play').onclick=()=>play(!playing)
$('#time').oninput=e=>{if(playing)play(false);setTime(Number(e.target.value))}
function setEye(on){
  move=null
  lastTap=null
  if(on&&active===6)select(0)
  controls.enabled=!on
  const wasAtMe=eyeAtMe
  eyeAtMe=on&&!!follow&&!!me.state.position
  if(eyeAtMe)standAtMe()
  else eye.show(on?views[active][0]:null)
  document.body.classList.toggle('eye',on)
  const btn=$('#eye')
  btn.setAttribute('aria-pressed',on)
  btn.title=on?'모형으로 돌아가기':'눈높이 보기'
  btn.setAttribute('aria-label',btn.title)
  btn.querySelector('span').textContent=on?'모형':'눈높이'
  if(!on){
    if(wasAtMe&&follow&&me.state.position)centerOnMe(true)
    else view(active,true)
  }
}
// The overlay never changes the camera, even in eye-level mode.
function showRoutes(on){
  if(on===routing)return
  overlay??=routeOverlay(scene,model)
  routing=on
  overlay.set(on)
  document.body.classList.toggle('routing',on)
  $('#routes').setAttribute('aria-pressed',on)
  dirty=true
}
$('#routes').onclick=()=>showRoutes(!routing)
$('#eye').onclick=()=>setEye(!eye.active)
// My location: the button cycles follow → turn with the phone → off.
// While the location is on but the view has been moved away, a tap re-centres.
const locateIcons={
  idle:icon('<path d="M3.5 10.5 20.5 3.5l-7 17-2.3-7.7Z"/>'),
  center:icon('<path d="M3.5 10.5 20.5 3.5l-7 17-2.3-7.7Z" fill="currentColor"/>'),
  heading:icon('<path d="M12 2.5 19 20.5l-7-3.6-7 3.6Z" fill="currentColor"/><path d="M12 2.5v14.4" stroke="#ffffffa8"/>')
}
let noteTimer
function note(text,ms=4200){
  const n=$('#note')
  clearTimeout(noteTimer)
  n.textContent=text;n.hidden=!text
  if(text&&ms)noteTimer=setTimeout(()=>n.hidden=true,ms)
}
function turn(a,b){return Math.atan2(sin(a-b),cos(a-b))}
function setFollow(mode){
  follow=me.state.watching?mode:null
  const b=$('#locate'),on=me.state.watching
  b.setAttribute('aria-pressed',!!follow)
  b.classList.toggle('live',on)
  b.querySelector('i').innerHTML=locateIcons[follow??'idle']
  b.querySelector('span').textContent=follow==='heading'?'방향':'위치'
  b.title=!on?'내 위치 보기':follow==='center'?(me.state.heading==null?'내 위치 끄기':'휴대폰 방향으로 모형 돌리기'):follow==='heading'?'내 위치 끄기':'내 위치로 돌아가기'
  b.setAttribute('aria-label',b.title)
  if(follow==='heading'&&eyeAtMe&&eye.active)standAtMe()
  dirty=true
}
const release=()=>{if(follow)setFollow(null)}
function centerOnMe(instant=false){
  const p=me.state.position
  if(!p)return
  if(eye.active&&eyeAtMe){standAtMe();return}
  if(eye.active)setEye(false)
  buttons.forEach(b=>b.setAttribute('aria-pressed',false))
  const a=follow==='heading'&&me.state.heading!=null?yawOf(me.state.heading):controls.getAzimuthalAngle()
  fly(p,Math.max(camera.zoom,.62),a,Math.max(PI/2-controls.getPolarAngle(),PI*.2),instant)
}
// Eye level 1.5 m above where the phone is, looking the way it faces.
function standAtMe(){
  const p=me.state.position,{heading,tilt}=me.state
  if(!p)return
  if(eye.active)eye.goto(p.x,p.y+1.2,p.z)
  else eye.place(p.x,p.y+1.2,p.z,controls.getAzimuthalAngle(),0)
  // Tilting the phone up or down tilts the view, as if looking through it.
  if(follow==='heading'&&heading!=null)eye.orient(yawOf(heading),tilt==null?eye.camera.rotation.x:clamp(tilt*PI/180,-1.2,1.2))
}
// Ease the model towards my position and, in compass mode, my heading.
function track(){
  const p=me.state.position
  if(!follow||!p||grab||eye.active)return
  const t=controls.target,d=p.clone().sub(t)
  let a=controls.getAzimuthalAngle(),changed=false
  const e=PI/2-controls.getPolarAngle()
  if(d.lengthSq()>1e-4){t.addScaledVector(d,.14);changed=true}
  if(follow==='heading'&&me.state.heading!=null){
    const diff=turn(yawOf(me.state.heading),a)
    if(Math.abs(diff)>.002){a+=diff*.14;changed=true}
  }
  if(!changed)return
  camera.position.set(900*cos(e)*sin(a),900*sin(e),900*cos(e)*cos(a)).add(t)
  dirty=true
}
const far=m=>m<950?Math.round(m/10)*10+'m':(m/1000).toFixed(1)+'km'
let wasInside=null
me.on('fix',s=>{
  if(!s.inside){
    const [x,z]=toModel(s.lat,s.lon)
    if(wasInside!==false)note('캠퍼스 밖에 있어요 · 팔정도에서 약 '+far(Math.hypot(x-13,z-5)),8000)
    wasInside=false
    return
  }
  if(wasInside!==true){
    note('현재 위치 · 오차 약 '+Math.round(s.accuracy)+'m'+(s.accuracy>40?' (실외에서 더 정확해요)':''))
    if(follow)centerOnMe()
  }
  wasInside=true
  if(eyeAtMe&&eye.active)standAtMe()
})
let compass=false
me.on('heading',()=>{
  if(follow==='heading'&&eyeAtMe&&eye.active)standAtMe()
  // The compass may start after the first tap; let the button offer it now.
  if(!compass){compass=true;if(follow)setFollow(follow)}
})
me.on('error',e=>{
  if(e.code==='motion'){note('방향 센서를 허용하지 않아 위치만 표시해요');return}
  if(e.code===1){
    me.stop();setFollow(null);wasInside=null;compass=false
    note('위치 권한이 꺼져 있어요. Safari 주소창의 ‘가가’ 메뉴 › 웹 사이트 설정에서 위치를 허용해 주세요.',9000)
  }else if(e.code===3&&me.state.lat==null)note('위치 신호를 기다리는 중…',0)
  else if(e.code===2)note('위치를 찾지 못했어요. 잠시 후 다시 시도해 주세요.')
})
$('#locate').onclick=()=>{
  if(!me.state.watching){
    if(!me.start()){note('보안 연결(HTTPS) 주소에서만 위치를 쓸 수 있어요');return}
    wasInside=null
    setFollow('center')
    note('위치를 찾는 중…',0)
    return
  }
  if(!follow){setFollow('center');centerOnMe();return}
  if(follow==='center'&&me.state.heading!=null){
    setFollow('heading')
    note('휴대폰을 돌리면 모형도 같이 돌아요')
    if(!eye.active)centerOnMe()
    return
  }
  const leaveEye=eyeAtMe&&eye.active
  me.stop();setFollow(null);wasInside=null;compass=false;note('')
  if(leaveEye)setEye(false)
}
// In eye level, dragging the view by hand takes over from the compass.
let eyeDrag
canvas.addEventListener('pointerdown',e=>{eyeDrag=eye.active&&follow==='heading'?{x:e.clientX,y:e.clientY}:null})
canvas.addEventListener('pointermove',e=>{
  if(eyeDrag&&Math.hypot(e.clientX-eyeDrag.x,e.clientY-eyeDrag.y)>8){eyeDrag=null;setFollow('center')}
})
$('#in').onclick=()=>eye.active?eye.zoom(1.3):fly(undefined,camera.zoom*1.42)
$('#out').onclick=()=>eye.active?eye.zoom(1/1.3):fly(undefined,camera.zoom/1.42)
$('#home').onclick=()=>{release();if(eye.active)setEye(false);view(0)}
$('#north').onclick=()=>{
  if(follow==='heading')setFollow('center')
  eye.active?eye.orient(Math.atan(1/3)):fly(undefined,undefined,Math.atan(1/3))
}
$('#names').onclick=()=>{
  names=!names;$('#names').setAttribute('aria-pressed',names)
  $('#labels').style.display=names?'flex':'none';dirty=true
}
$('#info').onclick=()=>$('dialog').showModal()
$('dialog button').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog')&&!e.target.matches(':hover'))e.target.close()}
$('#save').onclick=()=>{
  dirty=true;draw()
  const a=document.createElement('a')
  a.href=canvas.toDataURL('image/png')
  const clock=$('output').textContent.replace(':','')
  a.download='동국대학교-'+views[active][0]+(routing?'-경로':'')+(eye.active?'-눈높이':'')+'-'+clock+'.png'
  a.click()
}
const ui=$('#ui')
let lastTap,restoreTap
function toggleUI(){
  if($('dialog').open)$('dialog').close()
  ui.hidden=!ui.hidden
  lastTap=restoreTap=null
  dirty=true
}
$('#hide-ui').onclick=toggleUI
window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
  if(e.code==='KeyU'||e.key.toLowerCase()==='u')toggleUI()
})
// Allow a tap to restore controls, but leave orbit, pan and pinch uninterrupted.
canvas.addEventListener('pointerdown',e=>{
  restoreTap=ui.hidden&&e.isPrimary&&e.button===0?e:null
})
canvas.addEventListener('pointercancel',()=>restoreTap=null)
canvas.addEventListener('pointermove',e=>{
  if(restoreTap&&Math.hypot(e.clientX-restoreTap.clientX,e.clientY-restoreTap.clientY)>6)restoreTap=null
})
canvas.addEventListener('pointerup',e=>{
  if(ui.hidden){
    if(restoreTap?.pointerId===e.pointerId&&e.timeStamp-restoreTap.timeStamp<450)toggleUI()
    restoreTap=null
    return
  }
  if(eye.active)return
  const {clientX:x,clientY:y,timeStamp:t}=e
  if(lastTap&&t-lastTap.t<330&&Math.hypot(x-lastTap.x,y-lastTap.y)<17){
    const ray=new T.Raycaster()
    ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera)
    const hit=ray.intersectObjects(model.children.filter(m=>m.visible&&!m.isInstancedMesh))[0]
    if(hit)fly(hit.point,camera.zoom*1.72)
    lastTap=null
  }else lastTap={x,y,t}
})
function draw(){
  if(!dirty)return
  const span=100/camera.zoom
  if(eye.active)eye.light(time)
  light(time,eye.active?eye.camera.position:controls.target,eye.active?110:span*Math.max(innerWidth/innerHeight,1),eye.active,routing)
  if(routing)overlay.update(currentCamera(),innerHeight)
  me.state.hideDot=eyeAtMe&&eye.active
  me.update(currentCamera(),innerHeight)
  renderer.render(scene,currentCamera())
  dirty=false
  if(ui.hidden)return
  $('#north svg').style.transform='rotate('+((eye.active?eye.camera.rotation.y:controls.getAzimuthalAngle())-Math.atan(1/3))+'rad)'
  const len=[1,2,5,10,20,30,50,100,200,500].filter(x=>x*innerHeight/span<=95).at(-1)||1
  $('.scale span').style.width=len*innerHeight/span+'px'
  $('.scale b').textContent=len+' m'
  $('.scale').style.color=span>350&&time>420&&time<1050?'#44392d':'white'
  $('.scale').style.filter=span>350?'none':'drop-shadow(0 1px 2px #281906)'
  if(names){
    const cam=currentCamera()
    const used=[]
    tags.forEach((tag,i)=>{
      const [,x,y,z]=views[i],p=v3(x,y+[9,16,9,13,13,6,0,6,3,6,3,18,5][i],i===0?-8:z).project(cam)
      const u=(1+p.x)*innerWidth/2,v=(1-p.y)*innerHeight/2-17
      const hide=p.z< -1||p.z>1||used.some(([a,b])=>Math.abs(a-u)<86&&Math.abs(b-v)<38)||v<95||v>innerHeight-82||u<40||u>innerWidth-55
      tag.style.display=hide?'none':'flex'
      if(!hide){used.push([u,v]);tag.style.left=u+'px';tag.style.top=v+'px'}
    })
  }
}
function loop(now){
  if(playing){
    fraction+=Math.max(0,now-prev)*.012;prev=now
    if(fraction>=1){setTime((time+Math.floor(fraction))%1440);fraction%=1}
  }
  if(move)animate(now)
  else if(!eye.active){track();controls.update()}
  draw();requestAnimationFrame(loop)
}
function fit(){
  resize()
  controls.minZoom=100/(Math.max(880/(innerWidth/innerHeight),695)*1.24)
  controls.maxZoom=12
  if(eye.active)eye.resize()
  else if(follow&&me.state.position)centerOnMe(true)
  else view(active,true)
}
controls.addEventListener('change',()=>dirty=true)
controls.addEventListener('start',()=>{
  move=null
  grab={target:controls.target.clone(),a:controls.getAzimuthalAngle()}
})
// Panning away stops following; turning the model by hand stops only the compass.
controls.addEventListener('end',()=>{
  if(grab&&follow){
    const px=100/(camera.zoom*innerHeight)
    if(controls.target.distanceTo(grab.target)>24*px)setFollow(null)
    else if(follow==='heading'&&Math.abs(turn(controls.getAzimuthalAngle(),grab.a))>.05)setFollow('center')
  }
  grab=null
})
window.addEventListener('resize',fit)
$('#labels').style.display='none'
setTime(time);play(false);fit()
// Optional bookmarks for a particular place and time in the standalone viewer.
const params=new URLSearchParams(location.search)
const place=views.findIndex(v=>v[0]===params.get('view'))
if(params.get('routes')==='1')showRoutes(true)
if(place>=0){
  view(place,true)
  if(params.get('eye')==='1'&&place!==6)setEye(true)
}else if(routing)view(6,true)
const stamp=params.get('time')
if(/^([01]\d|2[0-3]):[0-5]\d$/.test(stamp))setTime(+stamp.slice(0,2)*60+Number(stamp.slice(3)))
requestAnimationFrame(loop)
