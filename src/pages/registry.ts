/* Every page of the kiosk, with its tab label and icon. Display order comes from the configuration. */
import { Building2, CandlestickChart, CloudSun, Columns3, Newspaper, Route, Shirt, Zap } from 'lucide-react'
import { lazy } from 'react'
import type { PageInfo } from '../components/PageNav'
import type { PageId } from '../lib/kioskConfig'

export const PAGE_INFO: Record<PageId, PageInfo> = {
  weather: { id: 'weather', label: 'Météo', icon: CloudSun },
  outfit: { id: 'outfit', label: 'Tenue', icon: Shirt },
  trip: { id: 'trip', label: 'Itinéraire', icon: Route },
  energy: { id: 'energy', label: 'Électricité', icon: Zap },
  info: { id: 'info', label: 'Infos', icon: Building2 },
  compare: { id: 'compare', label: 'Comparer', icon: Columns3 },
  news: { id: 'news', label: 'Actualités', icon: Newspaper },
  markets: { id: 'markets', label: 'Marchés', icon: CandlestickChart },
}

// Only the weather page is part of the initial download; the others (and their libraries:
// map, region data, charts) are loaded on demand, which speeds up the first display.
/** Outfit page, loaded on demand. */
export const OutfitPage = lazy(() => import('./OutfitPage').then((module) => ({ default: module.OutfitPage })))
/** Trip page (includes the map library), loaded on demand. */
export const TripPage = lazy(() => import('./TripPage').then((module) => ({ default: module.TripPage })))
/** Electricity page, loaded on demand. */
export const EnergyPage = lazy(() => import('./EnergyPage').then((module) => ({ default: module.EnergyPage })))
/** Company information page, loaded on demand. */
export const InfoPage = lazy(() => import('./InfoPage').then((module) => ({ default: module.InfoPage })))
/** Compare page (includes the region contours), loaded on demand. */
export const ComparePage = lazy(() => import('./ComparePage').then((module) => ({ default: module.ComparePage })))
/** News page, loaded on demand. */
export const NewsPage = lazy(() => import('./NewsPage').then((module) => ({ default: module.NewsPage })))
/** Markets page, loaded on demand. */
export const MarketsPage = lazy(() => import('./MarketsPage').then((module) => ({ default: module.MarketsPage })))
