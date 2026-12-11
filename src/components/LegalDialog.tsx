import { ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  AUTHOR,
  CONTACT_URL,
  COPYRIGHT_YEAR,
  DATA_SOURCES,
  GITHUB_PAGES_HOST,
  LIBRARIES,
  LICENSE_NAME,
  LICENSE_URL,
} from '../legal/credits'
import { SECOND_MS } from '../lib/time'
import styles from './LegalDialog.module.css'
import { Modal } from './Modal'

/**
 * Link opening in a new tab, announced as such to screen readers.
 * @param props Target URL and link text.
 * @returns The link.
 */
function ExternalLinkText({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
      {children}
      <ExternalLink aria-hidden />
      <span className={styles.visuallyHidden}>(nouvel onglet)</span>
    </a>
  )
}

/**
 * Titled section of the dialog.
 * @param props Title and content.
 * @returns The section.
 */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className={styles.heading}>{title}</h3>
      {children}
    </section>
  )
}

/**
 * Licence of the application.
 * @returns The section.
 */
function LicenseSection() {
  return (
    <Section title="Licence">
      <p>
        © {COPYRIGHT_YEAR} {AUTHOR}. Code distribué sous licence{' '}
        <ExternalLinkText href={LICENSE_URL}>{LICENSE_NAME}</ExternalLinkText>.
      </p>
      <ul className={styles.bullets}>
        <li>
          Autorisé : consulter, tester, étudier et modifier le code pour un usage personnel, pédagogique ou de
          recherche.
        </li>
        <li>
          Interdit : tout usage commercial, y compris l'installation dans une entreprise, sans accord écrit de {AUTHOR}.
        </li>
        <li>Obligatoire : conserver la mention de copyright et la licence dans toute copie.</li>
      </ul>
    </Section>
  )
}

/**
 * Privacy notice (GDPR).
 * @param props Inactivity delay after which visitor input is erased.
 * @returns The section.
 */
function PrivacySection({ idleMs }: { idleMs: number }) {
  return (
    <Section title="Confidentialité (RGPD)">
      <ul className={styles.bullets}>
        <li>Aucun compte, aucun cookie, aucune mesure d'audience, aucun stockage dans le navigateur.</li>
        <li>
          Ce que vous saisissez (ville, adresses) est envoyé uniquement au service de recherche ou d'itinéraire
          concerné, gardé en mémoire puis effacé après {idleMs / SECOND_MS} secondes d'inactivité.
        </li>
        <li>
          Les services de données ci-dessous sont contactés directement par l'appareil : ils reçoivent son adresse IP,
          comme pour toute page web.
        </li>
        <li>
          Les liens et QR codes ouvrent des services tiers (Google Maps, franceinfo…), soumis à leurs propres règles.
        </li>
        <li>L'éditeur ne conserve aucune donnée. Vous pouvez adresser une réclamation à la CNIL (cnil.fr).</li>
      </ul>
    </Section>
  )
}

/**
 * Legal notice (French LCEN law).
 * @returns The section.
 */
function LegalNoticeSection() {
  return (
    <Section title="Mentions légales">
      <ul className={styles.bullets}>
        <li>
          Éditeur : {AUTHOR}, projet personnel non commercial. Contact :{' '}
          <ExternalLinkText href={CONTACT_URL}>LinkedIn</ExternalLinkText>.
        </li>
        <li>Hébergement de la démonstration (GitHub Pages) : {GITHUB_PAGES_HOST}.</li>
        <li>
          Les informations sont fournies à titre indicatif, sans garantie d'exactitude ni de disponibilité ; les cours
          ne sont pas un conseil en investissement.
        </li>
        <li>
          Google Maps, Waze, OpenStreetMap et franceinfo sont des marques de leurs propriétaires ; l'application ne
          propose que des liens.
        </li>
      </ul>
    </Section>
  )
}

/**
 * Data sources and their terms.
 * @returns The section.
 */
function SourcesSection() {
  return (
    <Section title="Sources de données">
      <ul className={styles.sources}>
        {DATA_SOURCES.map((source) => (
          <li key={source.name}>
            <ExternalLinkText href={source.url}>{source.name}</ExternalLinkText>
            <span className={styles.muted}> · {source.provides}</span>
            <span className={styles.terms}>{source.terms}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/**
 * Open-source libraries and their licences.
 * @returns The section.
 */
function LibrariesSection() {
  return (
    <Section title="Bibliothèques open source">
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Bibliothèque</th>
            <th>Licence</th>
            <th>Utilisation</th>
          </tr>
        </thead>
        <tbody>
          {LIBRARIES.map((library) => (
            <tr key={library.name}>
              <td>
                <ExternalLinkText href={library.url}>{library.name}</ExternalLinkText>
              </td>
              <td>{library.license}</td>
              <td className={styles.muted}>{library.dev ? `${library.usage} (développement)` : library.usage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}

/**
 * "Sources & licence" dialog.
 * @param props Inactivity delay (for the privacy notice) and close callback.
 * @returns The dialog.
 */
export function LegalDialog({ idleMs, onClose }: { idleMs: number; onClose: () => void }) {
  return (
    <Modal title="Sources & licence" onClose={onClose} wide>
      <div className={styles.content}>
        <LicenseSection />
        <PrivacySection idleMs={idleMs} />
        <LegalNoticeSection />
        <SourcesSection />
        <LibrariesSection />
      </div>
    </Modal>
  )
}
