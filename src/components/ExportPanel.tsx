import { ExternalLink, Smartphone } from 'lucide-react'
import { googleMapsUrl, openStreetMapUrl, wazeUrl } from '../lib/mapLinks'
import { MODE_LABELS, type TravelMode } from '../lib/travel'
import type { Trip } from '../types'
import styles from './ExportPanel.module.css'
import { Panel } from './Panel'
import { QrCode } from './QrCode'

/**
 * Navigation apps able to open the trip with this mode (Waze only drives).
 * @param trip Trip ends.
 * @param mode Travel mode.
 * @returns Link labels and URLs.
 */
function appLinks(trip: Trip, mode: TravelMode): Array<{ label: string; url: string }> {
  const links = [
    { label: 'Google Maps', url: googleMapsUrl(trip.from, trip.to, mode) },
    { label: 'OpenStreetMap', url: openStreetMapUrl(trip.from, trip.to, mode) },
  ]
  return mode === 'car' ? [...links, { label: 'Waze', url: wazeUrl(trip.to) }] : links
}

/**
 * "Take the route with you": QR code to scan and links to navigation apps.
 * @param props Trip and shown mode.
 * @returns The panel.
 */
export function ExportPanel({ trip, mode }: { trip: Trip; mode: TravelMode }) {
  const links = appLinks(trip, mode)
  const modeLabel = MODE_LABELS[mode].toLowerCase()
  return (
    <Panel title="Emporter l'itinéraire" icon={<Smartphone aria-hidden />} className={styles.panel}>
      <div className={styles.content}>
        <QrCode
          value={links[0].url}
          label={`QR code : itinéraire ${modeLabel} dans Google Maps`}
          className={styles.qr}
        />
        <div className={styles.texts}>
          <p className={styles.hint}>
            Scannez pour ouvrir le trajet <strong>{modeLabel}</strong> sur votre téléphone.
          </p>
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  {link.label}
                  <ExternalLink aria-hidden />
                  <span className={styles.visuallyHidden}>(nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  )
}
