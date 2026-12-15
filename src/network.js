import {campus as boundary} from './footprints.js'
import {grade,inside,routeLines} from './land.js'
import {courtPose} from './manhae.js'
import {fieldPose} from './stadium.js'
import {alleyCorridors,plazaLevel} from './alley.js'

// The custom plazas and bridges have their own heights above the terrain.
// Their crossings with lower streets must not become shortcuts through a deck.
export function network(){
  // Trim the two approaches that continue to the edge of the diorama
  // (eastern access road and the trail into Namsan).
  const lines=[]
  for(const {kind,points} of routeLines){
    const segment=points.filter(([x,,z])=>(x<=285&&(x>=35||z<=145))||inside(x,z,boundary))
    if(segment.length>=2)lines.push({kind,points:segment})
  }
  const add=(points,kind='walk')=>lines.push({kind,points})
  const link=(pts,kind)=>add(pts.map(([x,z,h])=>[x,h??grade(x,z)+.26,z]),kind)

  // Eight arms of Paljeongdo, with both circular walks around the monuments.
  const plaza=pts=>add(pts.map(([x,z])=>[x,15.4,z]))
  const centre=[13,-8]
  for(const s of [-1,1]){
    const z=-8+18*s
    plaza(Array.from({length:49},(_,j)=>[13+9*Math.sin(j*Math.PI/24),z+9*Math.cos(j*Math.PI/24)]))
    plaza([centre,[13,z-9*s]])
  }
  plaza([[-22.6,-8],centre,[55.6,-8]])
  plaza([[13,-35],[13,-47.3]])
  plaza([[13,19],[12.6,28.4],[13,38.7],[13,47.4]])
  for(const tip of [[-21.8,-46.9],[50.5,-42.5],[-23.4,28.1],[44.6,28.6]])plaza([centre,tip])
  plaza([[-36.8,36.2],[-27,38.7],[13,38.7],[58,38.7],[66.2,34.3]])

  // The library walk, the stair by the waterfall and the elevated Wonheung link.
  const [[walk,levels],[stairs,heights]]=alleyCorridors
  add(walk.map(([x,z],i)=>[x,levels[i]+.05,z]))
  const Y=plazaLevel
  link([[-85.4,21.6,Y],[-100,23.25,Y],[-110.3,24.2,Y]])
  link([[-100,23.25,Y],[-100,3.05,Y]])
  link([[-81,8],[-79.5,12.5,6.45],...stairs.map((p,i)=>[...p,heights[i]]),
    [-62.9,16.6,heights[1]],[-62.9,22.4,heights[1]]])
  link([[-97, -37],[-81,-37]])
  // The street segment serving the two bays below Namsan.
  link([[-193.8,12.8],[-205.37,29.37],[-209.45,35.22]],'road')
  link([[-205.37,29.37],[-195.64,31.22,-14.35],[-189.08,35.8,-14.35]])
  link([[-209.45,35.22],[-199.6,36.9,-14.35],[-194.2,40.7,-14.35]],'road')
  // Connect short landings across the paved aprons. Go around the west
  // end of Hakrim Hall, never straight through its two wings.
  link([[-116.9,-234.1],[-133.8,-230],[-133.8,-201],[-133.8,-193.75]])
  link([[74.5,91.9],[80.8,89.3]])
  link([[-33,75],[-36.7,75]])
  link([[-22,88],[-18.8,88,18.83]])
  link([[-23.8,142.1],[-19,141.6]])
  link([[-87,12.3],[-88.5,8.4]])
  link([[-47,-99.4],[-49,-104]])
  link([[-36.7,23.4],[-37,23.2,15.05]])
  link([[-54,22.7,14.64],[-54,30,14.85]])
  link([[-110.3,24.2,Y],[-108.2,20.3,Y]])
  link([[15.6,82.8],[15,83,16.9]])
  link([[124,62],[123,58.6]])
  // South and west upper concourse of the stadium. Manhae's three
  // stair aisles lead to the edge of the open court, clear of the stage.
  function place([x,z,a],u,v,y){
    return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),y]
  }
  const stands=[place(fieldPose,-60.2,-39,15),place(fieldPose,-60.2,32,15)]
  for(let j=1;j<=16;j++){
    const a=Math.PI*j/32
    stands.push(place(fieldPose,-47.2-13*Math.cos(a),32+13*Math.sin(a),15))
  }
  link([[60.3,121.8],...stands,place(fieldPose,50.2,45,15)])
  const court=[]
  for(let j=-23;j<=23;j++){
    const a=.0205*j,at=(r,y)=>place(courtPose,r*Math.sin(a),40-r*Math.cos(a),y)
    court.push(at(53,2.1))
    if(j%23===0)link([at(53,2.1),at(54.8,2.1),at(63.25,6)])
  }
  link([[-69,-106],place(courtPose,32,1,2.1),...court.slice().reverse(),place(courtPose,-34,2,2.1)])
  return lines
}
