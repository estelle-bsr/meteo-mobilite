# Charte graphique

Identité visuelle de **Météo & Mobilité**. La seule source de vérité est le fichier [`src/styles/tokens.css`](../src/styles/tokens.css) : chaque couleur, taille, espacement ou durée y est défini **une fois**, sous forme de variable CSS (« jeton »). Les composants n'écrivent jamais de valeur en dur : ils utilisent ces jetons.

## Principes

1. **Lisible de loin** : grands chiffres, contrastes forts, textes courts. L'écran est regardé à plusieurs mètres.
2. **Sombre et calme** : fond bleu nuit, pour limiter l'éblouissement et la consommation d'un écran allumé toute la journée.
3. **La couleur porte un sens** : vert = favorable ou bas carbone, orange = vigilance, rouge = défavorable. Une couleur n'est jamais la seule porteuse de l'information : un texte l'accompagne toujours (« Correcte », « Très bas carbone », « Pluie en cours »).
4. **Une page, une ambiance** : chaque page a un halo de couleur en arrière-plan, pour se repérer d'un coup d'œil.

## Couleurs

### Fond et textes

| Jeton                    | Valeur                | Usage                                   |
| ------------------------ | --------------------- | --------------------------------------- |
| `--color-background`     | `#020617` (bleu nuit) | Fond de l'écran                         |
| `--color-surface`        | blanc à 6 %           | Cartes et blocs                         |
| `--color-surface-strong` | blanc à 10 %          | Survol, élément actif                   |
| `--color-text-strong`    | `#ffffff`             | Chiffres clés, titres                   |
| `--color-text`           | `#f1f5f9`             | Texte courant                           |
| `--color-text-secondary` | `#cbd5e1`             | Texte d'accompagnement                  |
| `--color-text-muted`     | `#94a3b8`             | Libellés                                |
| `--color-text-subtle`    | `#64748b`             | Mentions discrètes (sources, fraîcheur) |

### Marque et états

| Jeton                                       | Valeur                | Usage                                  |
| ------------------------------------------- | --------------------- | -------------------------------------- |
| `--color-accent`                            | `#38bdf8` (bleu ciel) | Boutons principaux, focus, progression |
| `--color-brand-start` → `--color-brand-end` | bleu ciel → indigo    | Logo                                   |
| `--color-success`                           | `#34d399` (vert)      | Favorable, zéro émission               |
| `--color-warning`                           | `#fbbf24` (ambre)     | Vigilance, données non actualisées     |
| `--color-danger`                            | `#fb7185` (rose)      | Erreur                                 |

### Couleurs métier

Chaque échelle a ses propres jetons, dans l'ordre du plus favorable au moins favorable :

- **Qualité de l'air** (indice européen) : `--color-aqi-good` (vert) → `--color-aqi-extremely-poor` (violet), selon l'échelle officielle européenne.
- **Pollen** : `--color-pollen-none` → `--color-pollen-high`.
- **Modes de transport** : marche (violet), vélo (vert), libre-service (cyan), voiture (ambre).
- **Tenue** : de `--color-band-freezing` (bleu glacier) à `--color-band-hot` (rouge).
- **Électricité** : une couleur par source (nucléaire jaune, éolien cyan, solaire orange, hydraulique bleu…), et une échelle d'intensité carbone du vert au rouge.
- **Carte de France** : teinte continue du bleu (`--hue-cold`, −5 °C) au rouge (`--hue-hot`, 30 °C).

## Typographie

- **Police** : celle du système (`system-ui`). Aucune police n'est téléchargée depuis un service externe, ce qui évite tout transfert de données à un tiers et accélère l'affichage.
- **Échelle** : de `--font-size-2xs` (0,65 rem) à `--font-size-display` (6,5 rem) pour les grandes températures.
- **Graisses** : légère (200) pour les grands chiffres, semi-grasse (600) pour les titres, normale pour le texte.
- **Chiffres** : alignés (`tabular-nums`) dans les horloges et les cours, pour qu'ils ne « sautent » pas en changeant.

## Mise à l'échelle

Toutes les dimensions sont en `rem`. En mode écran (paysage, 1000 px de large ou plus), la taille de base suit la taille de l'écran : 20 px en 1920 × 1080, environ 13 px en 1280 × 720. L'interface garde donc les mêmes proportions sur une TV 4K et sur un portable. En dessous, ou en portrait, les sections s'empilent et la page défile.

## Formes, espacements, mouvements

| Famille       | Jetons                                                      |
| ------------- | ----------------------------------------------------------- |
| Espacements   | `--space-1` (0,25 rem) à `--space-8` (2 rem)                |
| Arrondis      | `--radius-sm` à `--radius-card` (1,75 rem), `--radius-pill` |
| Durées        | `--duration-fast` (150 ms) à `--duration-night` (2 s)       |
| Superposition | `--z-popover`, `--z-night-veil`, `--z-dialog`               |

Les animations restent discrètes (apparition des pages, barre de progression) et sont **désactivées** quand le système de l'utilisateur demande moins de mouvement.

## Composants de base

Définis dans [`src/styles/shared.module.css`](../src/styles/shared.module.css) et réutilisés par tous les composants :

| Brique            | Rôle                                                      |
| ----------------- | --------------------------------------------------------- |
| `card`            | Carte standard : fond translucide, coins arrondis, liseré |
| `tile` / `sunken` | Petit bloc clair / bloc en creux                          |
| `button`          | Bouton secondaire (pastille)                              |
| `buttonPrimary`   | Bouton principal (bleu ciel)                              |
| `badge`           | Étiquette de niveau (« Correcte », « Frais »…)            |
| `eyebrow`         | Sur-titre en capitales                                    |
| `footnote`        | Mention de source, petite et discrète                     |
| `gradientCard`    | Grande carte colorée en tête de page                      |

## Icônes

Bibliothèque [Lucide](https://lucide.dev) (licence ISC), trait de 2 px, taille proportionnelle au texte. Deux icônes manquantes (pantalon, écharpe) ont été dessinées dans le même style : [`src/assets/icons`](../src/assets/icons).

## Accessibilité

- Contraste élevé du texte sur le fond sombre.
- Contour bleu visible sur l'élément sélectionné au clavier.
- Chaque graphique est accompagné d'un résumé lisible par les lecteurs d'écran.
- Les icônes décoratives sont ignorées par les lecteurs d'écran ; les icônes porteuses de sens ont un libellé.

## Règles pour les développeurs

1. Aucune couleur, taille ou durée en dur hors de `tokens.css`.
2. Un fichier CSS par composant (`Composant.module.css`), organisé en sections commentées.
3. Les variantes passent par des attributs (`data-level="good"`), traduits en couleurs dans le CSS.
4. Seules des **valeurs numériques dynamiques** (largeur d'une barre, position d'un repère) peuvent être transmises du TypeScript au CSS, via `cssVars()`.
5. Les bibliothèques qui exigent des couleurs en JavaScript (graphiques, carte) les lisent dans la charte avec `readToken()`.
