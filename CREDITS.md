# Crédits et sources

© 2026 Estelle BOISSERIE. Le code de ce dépôt est distribué sous la licence [PolyForm Noncommercial 1.0.0](LICENSE) : usage personnel, pédagogique et de recherche autorisé, **tout usage commercial interdit sans accord écrit**. Toute copie doit conserver la mention de copyright et la licence.

Les bibliothèques et données ci-dessous restent la propriété de leurs auteurs, sous leurs propres licences. Cette liste est aussi consultable dans l'application (bouton « Sources & licence »). Le texte complet des licences des bibliothèques embarquées est dans [`public/THIRD_PARTY_NOTICES.txt`](public/THIRD_PARTY_NOTICES.txt), régénéré à chaque build. Le cadre juridique complet est décrit dans [docs/LEGAL.md](docs/LEGAL.md).

## Sources de données

| Source                                                                                                                | Utilisation                                              | Conditions                                                                               |
| --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [Open-Meteo](https://open-meteo.com)                                                                                  | Prévisions, pluie par quart d'heure, villes, air, pollen | Données CC BY 4.0 ; API gratuite réservée à un usage non commercial                      |
| [API Adresse – Base Adresse Nationale](https://adresse.data.gouv.fr)                                                  | Recherche d'adresses (France)                            | Licence Ouverte Etalab 2.0                                                               |
| [OSRM – serveurs FOSSGIS](https://routing.openstreetmap.de)                                                           | Calcul des itinéraires                                   | Données © contributeurs OpenStreetMap (ODbL) ; politique d'usage FOSSGIS                 |
| [OpenStreetMap](https://www.openstreetmap.org/copyright)                                                              | Fond de carte                                            | © contributeurs OpenStreetMap, ODbL ; politique d'usage des tuiles                       |
| [CityBikes](https://citybik.es)                                                                                       | Stations de vélos en libre-service                       | API publique ; données des opérateurs de chaque réseau                                   |
| [IGN Admin Express, via france-geojson](https://github.com/gregoiredavid/france-geojson)                              | Contours des régions                                     | Licence Ouverte Etalab                                                                   |
| [RTE éCO2mix, via ODRÉ](https://odre.opendatasoft.com/explore/dataset/eco2mix-national-tr)                            | Intensité carbone et mix de l'électricité                | Licence Ouverte Etalab 2.0                                                               |
| [franceinfo – France Télévisions](https://www.franceinfo.fr)                                                          | Titres d'actualité                                       | Flux RSS public ; **titres uniquement**, avec lien vers l'article (ni résumés ni photos) |
| [Banque centrale européenne, via Frankfurter](https://frankfurter.dev)                                                | Taux de change de référence                              | Réutilisation autorisée avec citation de la source                                       |
| [CoinGecko](https://www.coingecko.com)                                                                                | Cours des cryptomonnaies                                 | API publique, attribution obligatoire                                                    |
| [Calendrier des jours fériés](https://calendrier.api.gouv.fr)                                                         | Jours fériés en métropole                                | Licence Ouverte Etalab                                                                   |
| [Éducation nationale – calendrier scolaire](https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire) | Vacances scolaires par zone                              | Licence Ouverte Etalab 2.0                                                               |
| [ADEME – Impact CO₂](https://impactco2.fr)                                                                            | Facteurs d'émission des transports                       | Données publiques citées                                                                 |

Repères chiffrés : 218 g de CO₂/km pour une voiture thermique (ADEME) ; budget de 2 t de CO₂e par personne et par an (Accord de Paris, repère ADEME) ; valeurs MET du _Compendium of Physical Activities_ (Ainsworth et al.) pour l'énergie dépensée.

## Bibliothèques

| Bibliothèque                                                                                                          | Licence      | Utilisation                       |
| --------------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------- |
| [React](https://react.dev), react-dom                                                                                 | MIT          | Interface                         |
| [TanStack Query](https://tanstack.com/query)                                                                          | MIT          | Récupération et cache des données |
| [Recharts](https://recharts.org)                                                                                      | MIT          | Graphiques                        |
| [Leaflet](https://leafletjs.com)                                                                                      | BSD-2-Clause | Carte d'itinéraire                |
| [Lucide](https://lucide.dev)                                                                                          | ISC          | Icônes                            |
| [uqr](https://github.com/unjs/uqr)                                                                                    | MIT          | QR codes                          |
| [Vite](https://vite.dev), @vitejs/plugin-react                                                                        | MIT          | Développement et build            |
| [TypeScript](https://www.typescriptlang.org)                                                                          | Apache-2.0   | Typage                            |
| [Vitest](https://vitest.dev), [jsdom](https://github.com/jsdom/jsdom), [Testing Library](https://testing-library.com) | MIT          | Tests                             |
| [oxlint](https://oxc.rs), [Prettier](https://prettier.io)                                                             | MIT          | Qualité du code                   |
| [knip](https://knip.dev)                                                                                              | ISC          | Détection du code mort            |
| @types/\* ([DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped))                                     | MIT          | Types                             |

Les bibliothèques de développement ne sont pas incluses dans l'application publiée.

## Polices

| Police                                             | Licence | Utilisation               |
| -------------------------------------------------- | ------- | ------------------------- |
| [Inter](https://rsms.me/inter)                     | OFL-1.1 | Texte courant             |
| [Outfit](https://github.com/Outfitio/Outfit-Fonts) | OFL-1.1 | Titres et grands chiffres |

Elles sont hébergées avec l'application (aucun service de polices externe) ; le texte de leur licence est dans [`src/assets/fonts`](src/assets/fonts).

## Marques

Google Maps, Waze, OpenStreetMap, franceinfo et les autres noms cités sont des marques de leurs propriétaires respectifs. L'application propose uniquement des liens vers leurs services et n'est affiliée à aucun d'entre eux.

## Avertissements

Les informations affichées sont fournies à titre indicatif, sans garantie d'exactitude ni de disponibilité. Les cours et taux de change ne constituent pas un conseil en investissement.
