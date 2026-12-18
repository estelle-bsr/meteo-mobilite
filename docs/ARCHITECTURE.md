# Architecture

Document de passation technique : comment l'application est construite, comment circulent les données et comment la faire évoluer. Pour les règles visuelles, voir [CHARTE-GRAPHIQUE.md](CHARTE-GRAPHIQUE.md) ; pour les conventions de code, voir [CONTRIBUTING.md](../CONTRIBUTING.md).

## Vue d'ensemble

Une application web statique d'une seule page (ni serveur applicatif, ni base de données). Le navigateur appelle directement des API publiques ; tout ce qui est propre à une entreprise se trouve dans `public/kiosk.config.json`.

| Besoin                     | Choix                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Interface                  | React 19 + TypeScript (mode strict)                                                                                 |
| Build et développement     | Vite ; les pages et les bibliothèques lourdes sont chargées à la demande                                            |
| Données distantes          | TanStack Query : cache, nouvelles tentatives, annulation, actualisation périodique, affichage des données anciennes |
| Styles                     | CSS Modules, un fichier par composant ; tokens de design dans `src/styles/tokens.css`                               |
| Graphiques, carte, QR code | Recharts, Leaflet, uqr                                                                                              |
| Qualité                    | Vitest + Testing Library, oxlint, Prettier, knip, `scripts/check-docs.mjs`                                          |

## Organisation des dossiers

```
public/
  kiosk.config.json         Configuration de l'entreprise (validée à l'exécution)
  THIRD_PARTY_NOTICES.txt   Licences des bibliothèques livrées (générées au build)
scripts/
  build-france-map.mjs      Génère src/data/franceRegions.ts (npm run build:map)
  generate-notices.mjs      Génère THIRD_PARTY_NOTICES.txt (lancé par npm run build)
  check-docs.mjs            Échoue si une fonction nommée n'a pas de JSDoc (npm run lint:docs)
src/
  main.tsx                  Point d'entrée : client de requêtes, détection de la disposition, styles globaux
  App.tsx                   Structure : barre du haut, page courante, navigation du bas, fenêtres
  api/                      Un module par service distant + http.ts (délai maximal, erreurs, mode démo)
  lib/                      Logique métier pure, sans React : trajets, écologie, tenue, électricité, calendrier…
  hooks/                    Hooks React : requêtes, session, défilement, interactions borne, mode nuit…
  pages/                    Les huit pages, chacune avec son CSS Module et ses zones de grille nommées
  components/               Composants d'interface réutilisables, chacun avec son CSS Module
  styles/                   tokens.css (tokens de design), fonts.css, base.css, leaflet.css, shared.module.css
  legal/                    Crédits affichés dans l'application (comparés à package.json par un test)
  demo/                     État du mode démo (lenteur, erreurs, coupure réseau simulées)
  data/                     Contours des régions, générés
  assets/icons/             Icônes SVG sur mesure
  assets/fonts/             Polices Inter et Outfit (WOFF2) et leur licence OFL
docs/                       Documentation utilisateur, installation, juridique et technique
```

## Couches

Les dépendances vont uniquement vers le bas : une couche n'importe jamais une couche supérieure.

```mermaid
flowchart TD
  App[App.tsx] --> Pages[pages/]
  Pages --> Components[components/]
  Pages --> Hooks[hooks/]
  Components --> Hooks
  Hooks --> Api[api/]
  Hooks --> Lib[lib/]
  Api --> Lib
  Components --> Lib
```

- **`lib/`** contient toutes les règles du produit (classement des trajets, CO₂, tenue, pollen, conseils sur l'électricité, calendrier, lecture de la configuration). Fonctions pures, entièrement testées, sans React ni réseau.
- **`api/`** convertit les réponses brutes des API en types de l'application (`temperature_2m` → `temperature`, champs RTE en français → clés en anglais). Les composants n'appellent jamais `fetch`.
- **`hooks/queries.ts`** déclare chaque requête une seule fois (`forecastQuery`, `airQualityQuery`…). Deux composants qui demandent les mêmes données partagent une seule requête et une seule entrée de cache.

## Fonctionnement à l'exécution

```mermaid
sequenceDiagram
  participant V as Visiteur
  participant K as useKiosk
  participant R as useRotation
  participant S as useSession
  V->>K: touche l'écran
  K->>R: notifyInteraction()
  R-->>K: en pause
  V->>S: change de ville, saisit une adresse
  Note over R: 30 s sans interaction
  R->>K: onIdle()
  K->>S: reset()
  Note over S: retour aux valeurs de kiosk.config.json
```

- **Défilement** (`hooks/useRotation.ts`) : les pages changent toutes les `?duration=` secondes (20 par défaut). Toute interaction met le cycle en pause ; il reprend après 30 s d'inactivité, puis `onIdle` efface la session du visiteur.
- **Session** (`hooks/useSession.ts`) : les changements du visiteur (ville, villes comparées, unités, trajet, priorité) sont gardés en mémoire par-dessus les valeurs configurées. Rien n'est jamais conservé dans le navigateur (RGPD dès la conception).
- **Configuration** (`lib/kioskConfig.ts`) : `kiosk.config.json` est téléchargé puis relu toutes les 10 minutes, et validé champ par champ ; une valeur invalide est remplacée par la valeur par défaut.
- **Données anciennes** : `components/QueryContent.tsx` préfère toujours des données, même anciennes, à une erreur ; `components/Freshness.tsx` affiche leur âge ou « Non actualisé ».
- **Disposition** : `lib/layout.ts` pose `html[data-layout="kiosk"]` sur les grands écrans en paysage. Le CSS adapte alors la taille de police de base à l'écran et place les pages dans leurs zones de grille nommées ; sinon, les sections s'empilent.
- **Mode nuit** : entre le coucher et le lever du soleil dans la ville affichée (`lib/night.ts`), un voile assombrit l'écran et le défilement ralentit.
- **Mode démo** (`demo/demoStore.ts`) : chaque requête passe par `api/http.ts`, qui peut ajouter un délai, échouer ou simuler une coupure réseau.

## Sources de données

| Module              | Service                                                        | Actualisation                 |
| ------------------- | -------------------------------------------------------------- | ----------------------------- |
| `api/forecast.ts`   | Prévisions Open-Meteo (dont la pluie au quart d'heure)         | 15 min                        |
| `api/airQuality.ts` | Qualité de l'air et pollen Open-Meteo                          | 30 min                        |
| `api/geocoding.ts`  | Géocodage Open-Meteo                                           | à chaque recherche            |
| `api/addresses.ts`  | API Adresse (France)                                           | à chaque recherche            |
| `api/routing.ts`    | OSRM, serveurs FOSSGIS                                         | à chaque changement de trajet |
| `api/citybikes.ts`  | CityBikes                                                      | stations toutes les 2 min     |
| `api/energy.ts`     | RTE éCO2mix (ODRÉ)                                             | 15 min                        |
| `api/news.ts`       | Flux RSS franceinfo (titres uniquement)                        | 10 min                        |
| `api/markets.ts`    | Frankfurter (BCE), CoinGecko                                   | 1 h, 5 min                    |
| `api/agenda.ts`     | kiosk.config.json, calendrier.api.gouv.fr, Éducation nationale | 10 min, une fois par jour     |

Toutes sont gratuites et sans clé. Leurs conditions d'utilisation figurent dans [CREDITS.md](../CREDITS.md) et [LEGAL.md](LEGAL.md).

## Styles

- Les tokens de design se trouvent dans `src/styles/tokens.css` ; aucun autre fichier ne contient de couleur, sauf `public/favicon.svg`, qui doit rester autonome pour le navigateur.
- Chaque composant a son `Composant.module.css`, organisé en sections commentées, qui s'appuie sur `styles/shared.module.css` grâce à `composes`.
- Les variantes passent par des attributs `data-` (`data-level="good"`, `data-mode="bike"`) associés à des tokens dans le CSS.
- Le seul pont entre TypeScript et CSS est `cssVars()` (`lib/style.ts`), pour les nombres dynamiques comme la largeur d'une barre.
- Les graphiques et la carte ont besoin de couleurs sous forme de texte : ils lisent les tokens avec `readToken()` (`lib/theme.ts`).

## Comment…

**Ajouter une page**

1. Créer `src/pages/MaPage.tsx` et `MaPage.module.css` (`grid-template-areas` empilées, et zones de la borne sous `:global([data-layout='kiosk'])`).
2. Ajouter son identifiant à `DEFAULT_PAGE_ORDER` dans `lib/kioskConfig.ts`.
3. L'enregistrer dans `pages/registry.ts` (libellé, icône, import à la demande) et dans `PAGE_RENDERERS` dans `App.tsx`.
4. Ajouter un token de couleur de halo et sa règle `data-page` dans `App.module.css`.

**Ajouter une source de données**

1. Écrire `src/api/maSource.ts` : type de la réponse brute, conversion vers un type de l'application, `fetchJson` avec le `signal`.
2. Déclarer un hook dans `hooks/queries.ts`, avec un intervalle d'actualisation dans `REFRESH_MS`.
3. La créditer dans `legal/credits.ts`, dans `CREDITS.md` et à côté de ses données à l'écran si sa licence l'exige.

## Contrôle qualité

Toutes les commandes npm sont listées dans le README (« Commandes disponibles »). `npm run check` lance, dans l'ordre : Prettier, oxlint (dont 40 lignes au maximum par fonction et la cohérence de la JSDoc), la vérification de présence de la JSDoc, knip (code mort), Vitest et le build de production. Il doit passer avant d'intégrer toute modification. GitHub Actions le lance à chaque push et à chaque pull request (`.github/workflows/ci.yml`) et, quand `main` passe, publie `dist/` sur GitHub Pages.

| Domaine       | Ce que couvrent les tests                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Règles métier | Classement des trajets et priorités, vélos en libre-service, CO₂, tenue, pollen, électricité, calendrier                              |
| Robustesse    | Erreurs HTTP et nouvelles tentatives, mode démo, lecture du RSS (liens dangereux, pas de résumé), validation de la configuration      |
| Comportement  | Défilement des pages et remise à zéro après inactivité (temps simulé), effacement de la session (RGPD), recherche de ville au clavier |
| Conformité    | Chaque dépendance est créditée ; licence déclarée dans `package.json`                                                                 |

## Limites connues

- Pas de transports en commun (aucune API gratuite, sans clé et nationale).
- La recherche d'adresse couvre uniquement la France ; la carte de France couvre uniquement les régions métropolitaines.
- Les temps en voiture ne tiennent pas compte du trafic.
- Pas d'indice boursier : aucune source gratuite et sans clé ne peut légalement être appelée depuis un navigateur.
- Un déploiement commercial impose des formules payantes pour certains services (voir [LEGAL.md](LEGAL.md#usage-commercial)).
