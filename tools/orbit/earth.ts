// Orbit's page has its own Earth. Here the big globe is the Earth, so this stands in for it and only says where the light comes from
import * as THREE from 'three'
export function createPhotorealEarth(): any {
  const nothing = () => {}
  return { globe: new THREE.Mesh(), sunDir: new THREE.Vector3(0.4, 0.5, 0.75).normalize(), addTo: nothing, removeFrom: nothing, update: nothing, dispose: nothing }
}
