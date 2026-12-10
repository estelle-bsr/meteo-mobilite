/**
 * Writes public/THIRD_PARTY_NOTICES.txt: the licence text of every package shipped in the
 * application (production dependencies, including indirect ones). MIT, ISC and BSD licences
 * require this notice to accompany every distributed copy. Run automatically by `npm run build`.
 * Usage: node scripts/generate-notices.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUTPUT = 'public/THIRD_PARTY_NOTICES.txt'
const LICENSE_FILE = /^(licen[cs]e|copying|notice)(\.(md|txt))?$/i
const SEPARATOR = '='.repeat(78)

/**
 * Lists the folders of the production dependencies (direct and indirect).
 * @returns Absolute paths of the installed packages, the project itself excluded.
 */
function productionPackages() {
  const output = execFileSync('npm', ['ls', '--omit=dev', '--all', '--parseable'], { encoding: 'utf8' })
  return [...new Set(output.trim().split('\n'))].slice(1)
}

/**
 * Reads the name, version, licence and licence text of a package.
 * @param dir Package folder.
 * @returns The notice entry, or null for a folder without package.json.
 */
function noticeOf(dir) {
  const manifestPath = join(dir, 'package.json')
  if (!existsSync(manifestPath)) return null
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const licenseFile = readdirSync(dir).find((file) => LICENSE_FILE.test(file))
  const text = licenseFile
    ? readFileSync(join(dir, licenseFile), 'utf8').trim()
    : `Licence déclarée : ${manifest.license ?? 'inconnue'} (aucun fichier de licence fourni par le paquet).`
  return { id: `${manifest.name}@${manifest.version}`, license: manifest.license ?? 'inconnue', text }
}

const notices = productionPackages()
  .map(noticeOf)
  .filter(Boolean)
  .sort((a, b) => a.id.localeCompare(b.id))
const header = [
  'Avis de licences tierces — Météo & Mobilité',
  "Bibliothèques open source intégrées à l'application, avec le texte de leur licence.",
  `${notices.length} paquets. Fichier généré par scripts/generate-notices.mjs : ne pas modifier à la main.`,
].join('\n')
const body = notices
  .map((notice) => `${SEPARATOR}\n${notice.id} — ${notice.license}\n${SEPARATOR}\n\n${notice.text}\n`)
  .join('\n')
writeFileSync(OUTPUT, `${header}\n\n${body}`)
console.log(`${OUTPUT} : ${notices.length} paquets.`)
