import { useRef, useState } from 'react'

// Dependency-free SVG charts that reproduce the dashboard's original look
// (dashed grid, brass line, pine bars, hover tooltip).

const W = 520
const H = 240
const PAD = { top: 12, right: 12, bottom: 28, left: 44 }

function niceMax(v) {
  if (v <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

function Frame({ data, yFormat, children, tooltip, hover, setHover, minMax = 0, whole = false }) {
  const ref = useRef(null)
  const top = Math.max(...data.map((d) => d.value), 0)
  const max = whole ? Math.max(minMax, Math.ceil(top / 4) * 4) : Math.max(minMax, niceMax(top))
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => max * t)
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const y = (v) => PAD.top + innerH - (v / max) * innerH
  const step = Math.max(1, Math.ceil(data.length / 6))

  return (
    <div className="relative" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-60 w-full" role="img" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#E4E9EE" strokeDasharray="3 3" />
            <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#5C7189">{yFormat(t)}</text>
          </g>
        ))}
        {data.map((d, i) =>
          i % step === 0 ? (
            <text key={d.label + i} x={PAD.left + (innerW / data.length) * (i + 0.5)} y={H - 8} textAnchor="middle" fontSize="11" fill="#5C7189">{d.label}</text>
          ) : null
        )}
        {children({ innerW, innerH, y })}
      </svg>
      {hover != null && data[hover] && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-lg border border-ink-100 bg-ivory-100 px-2.5 py-1.5 text-xs shadow-card dark:border-ink-600 dark:bg-ink-800"
          style={{ left: `${((PAD.left + (innerW / data.length) * (hover + 0.5)) / W) * 100}%`, top: 4 }}
        >
          <p className="font-medium text-ink-800 dark:text-ivory-100">{data[hover].label}</p>
          <p className="text-ink-500 dark:text-ivory-300">{tooltip(data[hover])}</p>
        </div>
      )}
    </div>
  )
}

function useHover() {
  return useState(null)
}

export function LineSeries({ data, color = '#B08D57', name = 'value', yFormat = (v) => Math.round(v) }) {
  const [hover, setHover] = useHover()
  return (
    <Frame data={data} yFormat={yFormat} hover={hover} setHover={setHover} minMax={4} whole tooltip={(d) => `${name}: ${d.value}`}>
      {({ innerW, innerH, y }) => {
        const slot = innerW / data.length
        const pts = data.map((d, i) => [PAD.left + slot * (i + 0.5), y(d.value)])
        return (
          <>
            <polyline fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" points={pts.map((p) => p.join(',')).join(' ')} />
            {pts.map((p, i) => (
              <g key={i}>
                <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" onMouseEnter={() => setHover(i)} />
                {hover === i && <circle cx={p[0]} cy={p[1]} r="4" fill={color} />}
              </g>
            ))}
          </>
        )
      }}
    </Frame>
  )
}

export function BarSeries({ data, color = '#1F4B43', yFormat = (v) => Math.round(v), tooltipFormat = (v) => v }) {
  const [hover, setHover] = useHover()
  return (
    <Frame data={data} yFormat={yFormat} hover={hover} setHover={setHover} tooltip={(d) => tooltipFormat(d.value)}>
      {({ innerW, innerH, y }) => {
        const slot = innerW / data.length
        const bw = Math.min(28, slot * 0.7)
        return data.map((d, i) => (
          <g key={i}>
            <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" onMouseEnter={() => setHover(i)} />
            <rect
              x={PAD.left + slot * (i + 0.5) - bw / 2}
              y={y(d.value)}
              width={bw}
              height={Math.max(0, PAD.top + innerH - y(d.value))}
              rx="4"
              fill={color}
              opacity={hover == null || hover === i ? 1 : 0.55}
            />
          </g>
        ))
      }}
    </Frame>
  )
}
