import {mkdir,writeFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {campus} from './src/model.js'
import {entranceSigns} from './src/namsan.js'
import {finish,local} from './src/mesh.js'

// Binary export uses just the ArrayBuffer method of FileReader.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}
}
const signsOnly=process.argv.includes('--signs')
function signs(){
  // Present the lettering front-on in viewers that look along -Z.
  local(0,0,0,Math.PI,entranceSigns)
  const model=finish()
  model.name='남산학사 · 입구 간판'
  model.userData.description='Dongguk University · Namsan entrance lettering, units in metres'
  return model
}
const root=signsOnly?signs():campus()
if(!signsOnly){
  root.userData.attribution='Building footprints and paths © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright'
  root.userData.terrain='Mapzen Terrain Tiles, GMTED2010 and SRTM courtesy of USGS, ETOPO1 NOAA, https://github.com/tilezen/joerd/blob/master/docs/attribution.md'
  root.userData.description='Dongguk University Seoul · Autumn · artistic reconstruction, units in metres'
}
let triangles=0
const buildings=new Map()
for(const mesh of root.children.slice()){
  const geo=mesh.geometry
  const pos=geo.attributes.position
  geo.normalizeNormals()
  const tintValues=geo.attributes.color.array
  for(let i=0;i<tintValues.length;i++)tintValues[i]=Math.max(0,Math.min(1,tintValues[i]))
  if(!pos.array.every(Number.isFinite)||pos.count%3!==0)throw Error(mesh.name)
  triangles+=(mesh.count||1)*pos.count/3
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85})
  const title=signsOnly?mesh.name.split(' · ')[1]:mesh.name.split(' · ')[0]
  if(signsOnly){
    material.name=mesh.name.split(' · ').at(-1)
    material.roughness=.43
    material.metalness=material.name==='solid'?.45:.08
  }
  if(!buildings.has(title)){
    const group=new T.Group()
    group.name=title
    buildings.set(title,group);root.add(group)
  }
  const group=buildings.get(title)
  if(!mesh.isInstancedMesh){
    mesh.material=material
    group.add(mesh)
    continue
  }
  // Shared mesh resources with ordinary glTF nodes preserve foliage colors in editors
  // that cannot read the optional GPU-instancing extension.
  root.remove(mesh)
  const colors=new Map(),matrix=new T.Matrix4(),tint=new T.Color()
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);mesh.getColorAt(i,tint)
    const key=tint.toArray().map(v=>Math.round(v*20)).join('-')
    if(!colors.has(key)){
      const m=material.clone();m.color.copy(tint).multiplyScalar(1/Math.max(1,tint.r,tint.g,tint.b));colors.set(key,m)
    }
    const item=new T.Mesh(geo,colors.get(key))
    matrix.decompose(item.position,item.quaternion,item.scale)
    item.name=title+' '+i
    group.add(item)
  }
}
const bytes=await new GLTFExporter().parseAsync(root,{binary:true,trs:true})
const loaded=await new GLTFLoader().parseAsync(bytes,'')
let result=0
loaded.scene.traverse(o=>{
  if(!o.isMesh)return
  result+=(o.geometry.index||o.geometry.attributes.position).count/3
})
if(result!==triangles)throw Error('Triangle count mismatch')
const bounds=new T.Box3().setFromObject(loaded.scene)
console.log({triangles,result,sections:buildings.size,bytes:bytes.byteLength,bounds})
await mkdir('dist',{recursive:true})
await writeFile(signsOnly?'dist/Namsan-Signs.glb':'dist/Dongguk.glb',new Uint8Array(bytes))
