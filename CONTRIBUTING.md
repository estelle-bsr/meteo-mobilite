# Contribuer

Règles que chaque modification doit respecter. La plupart sont vérifiées automatiquement par `npm run check`.

## Avant de commencer

- Lire [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) et [docs/CHARTE-GRAPHIQUE.md](docs/CHARTE-GRAPHIQUE.md).
- Le projet est sous licence [PolyForm Noncommercial 1.0.0](LICENSE) : les contributions sont acceptées aux mêmes conditions.

## Langue

| Quoi                                                                       | Langue   |
| -------------------------------------------------------------------------- | -------- |
| Documentation (README, `docs/`, ce fichier, modèle de pull request)        | Français |
| Texte affiché à l'écran                                                    | Français |
| Code : noms de variables et de fonctions, commentaires, messages de commit | Anglais  |
| `LICENSE` : texte officiel, seule la version originale fait foi            | Anglais  |

## Code

| Règle                                                                                                              | Vérifiée par                |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| Chaque fonction nommée est précédée d'un bloc JSDoc : ce qu'elle fait, `@param`, `@returns`                        | `npm run lint:docs`, oxlint |
| Aucune fonction de plus de 40 lignes (lignes vides et commentaires exclus)                                         | oxlint                      |
| Aucun nombre magique : toute valeur qui a un sens est une constante nommée ou un token de design                   | relecture                   |
| Aucun code mort : ni fichier, ni export, ni dépendance, ni variable inutilisés                                     | knip, oxlint, TypeScript    |
| Pas de commentaires superflus : expliquer le _pourquoi_, pas ce que le code dit déjà                               | relecture                   |
| Les règles métier vivent dans `src/lib/`, en fonctions pures, avec des tests unitaires                             | relecture, Vitest           |
| Les composants n'appellent jamais `fetch` ; les données distantes passent par `src/api/` et `src/hooks/queries.ts` | relecture                   |
| Code lisible : pas d'opérateur virgule pour enchaîner des appels, pas de ternaires imbriqués                       | relecture                   |

## Styles

| Règle                                                                                          | Vérifiée par |
| ---------------------------------------------------------------------------------------------- | ------------ |
| Un CSS Module par composant, organisé en sections séparées par des commentaires                | relecture    |
| Pas de CSS dans les fichiers TypeScript ; seuls les nombres dynamiques passent par `cssVars()` | relecture    |
| Aucune couleur, taille ou durée en dehors de `src/styles/tokens.css`                           | relecture    |
| Variantes par attributs `data-` (`data-level`, `data-mode`…), propres au composant             | relecture    |
| Chaque page fonctionne empilée (téléphone) et en disposition borne                             | relecture    |

## Juridique et vie privée

- Rien n'est conservé dans le navigateur (ni cookie, ni `localStorage`) ; ce que saisit un visiteur reste en mémoire et est effacé quand la borne redevient inactive.
- Chaque nouvelle bibliothèque doit être ajoutée à `src/legal/credits.ts` et à `CREDITS.md` (sinon un test échoue), et sa licence doit être compatible avec une diffusion non commerciale.
- Chaque nouvelle source de données doit être créditée avec ses conditions d'utilisation, et à l'écran à côté de ses données quand sa licence l'exige.
- Contenus de presse : titres uniquement, jamais de résumé ni de photo.

## Vérifications

Le même `npm run check` tourne sur GitHub à chaque push et à chaque pull request (`.github/workflows/ci.yml`) ; quand `main` passe, la démo est publiée sur GitHub Pages.

```bash
npm run check        # tout ce qui suit, dans l'ordre
npm run format       # Prettier (corrige)
npm run lint         # oxlint
npm run lint:docs    # présence de la JSDoc
npm run lint:unused  # knip (code mort)
npm test             # Vitest
npm run build        # licences tierces + typage + build de production
```
