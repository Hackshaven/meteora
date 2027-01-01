// What Meteora uses of TerraViz's Orbit. build.mjs turns this into public/orbit-body.js
import { buildScene, createAnimationState, updateCharacter, startGesture } from 'terraviz/orbitCharacter/orbitScene'
import { createFlightState } from 'terraviz/orbitCharacter/orbitFlight'
;(window as any).ORBIT = { buildScene, createAnimationState, updateCharacter, startGesture, createFlightState }
