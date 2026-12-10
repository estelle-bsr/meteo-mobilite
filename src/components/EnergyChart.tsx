import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { GridPoint } from '../api/energy'
import { formatParisTime } from '../lib/energy'
import { readToken } from '../lib/theme'
import styles from './Chart.module.css'
import { axisTick, CHART_MARGIN, tooltipStyles } from './chartTheme'

const TIME_LABEL_INTERVAL = 11 // one label every three hours (readings every 15 minutes)
const AXIS_ROUNDING = 10 // g CO₂/kWh
const AXIS_HEADROOM = 5
const LINE_WIDTH = 2.5
const FILL_OPACITY = 0.25

/**
 * Rounds the top of the axis above the highest value.
 * @param max Highest value.
 * @returns Axis maximum.
 */
const axisMax = (max: number) => Math.ceil((max + AXIS_HEADROOM) / AXIS_ROUNDING) * AXIS_ROUNDING

/**
 * Carbon intensity of the French electricity over 24 hours, with the median as a dashed line.
 * @param props Grid readings (oldest first) and their median.
 * @returns The chart and a text summary for screen readers.
 */
export function EnergyChart({ points, median }: { points: GridPoint[]; median: number }) {
  const data = points.map((point) => ({ time: formatParisTime(point.time), co2: point.co2PerKwh }))
  const values = data.map((point) => point.co2)
  const color = readToken('--color-intensity-very-low')
  return (
    <div
      role="img"
      aria-label={`Intensité carbone entre ${Math.min(...values)} et ${Math.max(...values)} g de CO₂ par kWh sur 24 heures.`}
      className={styles.plot}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={CHART_MARGIN}>
          <CartesianGrid vertical={false} stroke={readToken('--color-border')} />
          <XAxis dataKey="time" interval={TIME_LABEL_INTERVAL} tick={axisTick()} tickLine={false} axisLine={false} />
          <YAxis
            domain={[0, axisMax]}
            tickFormatter={(value: number) => `${value} g`}
            tick={axisTick()}
            tickLine={false}
            axisLine={false}
          />
          <ReferenceLine y={median} stroke={readToken('--color-text-muted')} strokeDasharray="4 4" />
          <Tooltip {...tooltipStyles()} formatter={(value) => [`${value} g CO₂/kWh`, 'Intensité carbone']} />
          <Area
            type="monotone"
            dataKey="co2"
            stroke={color}
            strokeWidth={LINE_WIDTH}
            fill={color}
            fillOpacity={FILL_OPACITY}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
