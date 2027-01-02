// What Meteora uses of TerraViz's Orbit. build.mjs turns this into public/orbit-body.js
import { Vector3 } from 'three'
import { buildScene, createAnimationState, updateCharacter, startGesture } from 'terraviz/orbitCharacter/orbitScene'
import { createFlightState, featureOf, SCALE_PRESETS } from 'terraviz/orbitCharacter/orbitFlight'
// Orbit points at a place on the Earth beside it. Here that's the big globe, somewhere else every time, so aim() moves the place.
// It's in Orbit's own measure, from the middle of its body
const near = SCALE_PRESETS.close, spot = featureOf(near).sub(new Vector3().fromArray(near.earthCenter))
const aim = (x: number, y: number, z: number) => { near.earthCenter[0] = x - spot.x; near.earthCenter[1] = y - spot.y; near.earthCenter[2] = z - spot.z }
;(window as any).ORBIT = { buildScene, createAnimationState, updateCharacter, startGesture, createFlightState, aim }
