<img src="public/logo.png" alt="Logo de Météo &amp; Mobilité : un soleil derrière un nuage, au-dessus d'un trajet en pointillés" width="96">

# Météo & Mobilité

[![Vérifications](https://github.com/estelle-bsr/meteo-mobilite/actions/workflows/ci.yml/badge.svg)](https://github.com/estelle-bsr/meteo-mobilite/actions/workflows/ci.yml)

**▶ Démo en ligne : [estelle-bsr.github.io/meteo-mobilite](https://estelle-bsr.github.io/meteo-mobilite/)** (passez le navigateur en plein écran avec `F11`)

**Écran d'information pour le hall d'une entreprise** (borne tactile ou télévision). Huit pages défilent en boucle toute la journée : la météo, que porter, comment rentrer en polluant le moins possible, l'électricité du moment, les annonces internes, la France en un coup d'œil, l'actualité et les marchés.

Projet personnel de portfolio, réalisé par Estelle BOISSERIE. Code sous licence **non commerciale** (voir [Licence et mentions légales](#licence-et-mentions-légales)).

![Page Météo](docs/screenshots/meteo.png)

## Ce que l'écran affiche

| Page            | Contenu                                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Météo**       | Conditions actuelles, **pluie dans les 2 prochaines heures**, prochaines 24 heures, 7 jours, qualité de l'air et pollen                                       |
| **Tenue**       | Que porter et quels accessoires prendre, d'après le ressenti des 12 prochaines heures                                                                         |
| **Itinéraire**  | Marche, vélo, vélo en libre-service ou voiture : le mode **le plus intéressant maintenant**, son **impact climat**, et un **QR code** pour emporter le trajet |
| **Électricité** | CO₂ de l'électricité française en temps réel, origine de la production, et le **bon moment pour consommer**                                                   |
| **Infos**       | Annonces de l'entreprise, heure des autres bureaux, jours fériés et vacances scolaires                                                                        |
| **Comparer**    | **Carte de France** des températures (touchez une région pour l'ajouter) et jusqu'à 6 villes côte à côte                                                      |
| **Actualités**  | Titres franceinfo par rubrique, avec un QR code pour lire l'article sur son téléphone                                                                         |
| **Marchés**     | L'euro face aux grandes devises (taux officiels de la BCE) et principales cryptomonnaies                                                                      |

| Tenue                                | Itinéraire                                 | Électricité                                    |
| ------------------------------------ | ------------------------------------------ | ---------------------------------------------- |
| ![Tenue](docs/screenshots/tenue.png) | ![Itinéraire](docs/screenshots/trajet.png) | ![Électricité](docs/screenshots/energie.png)   |
| **Infos**                            | **Comparer**                               | **Actualités**                                 |
| ![Infos](docs/screenshots/infos.png) | ![Comparer](docs/screenshots/comparer.png) | ![Actualités](docs/screenshots/actualites.png) |

## Pensé pour un écran public

- **Tout tient sur un écran**, quelle que soit sa taille (TV 4K, borne, portable). Sur téléphone, les sections s'empilent.
- **Défilement automatique** des pages ; il se met en pause dès qu'on touche l'écran et reprend seul après 30 secondes.
- **Rien n'est conservé** : ce qu'un visiteur saisit (ville, adresses) est effacé dès que l'écran redevient inactif.
- **Jamais d'écran vide** : en cas de coupure réseau, les dernières données restent affichées avec la mention « Non actualisé ».
- **« Mis à jour il y a X min »** sur chaque bloc.
- **Mode nuit** automatique, du coucher au lever du soleil : écran assombri, défilement ralenti.
- **Personnalisable sans toucher au code** : chaque entreprise renseigne ses annonces, ses bureaux et ses pages dans un fichier de configuration.

| Chargement                                     | Coupure réseau                                 | Lieu introuvable                                      | Mode nuit                               |
| ---------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------- | --------------------------------------- |
| ![Chargement](docs/screenshots/chargement.png) | ![Hors ligne](docs/screenshots/hors-ligne.png) | ![Lieu introuvable](docs/screenshots/introuvable.png) | ![Mode nuit](docs/screenshots/nuit.png) |

## Essayer l'application

Le plus simple : ouvrir la **[démo en ligne](https://estelle-bsr.github.io/meteo-mobilite/)**. Pour la lancer sur votre machine :

**Prérequis** : [Node.js](https://nodejs.org) 22.12 ou plus récent (npm est inclus). Aucune clé d'API, aucun compte : toutes les données viennent de services publics gratuits.

```bash
git clone https://github.com/estelle-bsr/meteo-mobilite.git
cd meteo-mobilite
npm install     # installe les bibliothèques listées dans package.json
npm run dev     # lance l'application sur http://localhost:5173
```

Passez ensuite le navigateur en plein écran (`F11`) pour voir le rendu « borne ».

### Commandes disponibles

Toutes se lancent depuis le dossier du projet. Elles sont déclarées dans `package.json` (section `scripts`), l'équivalent d'un Makefile pour un projet JavaScript.

| Commande               | Rôle                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm install`          | Installe les bibliothèques (une seule fois, puis après chaque mise à jour de `package.json`)             |
| `npm run dev`          | Lance l'application en développement, avec rechargement automatique                                      |
| `npm run build`        | Génère les licences tierces, vérifie le typage et produit le site final dans `dist/`                     |
| `npm run preview`      | Sert le site final de `dist/` en local, pour le tester tel qu'il sera publié                             |
| `npm test`             | Lance les tests automatisés une fois                                                                     |
| `npm run test:watch`   | Relance les tests à chaque modification                                                                  |
| `npm run lint`         | Analyse le code : erreurs, fonctions de plus de 40 lignes, documentation incohérente                     |
| `npm run lint:docs`    | Vérifie que chaque fonction a sa documentation                                                           |
| `npm run lint:unused`  | Détecte le code mort : fichiers, exports et dépendances inutilisés                                       |
| `npm run format`       | Met en forme tout le code automatiquement                                                                |
| `npm run format:check` | Vérifie la mise en forme sans rien modifier                                                              |
| `npm run check`        | **Lance toutes les vérifications** (mise en forme, analyses, tests, build) : à faire avant chaque commit |
| `npm run notices`      | Régénère `public/THIRD_PARTY_NOTICES.txt` (déjà fait par `build`)                                        |
| `npm run build:map`    | Régénère les contours des régions de France (rarement utile)                                             |

**À tester :**

- Toucher le **nom de la ville** en haut à gauche pour en changer.
- Sur **Comparer**, toucher une **région de la carte**.
- Sur **Itinéraire**, basculer sur **Priorité planète**, changer de trajet, puis **scanner le QR code**.
- Le bouton **Mode démo** (en bas à droite) simule une API lente, une erreur serveur ou une coupure réseau. Pour un lieu introuvable, tapez « Xyzzy » dans une recherche.

## Documentation

| Pour…                                    | Document                                             |
| ---------------------------------------- | ---------------------------------------------------- |
| Installer et personnaliser une borne     | [docs/CONFIGURATION.md](docs/CONFIGURATION.md)       |
| Comprendre l'identité visuelle           | [docs/CHARTE-GRAPHIQUE.md](docs/CHARTE-GRAPHIQUE.md) |
| Connaître le cadre juridique             | [docs/LEGAL.md](docs/LEGAL.md)                       |
| Reprendre ou faire évoluer le code       | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)         |
| Contribuer en respectant les règles      | [CONTRIBUTING.md](CONTRIBUTING.md)                   |
| Voir toutes les sources et bibliothèques | [CREDITS.md](CREDITS.md)                             |

## Technologies

React 19 et TypeScript, Vite, TanStack Query, CSS Modules avec une charte graphique centralisée, Recharts, Leaflet. La qualité est vérifiée par 87 tests automatisés (Vitest), oxlint, Prettier, knip et un contrôle de documentation : `npm run check` lance tout.

Sources de données : Open-Meteo, API Adresse, OSRM et OpenStreetMap, CityBikes, RTE éCO2mix, franceinfo, Banque centrale européenne, CoinGecko, calendrier.api.gouv.fr, Éducation nationale. Détails et conditions dans [CREDITS.md](CREDITS.md).

## Licence et mentions légales

© 2026 Estelle BOISSERIE. Distribué sous licence [PolyForm Noncommercial 1.0.0](LICENSE) :

- ✅ consulter, tester, étudier et modifier le code pour un usage **personnel, pédagogique ou de recherche** ;
- ❌ **tout usage commercial est interdit**, y compris l'installation dans une entreprise, sans accord écrit d'Estelle BOISSERIE ;
- 📌 toute copie doit conserver la mention de copyright et la licence.

Données personnelles : **aucune n'est collectée ni conservée**. Mentions légales, confidentialité, conditions des sources de données et limites : voir [docs/LEGAL.md](docs/LEGAL.md). Les bibliothèques et données restent la propriété de leurs auteurs : [CREDITS.md](CREDITS.md) et [THIRD_PARTY_NOTICES.txt](public/THIRD_PARTY_NOTICES.txt).
