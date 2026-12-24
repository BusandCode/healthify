'use client'

import { useEffect, useRef } from 'react'
import { beatPhase, push, whileSeen } from './pulse'

const CELLS = 90
const RINGS = 16
const SIDES = 40

/** Half the thickness of a real red blood cell at each distance from its middle (Evans and Fung, 1972). */
const thickness = (r: number) => 2 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.0518 + 0.50065 * r ** 2 - 0.2807 * r ** 4)

const cellShape = () => {
  const points: number[] = []
  const faces: number[] = []
  for (const side of [1, -1]) {
    const first = points.length / 6
    for (let ring = 0; ring <= RINGS; ring += 1) {
      const r = Math.sin((ring / RINGS) * (Math.PI / 2))
      const slope = r > 0.995 ? 40 : (thickness(r - 0.004 < 0 ? 0 : r - 0.004) - thickness(r + 0.004)) / 0.008
      for (let step = 0; step <= SIDES; step += 1) {
        const turn = (step / SIDES) * Math.PI * 2
        const long = Math.hypot(slope, 1)
        points.push(r * Math.cos(turn), r * Math.sin(turn), side * thickness(r), (slope * Math.cos(turn)) / long, (slope * Math.sin(turn)) / long, side / long)
        if (ring < RINGS && step < SIDES) {
          const a = first + ring * (SIDES + 1) + step
          const b = a + SIDES + 1
          faces.push(a, b, a + 1, a + 1, b, b + 1)
        }
      }
    }
  }
  return { points: new Float32Array(points), faces: new Uint16Array(faces) }
}

const vertex = `#version 300 es
in vec3 at; in vec3 normal; in vec4 seed; in vec4 spin;
uniform float travel, aspect, centre, squeeze, turn;
out vec3 facing; out vec3 place; out float far;
mat3 around(vec3 a, float t){ a=normalize(a); float s=sin(t), c=cos(t), o=1.-c;
  return mat3(o*a.x*a.x+c,o*a.x*a.y-a.z*s,o*a.z*a.x+a.y*s, o*a.x*a.y+a.z*s,o*a.y*a.y+c,o*a.y*a.z-a.x*s, o*a.z*a.x-a.y*s,o*a.y*a.z+a.x*s,o*a.z*a.z+c); }
void main(){
  float reach = 7.5*aspect + 9.;
  float x = mod(seed.x*reach + travel*(.75+.5*seed.w), reach) - reach*.5;
  vec3 middle = vec3(x, centre*5. + .9*sin(x*.32+1.) + seed.y*(1.+.12*squeeze), seed.z);
  mat3 m = around(spin.xyz, spin.w*6.28 + turn*(.4+seed.w));
  vec3 p = m*(at*vec3(1.,1.,1.+.1*squeeze))*(.62+.3*seed.w) + middle;
  facing = m*normal; place = p; far = p.z;
  float depth = 10. - p.z;
  gl_Position = vec4(p.x*2./aspect, p.y*2., (depth-6.)/(30.)*depth, depth);
}`

const fragment = `#version 300 es
precision highp float;
in vec3 facing; in vec3 place; in float far; out vec4 colour;
void main(){
  vec3 n = normalize(facing), eye = normalize(vec3(0.,0.,10.)-place), light = normalize(vec3(-.35,.85,.6));
  if(dot(n,eye)<0.) n=-n;
  float lit = max(0.,dot(n,light)), edge = pow(1.-max(0.,dot(n,eye)),2.6);
  float shine = pow(max(0.,dot(n,normalize(light+eye))),46.);
  vec3 c = mix(vec3(.45,.02,.09), vec3(.90,.13,.23), .18+.82*lit) + edge*vec3(.42,.20,.22) + shine*.42;
  float haze = smoothstep(.5,-5.5,far)*.8;
  colour = vec4(mix(c, vec3(.725,.827,.933), haze), 1.);
}`

/** Red blood cells moving past, faster on each beat. `centre` runs from -1 at the bottom to 1 at the top. */
export function BloodStream({ centre = -0.5 }: { centre?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
    // Without WebGL the coloured field behind is enough.
    if (!canvas || !gl) return

    const program = gl.createProgram()
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)
      if (!shader) return
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const attribute = (name: string, size: number, stride: number, offset: number, each: number) => {
      const at = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset)
      gl.vertexAttribDivisor(at, each)
    }
    const { points, faces } = cellShape()
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
    attribute('at', 3, 24, 0, 0)
    attribute('normal', 3, 24, 12, 0)
    const cells = Array.from({ length: CELLS }, (_, index) => {
      const turn = Math.random() * Math.PI * 2
      const out = Math.sqrt(Math.random())
      return [(index + Math.random()) / CELLS, Math.sin(turn) * out * 2, Math.cos(turn) * out * 3.6 - 1.6, Math.random(), Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5, Math.random()]
    }).flat()
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cells), gl.STATIC_DRAW)
    attribute('seed', 4, 32, 0, 1)
    attribute('spin', 4, 32, 16, 1)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW)
    gl.enable(gl.DEPTH_TEST)

    const uniform = Object.fromEntries(['travel', 'aspect', 'centre', 'squeeze', 'turn'].map((name) => [name, gl.getUniformLocation(program, name)]))
    let travel = 4
    let turn = 0
    return whileSeen(canvas, (now, passed) => {
      const scale = Math.min(window.devicePixelRatio, 1.75)
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
      const squeeze = push(beatPhase(now))
      travel += passed * (0.55 + 5 * squeeze)
      turn += passed * (0.35 + 1.6 * squeeze)
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(uniform.travel, travel)
      gl.uniform1f(uniform.turn, turn)
      gl.uniform1f(uniform.squeeze, squeeze)
      gl.uniform1f(uniform.centre, centre)
      gl.uniform1f(uniform.aspect, width / Math.max(1, height))
      gl.drawElementsInstanced(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0, CELLS)
    })
  }, [centre])

  return <canvas ref={ref} aria-hidden />
}
