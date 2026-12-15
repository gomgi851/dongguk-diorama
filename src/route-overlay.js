import * as T from 'three'
import {LineSegments2} from 'three/addons/lines/LineSegments2.js'
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {network} from './network.js'

// A screen-space stroke stays readable from the whole-campus view down to
// individual stairs. Draw both outlines first to keep junctions open.
export function routeOverlay(scene,model){
  const layer=new T.Group(),strokes=[]
  layer.name='교내 경로'
  scene.add(layer)
  const positions={walk:[],road:[]}
  for(const {kind,points} of network()){
    for(let i=1;i<points.length;i++){
      const [x,y,z]=points[i-1],[u,v,w]=points[i]
      if(Math.hypot(x-u,z-w)<.001)continue
      positions[kind].push(x,y+.16,z,u,v+.16,w)
    }
  }
  for(const kind of ['road','walk']){
    const geometry=new LineSegmentsGeometry().setPositions(positions[kind])
    for(const rim of [true,false]){
      const color=rim?0xf4fff9:kind==='road'?0x00844b:0x1bce69
      const mat=new LineMaterial({color,depthWrite:false,transparent:true,fog:false,toneMapped:false})
      const line=new LineSegments2(geometry,mat)
      line.renderOrder=(rim?10:12)+(kind==='road'?1:0)
      line.frustumCulled=false
      layer.add(line)
      strokes.push({mat,kind,rim})
    }
  }
  // Keep the original night materials and shadow settings intact while the
  // scene is displayed as a muted relief map, including instanced trees.
  const relief=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  relief.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float value=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      diffuseColor.rgb=vec3(.89,.94,1.)*(.27+.42*value);
    `).replace('#include <opaque_fragment>',`
      outgoingLight+=vec3(.115,.125,.135)*hemisphereLights[0].skyColor;
      #include <opaque_fragment>
    `)
  }
  const originals=model.children.map(mesh=>[mesh,mesh.material])
  return {
    set(on){
      layer.visible=on
      for(const [mesh,mat] of originals)mesh.material=on?relief:mat
    },
    update(camera,height){
      const eye=camera.isPerspectiveCamera
      const px=eye?2:height*camera.zoom/100
      const width=Math.min(8,Math.max(eye?3:Math.min(3,innerWidth/170),px*1.14))
      for(const {mat,kind,rim} of strokes){
        mat.depthTest=eye
        mat.linewidth=(kind==='walk'?width:width*1.72)+(rim?Math.min(3,width*.72):0)
      }
    }
  }
}
