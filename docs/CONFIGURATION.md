# Installer et personnaliser une borne

Ce guide s'adresse à la personne qui installe l'écran dans une entreprise. Aucune connaissance en programmation n'est nécessaire : tout se règle dans **un fichier texte** et, si besoin, dans **l'adresse de la page**.

> ⚠️ **Usage en entreprise** : la licence du projet interdit l'usage commercial sans accord écrit d'Estelle BOISSERIE, et certaines sources de données gratuites sont réservées à un usage non commercial. Lisez la section [Usage commercial](LEGAL.md#usage-commercial) avant toute installation en entreprise.

## 1. Le fichier de configuration

Le fichier `public/kiosk.config.json` décrit tout ce qui est propre à l'entreprise. Après le build, il se trouve à la racine du site (`dist/kiosk.config.json`) : on peut le modifier **sans reconstruire l'application**. L'écran le relit toutes les 10 minutes.

Exemple complet :

```json
{
  "demo": false,
  "organisation": "ACME",
  "welcome": "Bienvenue chez ACME !",
  "city": {
    "id": 2990969,
    "name": "Nantes",
    "country": "France",
    "countryCode": "FR",
    "region": "Pays de la Loire",
    "latitude": 47.21725,
    "longitude": -1.55336
  },
  "comparedCities": [
    { "name": "Nantes", "latitude": 47.21725, "longitude": -1.55336 },
    { "name": "Paris", "latitude": 48.85341, "longitude": 2.3488 }
  ],
  "units": "metric",
  "defaultTrip": {
    "from": { "name": "Siège ACME", "context": "44000 Nantes", "latitude": 47.2135, "longitude": -1.5562 },
    "to": { "name": "Gare de Nantes", "context": "44000 Nantes", "latitude": 47.2172, "longitude": -1.5419 }
  },
  "pages": ["weather", "outfit", "trip", "energy", "info", "compare", "news", "markets"],
  "ticker": ["Le restaurant d'entreprise ferme à 14 h ce vendredi."],
  "announcements": [{ "title": "Afterwork", "text": "Rooftop, 18 h 30", "date": "2026-12-17" }],
  "offices": [
    { "name": "Nantes", "timeZone": "Europe/Paris" },
    { "name": "Montréal", "timeZone": "America/Toronto" }
  ],
  "schoolZone": "Zone B"
}
```

| Champ            | Rôle                                                                                                                        | Valeur par défaut                |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `demo`           | `true` affiche un bandeau « contenu de démonstration » sur la page Infos                                                    | `true`                           |
| `organisation`   | Nom de l'entreprise (page Infos)                                                                                            | « Votre entreprise »             |
| `welcome`        | Message d'accueil (page Infos)                                                                                              | « Bienvenue ! »                  |
| `city`           | Ville affichée par défaut. `id` (identifiant GeoNames) est facultatif ; sans lui, la ville n'est pas surlignée sur la carte | Paris                            |
| `comparedCities` | 1 à 6 villes de la page Comparer                                                                                            | Paris, Lyon, Marseille, Bordeaux |
| `units`          | `"metric"` (°C, km/h) ou `"imperial"` (°F, mph)                                                                             | `"metric"`                       |
| `defaultTrip`    | Trajet affiché par défaut : `name`, `context` (facultatif), `latitude`, `longitude` pour le départ et l'arrivée             | Gare de Lyon → Champ-de-Mars     |
| `pages`          | Pages affichées et leur ordre (voir ci-dessous)                                                                             | les 8 pages                      |
| `ticker`         | Annonces qui défilent en haut de l'écran, une toutes les 8 secondes (10 au maximum)                                         | aucune                           |
| `announcements`  | Annonces détaillées (6 au maximum). Une annonce avec une `date` (AAAA-MM-JJ) disparaît d'elle-même le lendemain             | aucune                           |
| `offices`        | Bureaux à afficher (6 au maximum), avec leur [fuseau horaire](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) | Paris                            |
| `schoolZone`     | `"Zone A"`, `"Zone B"`, `"Zone C"`, ou `null` pour masquer les vacances scolaires                                           | `"Zone C"`                       |

**Erreurs de saisie** : chaque champ est vérifié. Une valeur invalide (fuseau inconnu, date mal écrite, coordonnées hors limites, annonce sans titre) est simplement ignorée et remplacée par la valeur par défaut. L'écran ne plante jamais à cause du fichier.

**Trouver les coordonnées d'un lieu** : sur [openstreetmap.org](https://www.openstreetmap.org), clic droit sur le lieu, puis « Afficher l'adresse » ; latitude et longitude s'affichent.

### Les pages

| Identifiant | Page        |
| ----------- | ----------- |
| `weather`   | Météo       |
| `outfit`    | Tenue       |
| `trip`      | Itinéraire  |
| `energy`    | Électricité |
| `info`      | Infos       |
| `compare`   | Comparer    |
| `news`      | Actualités  |
| `markets`   | Marchés     |

L'ordre par défaut suit le parcours d'une personne dans le hall : **avant de sortir** (Météo, Tenue, Itinéraire), **au bureau** (Électricité, Infos), puis **s'informer** (Comparer, Actualités, Marchés).

## 2. Les réglages par l'adresse de la page

Pratiques pour un écran sans clavier : on les ajoute à l'adresse, par exemple `https://exemple.fr/?page=trip&duration=30`.

| Paramètre                  | Effet                                                                       |
| -------------------------- | --------------------------------------------------------------------------- |
| `?page=trip`               | Page affichée au démarrage (identifiants ci-dessus)                         |
| `?rotation=off`            | Désactive le défilement automatique                                         |
| `?duration=30`             | Durée d'affichage de chaque page, en secondes (de 5 à 300 ; 20 par défaut)  |
| `?night=on` / `?night=off` | Force ou désactive le mode nuit (par défaut : automatique, selon le soleil) |
| `?demo=slow,error,offline` | Simule une API lente, une erreur serveur ou une coupure (démonstration)     |

## 3. Mise en service

1. Installer [Node.js](https://nodejs.org) 22.12 ou plus récent.
2. Dans le dossier du projet : `npm install`, puis `npm run build`. Le site complet est créé dans le dossier `dist/`.
3. Héberger ce dossier sur n'importe quel serveur de fichiers statiques (aucun serveur applicatif ni base de données n'est nécessaire).
4. Sur la borne, ouvrir l'adresse dans un navigateur en **mode kiosque** (par exemple Chromium avec `--kiosk`), écran en paysage.

## 4. Comportement au quotidien

- **Inactivité** : 30 secondes après le dernier toucher, le défilement reprend et **toutes les modifications du visiteur sont effacées** (ville, villes comparées, unités, trajet, priorité).
- **Coupure réseau** : les dernières données restent affichées, avec « Non actualisé » et leur ancienneté ; tout se remet à jour au retour du réseau.
- **Rafraîchissement** : météo et électricité toutes les 15 minutes, vélos toutes les 2 minutes, actualités toutes les 10 minutes, configuration toutes les 10 minutes.
- **Mode nuit** : entre le coucher et le lever du soleil de la ville affichée, l'écran s'assombrit et les pages défilent deux fois moins vite.
