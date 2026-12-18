import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { readToken } from '../lib/theme'
import type { Point } from '../types'
import styles from './RouteMap.module.css'

export type MapPath = { id: string; points: Array<[number, number]>; colorToken: string; highlighted: boolean }
export type MapMarker = { id: string; point: Point; colorToken: string; label: string; small?: boolean }

// OpenStreetMap tiles (free, attribution required); darkened in leaflet.css.
const TILES_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '© <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>'
const MAX_ZOOM = 19
const FIT_MAX_ZOOM = 16
const FIT_PADDING_PX = 40
const ROUTE = { highlightedWeight: 6, weight: 4, highlightedOpacity: 0.95, opacity: 0.45 }
const MARKER = { radius: 10, smallRadius: 6, borderWeight: 3, tooltipOffset: -8 }

/**
 * Creates the Leaflet map once and keeps its size in sync with its container.
 * @param container Element receiving the map.
 * @returns The map, its drawing layer and a cleanup function.
 */
function createMap(container: HTMLDivElement) {
  const map = L.map(container, { zoomControl: false, attributionControl: true })
  L.tileLayer(TILES_URL, { attribution: ATTRIBUTION, maxZoom: MAX_ZOOM }).addTo(map)
  const layer = L.layerGroup().addTo(map)
  const observer = new ResizeObserver(() => map.invalidateSize())
  observer.observe(container)
  /**
   * Stops observing the container and removes the map.
   */
  const destroy = () => {
    observer.disconnect()
    map.remove()
  }
  return { map, layer, destroy }
}

/**
 * Draws the routes (highlighted one on top) and the markers, then frames them.
 * @param map Leaflet map.
 * @param layer Layer to redraw.
 * @param paths Routes.
 * @param markers Points of interest.
 */
function draw(map: L.Map, layer: L.LayerGroup, paths: MapPath[], markers: MapMarker[]) {
  layer.clearLayers()
  for (const path of [...paths].sort((first, second) => Number(first.highlighted) - Number(second.highlighted))) {
    const color = readToken(path.highlighted ? path.colorToken : '--color-route-inactive')
    const style = path.highlighted
      ? { weight: ROUTE.highlightedWeight, opacity: ROUTE.highlightedOpacity }
      : { weight: ROUTE.weight, opacity: ROUTE.opacity }
    L.polyline(path.points, { color, lineCap: 'round', ...style }).addTo(layer)
  }
  for (const marker of markers) {
    const radius = marker.small ? MARKER.smallRadius : MARKER.radius
    L.circleMarker([marker.point.latitude, marker.point.longitude], {
      radius,
      color: readToken('--color-dialog'),
      weight: MARKER.borderWeight,
      fillColor: readToken(marker.colorToken),
      fillOpacity: 1,
    })
      .bindTooltip(marker.label, { direction: 'top', offset: [0, MARKER.tooltipOffset] })
      .addTo(layer)
  }
  const bounds = L.latLngBounds([
    ...paths.flatMap((path) => path.points),
    ...markers.map((marker) => [marker.point.latitude, marker.point.longitude] as [number, number]),
  ])
  if (bounds.isValid()) map.fitBounds(bounds, { padding: [FIT_PADDING_PX, FIT_PADDING_PX], maxZoom: FIT_MAX_ZOOM })
}

/**
 * Route map. Leaflet is not a React library: it is given a div (through a ref) and driven from effects.
 * @param props Routes and markers; colours are design token names.
 * @returns The map container.
 */
export function RouteMap({ paths, markers }: { paths: MapPath[]; markers: MapMarker[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<ReturnType<typeof createMap> | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    mapRef.current = createMap(containerRef.current)
    return () => {
      mapRef.current?.destroy()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    if (mapRef.current) draw(mapRef.current.map, mapRef.current.layer, paths, markers)
  }, [paths, markers])

  return <div ref={containerRef} className={styles.map} role="img" aria-label="Carte du trajet" />
}
