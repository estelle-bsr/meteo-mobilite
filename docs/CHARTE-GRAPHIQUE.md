# Charte graphique

Identité visuelle de **Météo & Mobilité**, déclinée de la charte **Midnight Raspberry & Gold** (thème sombre « Cyber »). La seule source de vérité est le fichier [`src/styles/tokens.css`](../src/styles/tokens.css) : chaque couleur, taille, espacement ou durée y est défini **une fois**, sous forme de variable CSS (« jeton »). Les composants n'écrivent jamais de valeur en dur : ils utilisent ces jetons.

## Principes

1. **Lisible de loin** : grands chiffres, contrastes forts, textes courts. L'écran est regardé à plusieurs mètres.
2. **Sombre et calme** : fond noir doux (`#121212`), pour limiter l'éblouissement et la consommation d'un écran allumé toute la journée.
3. **La couleur porte un sens** : vert = favorable ou bas carbone, orange = vigilance, rouge = défavorable. Une couleur n'est jamais la seule porteuse de l'information : un texte l'accompagne toujours (« Correcte », « Très bas carbone », « Pluie en cours »).
4. **Une page, une ambiance** : chaque page a un halo de couleur en arrière-plan, pour se repérer d'un coup d'œil.

## Couleurs

### Fond et textes

| Jeton                    | Valeur                | Usage                                   |
| ------------------------ | --------------------- | --------------------------------------- |
| `--color-background`     | `#121212` (noir doux) | Fond de l'écran                         |
| `--color-surface`        | blanc à 6 %           | Cartes et blocs                         |
| `--color-surface-strong` | blanc à 10 %          | Survol, élément actif                   |
| `--color-text-strong`    | `#fafafa`             | Chiffres clés, titres                   |
| `--color-text`           | `#efefef`             | Texte courant                           |
| `--color-text-secondary` | `#cfcfcf`             | Texte d'accompagnement                  |
| `--color-text-muted`     | `#a3a3a3`             | Libellés                                |
| `--color-text-subtle`    | `#7c7c7c`             | Mentions discrètes (sources, fraîcheur) |
| `--color-border`         | `#2a2a2a`             | Liserés des cartes                      |

### Marque et états

| Jeton                                       | Valeur                       | Usage                                             |
| ------------------------------------------- | ---------------------------- | ------------------------------------------------- |
| `--color-accent`                            | `#d1345b` (framboise)        | Focus, progression, survol des boutons principaux |
| `--color-accent-soft`                       | `#ee7393` (framboise claire) | Liens et repères en texte sur fond sombre         |
| `--color-secondary`                         | `#862b59` (prune)            | Boutons principaux                                |
| `--color-highlight`, `--color-info`         | `#f3e5ab` (or champagne)     | Éclat, informations (mode nuit…)                  |
| `--color-on-accent`                         | `#fafafa`                    | Texte sur fond framboise ou prune                 |
| `--color-brand-start` → `--color-brand-end` | prune → framboise            | Logo ; carte météo du jour (framboise → prune)    |
| `--color-success`                           | `#34d399` (vert)             | Favorable, zéro émission                          |
| `--color-warning`                           | `#fbbf24` (ambre)            | Vigilance, données non actualisées                |
| `--color-danger`                            | `#fb7185` (rose)             | Erreur                                            |

La framboise pure (`#d1345b`) n'atteint pas 4,5:1 sur le fond sombre : elle sert aux fonds, contours et repères graphiques, et la variante claire `--color-accent-soft` aux textes. Sur un fond framboise ou prune, le texte est toujours blanc (`#fafafa`). Les couleurs d'état et les couleurs métier gardent leur code habituel (vert, ambre, rouge) : leur sens prime sur la charte.

### Couleurs métier

Chaque échelle a ses propres jetons, dans l'ordre du plus favorable au moins favorable :

- **Qualité de l'air** (indice européen) : `--color-aqi-good` (vert) → `--color-aqi-extremely-poor` (violet), selon l'échelle officielle européenne.
- **Pollen** : `--color-pollen-none` → `--color-pollen-high`.
- **Modes de transport** : marche (violet), vélo (vert), libre-service (cyan), voiture (ambre).
- **Tenue** : de `--color-band-freezing` (bleu glacier) à `--color-band-hot` (rouge).
- **Électricité** : une couleur par source (nucléaire jaune, éolien cyan, solaire orange, hydraulique bleu…), et une échelle d'intensité carbone du vert au rouge.
- **Carte de France** : teinte continue du bleu (`--hue-cold`, −5 °C) au rouge (`--hue-hot`, 30 °C).

## Typographie

- **Polices** : **Outfit** (`--font-family-heading`) pour les titres, sur-titres et grandes températures ; **Inter** (`--font-family`) pour le texte courant et les horloges. Toutes deux sont en version variable (WOFF2) et **hébergées avec l'application** dans [`src/assets/fonts`](../src/assets/fonts) : aucune requête vers un service de polices externe, donc aucun transfert de données à un tiers. Licence SIL Open Font License 1.1.
- **Échelle** : de `--font-size-2xs` (0,65 rem) à `--font-size-display` (6,5 rem) pour les grandes températures.
- **Graisses** : légère (200) pour les grands chiffres, semi-grasse (600) à grasse (700) pour les titres, normale (400) pour le texte, grasse pour les mots importants.
- **Chiffres** : alignés (`tabular-nums`) dans les horloges et les cours, pour qu'ils ne « sautent » pas en changeant.

## Mise à l'échelle

Toutes les dimensions sont en `rem`. En mode écran (paysage, 1000 px de large ou plus), la taille de base suit la taille de l'écran : 20 px en 1920 × 1080, environ 13 px en 1280 × 720. L'interface garde donc les mêmes proportions sur une TV 4K et sur un portable. En dessous, ou en portrait, les sections s'empilent et la page défile.

## Formes, espacements, mouvements

| Famille       | Jetons                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------- |
| Espacements   | `--space-1` (0,25 rem) à `--space-8` (2 rem)                                             |
| Arrondis      | `--radius-sm` à `--radius-card` (0,75 rem, soit 12 px), `--radius-pill` pour les boutons |
| Durées        | `--duration-fast` (150 ms) à `--duration-night` (2 s)                                    |
| Superposition | `--z-popover`, `--z-night-veil`, `--z-dialog`                                            |

Les animations restent discrètes (apparition des pages en fondu de 0,4 s, barre de progression) et sont **désactivées** quand le système de l'utilisateur demande moins de mouvement.

## Composants de base

Définis dans [`src/styles/shared.module.css`](../src/styles/shared.module.css) et réutilisés par tous les composants :

| Brique            | Rôle                                                      |
| ----------------- | --------------------------------------------------------- |
| `card`            | Carte standard : fond translucide, coins arrondis, liseré |
| `tile` / `sunken` | Petit bloc clair / bloc en creux                          |
| `button`          | Bouton secondaire (pastille)                              |
| `buttonPrimary`   | Bouton principal (prune, framboise au survol)             |
| `badge`           | Étiquette de niveau (« Correcte », « Frais »…)            |
| `eyebrow`         | Sur-titre en capitales                                    |
| `footnote`        | Mention de source, petite et discrète                     |
| `gradientCard`    | Grande carte colorée en tête de page                      |

## Logo

Dessin original du projet (libre de droits, couvert par la licence du dépôt) : un soleil or champagne derrière un nuage blanc, au-dessus d'un trajet en pointillés qui évoque la mobilité, sur une tuile au dégradé prune → framboise. Il est défini dans [`src/components/Logo.tsx`](../src/components/Logo.tsx), qui lit ses couleurs dans les jetons, et repris tel quel dans [`public/favicon.svg`](../public/favicon.svg). Il reste lisible jusqu'à 16 px.

| Fichier                                                         | Usage                                                                                        |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [`public/favicon.svg`](../public/favicon.svg)                   | Original, icône de l'onglet ; les PNG en sont tirés                                          |
| [`public/logo.png`](../public/logo.png)                         | Logo en 512 × 512, fond transparent autour de la tuile                                       |
| [`public/apple-touch-icon.png`](../public/apple-touch-icon.png) | Icône d'écran d'accueil iOS (180 × 180), sans angles arrondis : le système les ajoute        |
| [`public/social-preview.png`](../public/social-preview.png)     | Aperçu des liens (1280 × 640) : démo en ligne, et dépôt GitHub (à choisir dans ses réglages) |

## Icônes

Bibliothèque [Lucide](https://lucide.dev) (licence ISC), trait de 2 px, taille proportionnelle au texte. Deux icônes manquantes (pantalon, écharpe) ont été dessinées dans le même style : [`src/assets/icons`](../src/assets/icons).

## Accessibilité

- Contraste élevé du texte sur le fond sombre.
- Contour framboise visible sur l'élément sélectionné au clavier.
- Chaque graphique est accompagné d'un résumé lisible par les lecteurs d'écran.
- Les icônes décoratives sont ignorées par les lecteurs d'écran ; les icônes porteuses de sens ont un libellé.

## Règles pour les développeurs

1. Aucune couleur, taille ou durée en dur hors de `tokens.css`.
2. Un fichier CSS par composant (`Composant.module.css`), organisé en sections commentées.
3. Les variantes passent par des attributs (`data-level="good"`), traduits en couleurs dans le CSS.
4. Seules des **valeurs numériques dynamiques** (largeur d'une barre, position d'un repère) peuvent être transmises du TypeScript au CSS, via `cssVars()`.
5. Les bibliothèques qui exigent des couleurs en JavaScript (graphiques, carte) les lisent dans la charte avec `readToken()`.
