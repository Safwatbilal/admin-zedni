import { cn } from '@/lib/utils'

// لوغو ZEDNi كـ SVG حي (نفس هندسة zedni-logo/final/build.py): كل حرف شرائح ورق منفصلة متل درجات الرمز،
// والـ Z هو الدرج. animate: الشرائح بتنزل وحدة ورا التانية وبتستقر (كأنو اللوغو عم ينكب قدام الطالب):
// الـ Z من تحت لفوق (درجة درجة)، وبعدين باقي الحروف بالترتيب.

const T = 9
const G = 2.5
const RX = 1.6
const GAP = 9

type Piece = { kind: 'rect'; x: number; y: number; w: number; h: number } | { kind: 'poly'; pts: [number, number][] }
const bar = (x: number, y: number, w: number, h: number): Piece => ({ kind: 'rect', x, y, w, h })
const quad = (...pts: [number, number][]): Piece => ({ kind: 'poly', pts })

// ترتيب القطع = ترتيب النزول
const LETTERS: { w: number; tilt: number; pieces: Piece[] }[] = [
  // Z: الشريحة التحتانية، 3 درجات طالعين، الشريحة الفوقانية
  {
    w: 34,
    tilt: -1,
    pieces: [bar(0, 31.5, 34, 8.5), bar(0.5, 31.5 - 1.25 - 6, 12, 6), bar(11, 31.5 - 2 * 1.25 - 12, 12, 6), bar(21.5, 31.5 - 3 * 1.25 - 18, 12, 6), bar(0, 0, 34, 8.5)],
  },
  // E
  { w: 30, tilt: 0.8, pieces: [bar(0, 0, T, 40), bar(T + G, 40 - T, 30 - T - G, T), bar(T + G, (40 - T) / 2, 18, T), bar(T + G, 0, 30 - T - G, T)] },
  // D
  { w: 32, tilt: -0.8, pieces: [bar(0, 0, T, 40), bar(T + G, 40 - T, 32 - T - G - 6, T), bar(32 - T, T + G, T, 40 - 2 * T - 2 * G), bar(T + G, 0, 32 - T - G - 6, T)] },
  // N
  { w: 44, tilt: 1, pieces: [bar(0, 0, T, 40), quad([T + G, 0], [T + G + 9.5, 0], [44 - T - G, 40], [44 - T - G - 9.5, 40]), bar(44 - T, 0, T, 40)] },
  // i صغيرة (نقطتها نقطة SYREUS، مرسومة لحالها تحت)
  { w: T, tilt: -1, pieces: [bar(0, 15, T, 25)] },
]
const WIDTH = LETTERS.reduce((s, l) => s + l.w, 0) + GAP * (LETTERS.length - 1)

// ميلان كل قطعة وهي نازلة (ثابت، مو عشوائي، حتى ما يتغيّر بكل رندر)
const SPIN = [-14, 10, -8, 12, -10, 7, -12, 9, -6, 11, -9, 8, -13, 10, -7, 12, -11]

export default function ZedniLogo({
  className,
  color = '#0D0E10',
  dot = '#FE5D2B',
  animate = false,
  delay = 0,
  dropDot = false,
  dotRing,
}: {
  className?: string
  color?: string
  dot?: string
  animate?: boolean
  delay?: number
  /** نقطة الـ i بتنزل من فوق وبتنط نطّة صغيرة لما توقع، والـ i بتنضغط تحتها وبتطلع موجة */
  dropDot?: boolean
  /** لون حلقة رفيعة حوالين النقطة (لما النقطة والخلفية نفس اللون) */
  dotRing?: string
}) {
  let x = 0
  let i = 0
  return (
    <svg viewBox={`-2 -2 ${WIDTH + 4} 44`} className={cn('overflow-visible', className)} role="img" aria-label="Zedni">
      {LETTERS.map((l, li) => {
        const g = (
          <g key={li} transform={`translate(${x} 0) rotate(${l.tilt} ${l.w / 2} 20)`} fill={color}>
            {l.pieces.map((p, pi) => {
              const n = i++
              const style = animate
                ? ({ '--d': `${delay + n * 70}ms`, '--r': `${SPIN[n % SPIN.length]}deg` } as React.CSSProperties)
                : dropDot
                  ? ({ '--d': `${delay}ms` } as React.CSSProperties)
                  : undefined
              // الـ i بتنضغط لحظة ما النقطة توقع عليها
              const cls = animate ? 'zedni-drop' : dropDot && li === LETTERS.length - 1 ? 'zedni-i-squash' : undefined
              return p.kind === 'rect' ? (
                <rect key={pi} x={p.x} y={p.y} width={p.w} height={p.h} rx={RX} className={cls} style={style} />
              ) : (
                <polygon
                  key={pi}
                  points={p.pts.map((q) => q.join(',')).join(' ')}
                  stroke={color}
                  strokeWidth={RX}
                  strokeLinejoin="round"
                  className={cls}
                  style={style}
                />
              )
            })}
          </g>
        )
        x += l.w + GAP
        return g
      })}
      {/* موجة بتطلع من محل وقعة النقطة وبتختفي */}
      {dropDot && (
        <circle
          cx={WIDTH - T / 2}
          cy={5.5}
          r={4.5}
          fill="none"
          stroke={dotRing ?? dot}
          className="zedni-dot-ripple"
          style={{ '--d': `${delay}ms` } as React.CSSProperties}
        />
      )}
      {/* نقطة SYREUS فوق الـ i (قطرها 4.5 متل نقطة SYREUS) */}
      <circle
        cx={WIDTH - T / 2}
        cy={5.5}
        r={4.5}
        fill={dot}
        stroke={dotRing}
        strokeWidth={dotRing ? 1.6 : undefined}
        className={dropDot ? 'zedni-dot-drop' : undefined}
        style={dropDot ? ({ '--d': `${delay}ms` } as React.CSSProperties) : undefined}
      />
    </svg>
  )
}
