import assert from 'node:assert/strict'
import {Vector3,Box3} from 'three'
import {network} from '../src/network.js'

// Run after campus() has generated the doorway paths, landings and bridges.
// Sample in 3D so a street passing under a deck cannot join the upper walk.
export function checkNetwork(){
  const lines=network(),tolerance=.5
  const samples=lines.map(({points,kind})=>{
    assert.ok(['walk','road'].includes(kind))
    assert.ok(points.length>=2&&points.every(p=>p.length===3&&p.every(Number.isFinite)))
    const pts=[new Vector3(...points[0])]
    for(const p of points.slice(1)){
      const a=pts.at(-1),b=new Vector3(...p),n=Math.ceil(a.distanceTo(b)/.25)
      for(let j=1;j<=n;j++)pts.push(new Vector3().lerpVectors(a,b,j/n))
    }
    return {pts,box:new Box3().setFromPoints(pts)}
  })
  const ids=lines.map((_,i)=>i)
  for(const [i,{pts,box}] of samples.entries()){
    const range=box.clone().expandByScalar(tolerance)
    for(let j=0;j<i;j++){
      const {pts:other,box:bounds}=samples[j]
      if(ids[i]===ids[j]||!range.intersectsBox(bounds))continue
      if(!pts.some(p=>bounds.distanceToPoint(p)<=tolerance&&
        other.some(q=>q.distanceToSquared(p)<=tolerance**2)))continue
      const old=ids[j]
      ids.forEach((id,k)=>{if(id===old)ids[k]=ids[i]})
    }
  }
  const isolated=lines.filter((_,i)=>ids[i]!==ids[0]).map(l=>l.points[0])
  assert.deepEqual(isolated,[],'Isolated route segments')
  for(const [name,kind,x,y,z] of [
    ['팔정도','walk',13,15.4,-8],['108계단 상단','walk',-113.6,4.95,13.5],
    ['남산학사 차도','road',-193.8,-14.33,12.8],['남산학사 인도','walk',-193.8,-14.265,15.14],
    ['중문','road',265.4,-16.75,-149.7],['중앙도서관','walk',-37,15.05,23.2]
  ]){
    const target=new Vector3(x,y,z)
    assert.ok(samples.some(({pts},i)=>lines[i].kind===kind&&pts.some(p=>p.distanceTo(target)<tolerance)),name)
  }
  console.log('교내 경로 연결 확인 완료',lines.length)
}
