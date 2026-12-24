const Bone = ({ from: [x1, y1], to: [x2, y2], wide }: { from: [number, number]; to: [number, number]; wide: number }) => {
  const long = Math.hypot(x2 - x1, y2 - y1)
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const w = wide / 2
  // Narrow in the shaft, with a knuckle at each end.
  const shape = `M0 ${-w * 1.7}C${w * 3} ${-w * 1.9} ${w * 3} ${-w * 0.8} ${long * 0.24} ${-w * 0.8}L${long * 0.76} ${-w * 0.8}C${long - w * 3} ${-w * 0.8} ${long - w * 3} ${-w * 1.9} ${long} ${-w * 1.7}C${long + w * 1.6} ${-w} ${long + w * 1.6} ${w} ${long} ${w * 1.7}C${long - w * 3} ${w * 1.9} ${long - w * 3} ${w * 0.8} ${long * 0.76} ${w * 0.8}L${long * 0.24} ${w * 0.8}C${w * 3} ${w * 0.8} ${w * 3} ${w * 1.9} 0 ${w * 1.7}C${-w * 1.6} ${w} ${-w * 1.6} ${-w} 0 ${-w * 1.7}Z`
  return <path d={shape} transform={`translate(${x1} ${y1}) rotate(${turn})`} />
}

const spine = Array.from({ length: 21 }, (_, index) => ({ y: 112 + index * 10, w: 9 + index * 0.55 }))
const ribs = Array.from({ length: 10 }, (_, index) => {
  const y = 142 + index * 11.5
  const out = [30, 38, 43, 46, 48, 48, 46, 42, 35, 26][index]
  return index < 7
    ? `M155 ${y}C${155 + out * 0.7} ${y - 8} ${156 + out} ${y + 6} ${153 + out} ${y + 17}C${150 + out * 0.9} ${y + 30} ${156 + out * 0.4} ${y + 33 - index * 2} 157 ${y + 24 - index * 2}`
    : `M155 ${y}C${155 + out * 0.7} ${y - 5} ${156 + out} ${y + 8} ${152 + out} ${y + 21}`
})
const fingers = [
  [[254, 338], [246, 352], [241, 366]],
  [[258, 340], [257, 362], [255, 384]],
  [[262, 340], [263, 364], [262, 389]],
  [[266, 339], [269, 361], [269, 384]],
  [[269, 336], [275, 354], [276, 372]],
] as const

const Half = () => (
  <>
    <path className="thin" d="M155 138C170 128 186 142 209 142" strokeWidth="6" />
    <path className="faint" d="M170 146L208 150L194 200C186 196 176 172 170 146Z" />
    {ribs.map((d) => (
      <path key={d} className="thin" d={d} strokeWidth="4.2" />
    ))}
    <Bone from={[215, 152]} to={[234, 238]} wide={8} />
    <Bone from={[235, 247]} to={[254, 324]} wide={5} />
    <Bone from={[242, 246]} to={[263, 322]} wide={4.6} />
    {fingers.map((joints) => (
      <g key={joints[0][0]}>
        <Bone from={[...joints[0]]} to={[...joints[1]]} wide={2.8} />
        <Bone from={[...joints[1]]} to={[...joints[2]]} wide={2.3} />
      </g>
    ))}
    <path d="M153 316C164 298 200 290 207 312C211 332 196 344 184 346C178 360 166 368 153 362L155 352C163 354 168 348 168 340C160 336 154 328 153 316Z" />
    <Bone from={[190, 344]} to={[182, 452]} wide={9} />
    <circle cx="181" cy="462" r="8" />
    <Bone from={[181, 474]} to={[180, 574]} wide={8} />
    <Bone from={[191, 476]} to={[189, 572]} wide={3.4} />
    <Bone from={[182, 586]} to={[192, 604]} wide={4} />
    <Bone from={[177, 588]} to={[182, 607]} wide={4} />
  </>
)

const body =
  'M150 14C172 14 186 32 185 58C184 76 178 92 168 101C168 118 174 126 194 131C220 137 232 152 236 178C240 210 246 240 254 268C262 294 270 314 277 338C284 356 283 380 276 392C268 400 254 400 246 388C242 372 242 356 240 338C234 312 224 282 216 252C212 236 210 226 208 216C206 246 204 266 206 288C212 312 216 336 214 372C212 412 206 440 203 474C202 506 200 540 196 574C197 590 206 602 208 612C206 622 184 622 170 616C165 604 167 590 167 574C165 536 163 504 161 474C158 434 155 404 152 372L150 368'

export const Outline = () => (
  <>
    <path d={body} />
    <path d={body} transform="matrix(-1 0 0 1 300 0)" />
  </>
)

export const Skeleton = () => (
  <>
    <path fillRule="evenodd" d="M150 20C173 20 183 38 181 58C180 70 174 74 173 82C171 96 162 104 150 104C138 104 129 96 127 82C126 74 120 70 119 58C117 38 127 20 150 20ZM137 55C130 54 127 62 131 68C137 73 145 70 145 63C145 57 142 55 137 55ZM163 55C158 55 155 57 155 63C155 70 163 73 169 68C173 62 170 54 163 55ZM150 68L145 79H155ZM138 87V91H162V87Z" />
    {spine.map(({ y, w }) => (
      <rect key={y} x={150 - w / 2} y={y} width={w} height="7.6" rx="2" />
    ))}
    <path d="M145 148H155L153 206L150 214L147 206Z" className="faint" />
    <Half />
    <g transform="matrix(-1 0 0 1 300 0)">
      <Half />
    </g>
  </>
)
