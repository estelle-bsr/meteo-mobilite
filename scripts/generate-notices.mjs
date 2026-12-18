/**
 * Writes public/THIRD_PARTY_NOTICES.txt: the licence text of every package shipped in the
 * application (production dependencies, including indirect ones). MIT, ISC and BSD licences
 * require this notice to accompany every distributed copy. The bundled fonts (src/assets/fonts, SIL Open
 * Font License) are added too. Run automatically by `npm run build`.
 * Usage: node scripts/generate-notices.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUTPUT = 'public/THIRD_PARTY_NOTICES.txt'
const LICENSE_FILE = /^(licen[cs]e|copying|notice)(\.(md|txt))?$/i
const SEPARATOR = '='.repeat(78)
const FONTS_DIR = 'src/assets/fonts'
const FONT_LICENSE = /^(.+)-OFL\.txt$/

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

/**
 * Reads the licences of the fonts bundled in the application.
 * @returns One notice entry per font family.
 */
function fontNotices() {
  return readdirSync(FONTS_DIR)
    .map((file) => FONT_LICENSE.exec(file))
    .filter(Boolean)
    .map(([file, family]) => ({
      id: `Police ${family}`,
      license: 'OFL-1.1',
      text: readFileSync(join(FONTS_DIR, file), 'utf8').trim(),
    }))
}

const notices = [...productionPackages().map(noticeOf).filter(Boolean), ...fontNotices()].sort((first, second) =>
  first.id.localeCompare(second.id),
)
const header = [
  'Avis de licences tierces — Météo & Mobilité',
  "Bibliothèques et polices open source intégrées à l'application, avec le texte de leur licence.",
  `${notices.length} paquets et polices. Fichier généré par scripts/generate-notices.mjs : ne pas modifier à la main.`,
].join('\n')
const body = notices
  .map((notice) => `${SEPARATOR}\n${notice.id} — ${notice.license}\n${SEPARATOR}\n\n${notice.text}\n`)
  .join('\n')
writeFileSync(OUTPUT, `${header}\n\n${body}`)
console.log(`${OUTPUT} : ${notices.length} paquets et polices.`)
