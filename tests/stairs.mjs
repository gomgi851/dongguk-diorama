// Check the finished, merged geometry, including building entries, curbs and
// auto-generated walks. Both lanes must clear all 108 treads and 10 landings.
import assert from 'node:assert/strict'
import * as T from 'three'
import {campus} from '../src/model.js'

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
