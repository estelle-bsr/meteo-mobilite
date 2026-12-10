/*
 * Legal content shown in the "Sources & licence" dialog and in CREDITS.md.
 * A test (credits.test.ts) checks that every dependency of the project is listed.
 */

export const AUTHOR = 'Estelle BOISSERIE'
export const COPYRIGHT_YEAR = 2026
export const LICENSE_NAME = 'PolyForm Noncommercial 1.0.0'
export const LICENSE_URL = 'https://polyformproject.org/licenses/noncommercial/1.0.0'
export const REPOSITORY_ISSUES = 'la page « Issues » du dépôt GitHub du projet'
export const GITHUB_PAGES_HOST = 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis'

export type Library = { name: string; license: string; url: string; usage: string; dev?: boolean }
export type DataSource = { name: string; provides: string; terms: string; url: string }

export const LIBRARIES: Library[] = [
  { name: 'react', license: 'MIT', url: 'https://react.dev', usage: 'Interface' },
  { name: 'react-dom', license: 'MIT', url: 'https://react.dev', usage: 'Rendu dans le navigateur' },
  {
    name: '@tanstack/react-query',
    license: 'MIT',
    url: 'https://tanstack.com/query',
    usage: 'Récupération et cache des données',
  },
  { name: 'recharts', license: 'MIT', url: 'https://recharts.org', usage: 'Graphiques' },
  { name: 'leaflet', license: 'BSD-2-Clause', url: 'https://leafletjs.com', usage: "Carte d'itinéraire" },
  { name: 'lucide-react', license: 'ISC', url: 'https://lucide.dev', usage: 'Icônes' },
  { name: 'uqr', license: 'MIT', url: 'https://github.com/unjs/uqr', usage: 'QR codes' },
  { name: 'vite', license: 'MIT', url: 'https://vite.dev', usage: 'Serveur de développement et build', dev: true },
  {
    name: '@vitejs/plugin-react',
    license: 'MIT',
    url: 'https://github.com/vitejs/vite-plugin-react',
    usage: 'Intégration de React à Vite',
    dev: true,
  },
  { name: 'typescript', license: 'Apache-2.0', url: 'https://www.typescriptlang.org', usage: 'Typage', dev: true },
  { name: 'vitest', license: 'MIT', url: 'https://vitest.dev', usage: 'Tests', dev: true },
  {
    name: 'jsdom',
    license: 'MIT',
    url: 'https://github.com/jsdom/jsdom',
    usage: 'Navigateur simulé pour les tests',
    dev: true,
  },
  {
    name: '@testing-library/react',
    license: 'MIT',
    url: 'https://testing-library.com',
    usage: 'Tests de composants',
    dev: true,
  },
  {
    name: '@testing-library/user-event',
    license: 'MIT',
    url: 'https://testing-library.com',
    usage: 'Simulation des interactions',
    dev: true,
  },
  {
    name: '@testing-library/jest-dom',
    license: 'MIT',
    url: 'https://testing-library.com',
    usage: 'Assertions sur le DOM',
    dev: true,
  },
  { name: 'oxlint', license: 'MIT', url: 'https://oxc.rs', usage: 'Analyse statique', dev: true },
  { name: 'knip', license: 'ISC', url: 'https://knip.dev', usage: 'Détection du code mort', dev: true },
  { name: 'prettier', license: 'MIT', url: 'https://prettier.io', usage: 'Formatage du code', dev: true },
  {
    name: '@types/react',
    license: 'MIT',
    url: 'https://github.com/DefinitelyTyped/DefinitelyTyped',
    usage: 'Types',
    dev: true,
  },
  {
    name: '@types/react-dom',
    license: 'MIT',
    url: 'https://github.com/DefinitelyTyped/DefinitelyTyped',
    usage: 'Types',
    dev: true,
  },
  {
    name: '@types/leaflet',
    license: 'MIT',
    url: 'https://github.com/DefinitelyTyped/DefinitelyTyped',
    usage: 'Types',
    dev: true,
  },
  {
    name: '@types/node',
    license: 'MIT',
    url: 'https://github.com/DefinitelyTyped/DefinitelyTyped',
    usage: 'Types',
    dev: true,
  },
]

export const DATA_SOURCES: DataSource[] = [
  {
    name: 'Open-Meteo',
    provides: 'Prévisions, recherche de villes, qualité de l’air, pollen',
    terms: 'Données CC BY 4.0 ; API gratuite réservée à un usage non commercial',
    url: 'https://open-meteo.com',
  },
  {
    name: 'API Adresse (Base Adresse Nationale)',
    provides: 'Recherche d’adresses en France',
    terms: 'Licence Ouverte Etalab 2.0',
    url: 'https://adresse.data.gouv.fr',
  },
  {
    name: 'OSRM – serveurs FOSSGIS',
    provides: 'Calcul des itinéraires',
    terms: 'Données © contributeurs OpenStreetMap (ODbL) ; politique d’usage FOSSGIS',
    url: 'https://routing.openstreetmap.de',
  },
  {
    name: 'OpenStreetMap',
    provides: 'Fond de carte',
    terms: '© contributeurs OpenStreetMap, ODbL ; politique d’usage des tuiles',
    url: 'https://www.openstreetmap.org/copyright',
  },
  {
    name: 'CityBikes',
    provides: 'Stations de vélos en libre-service',
    terms: 'API publique ; données issues des opérateurs de chaque réseau',
    url: 'https://citybik.es',
  },
  {
    name: 'IGN Admin Express, via france-geojson',
    provides: 'Contours des régions',
    terms: 'Licence Ouverte Etalab',
    url: 'https://github.com/gregoiredavid/france-geojson',
  },
  {
    name: 'RTE éCO2mix, via ODRÉ',
    provides: 'Intensité carbone et mix de l’électricité en France',
    terms: 'Licence Ouverte Etalab 2.0',
    url: 'https://odre.opendatasoft.com/explore/dataset/eco2mix-national-tr',
  },
  {
    name: 'franceinfo (France Télévisions)',
    provides: 'Titres d’actualité',
    terms: 'Flux RSS public ; seuls les titres sont repris, avec un lien vers l’article d’origine',
    url: 'https://www.franceinfo.fr',
  },
  {
    name: 'Banque centrale européenne, via Frankfurter',
    provides: 'Taux de change de référence',
    terms: 'Réutilisation autorisée avec citation de la source',
    url: 'https://frankfurter.dev',
  },
  {
    name: 'CoinGecko',
    provides: 'Cours des cryptomonnaies',
    terms: 'API publique, attribution obligatoire',
    url: 'https://www.coingecko.com',
  },
  {
    name: 'Calendrier des jours fériés (api.gouv.fr)',
    provides: 'Jours fériés en métropole',
    terms: 'Licence Ouverte Etalab',
    url: 'https://calendrier.api.gouv.fr',
  },
  {
    name: 'Éducation nationale – calendrier scolaire',
    provides: 'Vacances scolaires par zone',
    terms: 'Licence Ouverte Etalab 2.0',
    url: 'https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire',
  },
  {
    name: 'ADEME – Impact CO₂',
    provides: 'Facteurs d’émission des transports',
    terms: 'Données publiques citées',
    url: 'https://impactco2.fr',
  },
]
