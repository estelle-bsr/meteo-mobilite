import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { HourlyPoint } from '../api/forecast'
import { useUnits } from '../context/units'
import { formatHour } from '../lib/format'
import { readToken } from '../lib/theme'
import { convertTemperature } from '../lib/units'
import styles from './Chart.module.css'
import { axisTick, CHART_MARGIN, tooltipStyles } from './chartTheme'

const HOUR_LABEL_INTERVAL = 2 // one hour label out of three
const AXIS_TICK_COUNT = 5
const RAIN_AXIS_MAX = 100
const RAIN_BAR_MAX_WIDTH = 18
const RAIN_BAR_OPACITY = 0.45
const LINE_WIDTH = 3

/**
 * Integer temperature axis with evenly spaced ticks around the data.
 * @param temperatures Displayed temperatures.
 * @returns Tick values.
 */
function temperatureTicks(temperatures: number[]): number[] {
  const low = Math.floor(Math.min(...temperatures)) - 1
  const step = Math.max(1, Math.ceil((Math.ceil(Math.max(...temperatures)) + 1 - low) / (AXIS_TICK_COUNT - 1)))
  return Array.from({ length: AXIS_TICK_COUNT }, (_, i) => low + i * step)
}

type ChartRow = { hour: string; temperature: number; rain: number }

/**
 * Formats a tooltip value according to its series.
 * @param value Raw value.
 * @param name Series name.
 * @returns Formatted value and series label.
 */
const formatTooltip = (value: unknown, name: unknown) =>
  name === 'temperature' ? [`${Math.round(Number(value))}°`, 'Température'] : [`${value} %`, 'Risque de pluie']

/**
 * The Recharts plot itself: rain bars and temperature line.
 * @param props Chart rows and temperature ticks.
 * @returns The responsive chart.
 */
function HourlyPlot({ data, ticks }: { data: ChartRow[]; ticks: number[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={CHART_MARGIN}>
        <CartesianGrid vertical={false} stroke={readToken('--color-border')} />
        <XAxis dataKey="hour" interval={HOUR_LABEL_INTERVAL} tick={axisTick()} tickLine={false} axisLine={false} />
        <YAxis
          yAxisId="temperature"
          domain={[ticks[0], ticks[ticks.length - 1]]}
          ticks={ticks}
          tickFormatter={(value: number) => `${value}°`}
          tick={axisTick()}
          tickLine={false}
          axisLine={false}
        />
        <YAxis yAxisId="rain" orientation="right" domain={[0, RAIN_AXIS_MAX]} hide />
        <Tooltip {...tooltipStyles()} formatter={formatTooltip} />
        <Bar
          yAxisId="rain"
          dataKey="rain"
          fill={readToken('--color-rain')}
          fillOpacity={RAIN_BAR_OPACITY}
          maxBarSize={RAIN_BAR_MAX_WIDTH}
          isAnimationActive={false}
        />
        <Line
          yAxisId="temperature"
          type="monotone"
          dataKey="temperature"
          stroke={readToken('--color-temperature')}
          strokeWidth={LINE_WIDTH}
          dot={false}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

/**
 * Temperature and rain probability over the next 24 hours.
 * @param props Hourly forecast.
 * @returns The chart with its legend and a text summary for screen readers.
 */
export function HourlyChart({ hourly }: { hourly: HourlyPoint[] }) {
  const units = useUnits()
  const data = hourly.map((point) => ({
    hour: formatHour(point.time),
    temperature: convertTemperature(point.temperature, units),
    rain: point.precipitationProbability,
  }))
  const temperatures = data.map((point) => point.temperature)
  const rainMax = Math.max(...data.map((point) => point.rain))
  const summary = `Température entre ${Math.round(Math.min(...temperatures))}° et ${Math.round(Math.max(...temperatures))}°, pluie jusqu'à ${rainMax} %.`
  return (
    <div className={styles.root}>
      <div className={styles.legend} aria-hidden>
        <span className={styles.legendItem}>
          <span className={styles.swatchLine} /> Température
        </span>
        <span className={styles.legendItem}>
          <span className={styles.swatchBar} /> Risque de pluie
        </span>
      </div>
      <div role="img" aria-label={`Prévisions des 24 prochaines heures. ${summary}`} className={styles.plot}>
        <HourlyPlot data={data} ticks={temperatureTicks(temperatures)} />
      </div>
    </div>
  )
}
