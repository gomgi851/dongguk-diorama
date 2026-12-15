// Check the finished, merged geometry, including building entries, curbs and
// auto-generated walks. Both lanes must clear all 108 treads and 10 landings.
import assert from 'node:assert/strict'
import * as T from 'three'
import {lights} from '../src/mesh.js'
import {campus} from '../src/model.js'
import {checkNetwork} from './network.mjs'

const model=campus()
const lane=new T.Box3(new T.Vector3(-170,-12,9),new T.Vector3(-113,8,17))
const triangle=new T.Triangle(),bounds=new T.Box3()
const nearby=[]
for(const mesh of model.children){
  if(mesh.isInstancedMesh)continue
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i+=3){
    triangle.setFromAttributeAndIndices(p,i,i+1,i+2)
    bounds.setFromPoints([triangle.a,triangle.b,triangle.c])
    if(bounds.intersectsBox(lane))nearby.push([mesh.name,triangle.clone(),bounds.clone()])
  }
}
const hit=new T.Vector3(),ray=new T.Ray()
ray.direction.set(0,-1,0)
const length=Math.hypot(56,1.1),landing=(length-108*.34)/10
let count=0
for(let flight=0;flight<=9;flight++){
  for(let step=0;step<=(flight===9?0:12);step++){
    const run=flight*(landing+4.08)+(step===0?landing/2:landing+.34*(step-.5))
    const y=-11+.29+.145*(flight*12+step)
    for(const side of [-1.2,1.2]){
      const x=-169.6+(run*56-side*1.1)/length,z=12.4+(run*1.1+side*56)/length
      ray.origin.set(x,y+2.1,z)
      let floor=false
      for(const [name,tri,b] of nearby){
        if(b.min.x>x||b.max.x<x||b.min.z>z||b.max.z<z||b.max.y<y-.01)continue
        if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit))continue
        assert.ok(hit.y<y+.04,`Obstruction at ${x}, ${z}: ${name} (+${hit.y-y} m)`)
        if(name.startsWith('신공학관 108계단')&&Math.abs(hit.y-y)<.01)floor=true
      }
      assert.ok(floor,`Missing tread at ${x}, ${z}`)
      count++
    }
  }
}
console.log('108계단 양쪽 통로와 계단참 확인 완료',count)

// Test the final scene, including relief and nearby roads, in front of both
// signs. The entrance is recessed in the same wing that carries the windows.
const dorm=model.children.filter(m=>!m.isInstancedMesh)
const probe=new T.Raycaster()
function surface(x,z,y,dir,range){
  probe.set(new T.Vector3(x,y,z),new T.Vector3(0,dir,0))
  probe.far=range
  return probe.intersectObjects(dorm,false)[0]
}
const angle=Math.atan2(-33.3,23.2)
for(const u of [-15,-13,-20,-22])for(const v of [-.5,2,5,6.8]){
  const x=-186.4+u*Math.cos(angle)-v*Math.sin(angle)
  const z=20.6+u*Math.sin(angle)+v*Math.cos(angle)
  const base=surface(x,z,-12.5,-1,2.3),ceiling=surface(x,z,-12.5,1,2)
  assert.ok(base?.object.name.startsWith('남산학사')&&Math.abs(base.point.y+14.35)<.04,'Entrance paving')
  assert.ok(ceiling?.object.name.startsWith('남산학사')&&ceiling.point.y>-11.4,'Entrance clearance')
  if(v>0)assert.ok(surface(x,z,35,-1,30)?.object.name.startsWith('남산학사'),'Dorm above entrance')
}
for(let x=-192.1;x<-169.6;x+=.63){
  for(const offset of [-1.95,.7,2.15]){
    const z=12.4-(x+169.6)*.4/24.2+offset
    const y=-14.33+3.62*Math.max(0,(x+189.6)/20)+(offset>1.58?.065:0)
    const road=surface(x,z,y+.7,-1,1)
    assert.ok(road?.object.name.includes('진입 차도')&&Math.abs(road.point.y-y)<.03,
      `Driveway at ${x},${z}: ${road?.object.name} ${road?.point.y-y}`)
  }
}
for(const key of ['word','yellow','orange','red']){
  const sign=model.children.find(m=>m.name==='학생회관 · sign-'+key)
  assert.ok(sign&&lights.some(([m,k])=>m===sign.material&&k==='sign-'+key),`Missing student union sign face: ${key}`)
}
console.log('남산학사 양쪽 입구와 진입 차도, 학생회관 간판 확인 완료')
for(const key of ['교명','영문','건물명']){
  const face=model.children.find(m=>m.name==='남산학사 · '+key+' · sign-word')
  const edge=model.children.find(m=>m.name==='남산학사 · '+key+' · solid')
  assert.ok(face&&edge&&lights.some(([m,k])=>m===face.material&&k==='sign-word'),key)
  assert.ok(!lights.some(([m])=>m===edge.material),key+' side walls should remain dark')
}
console.log('남산학사 교명·영문·건물명 발광면과 측면 확인 완료')
checkNetwork()
