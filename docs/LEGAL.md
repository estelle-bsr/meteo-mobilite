# Cadre juridique

> Ce document présente les précautions prises dans ce projet. Il a été rédigé avec soin mais **ne constitue pas un avis juridique**. Pour un usage professionnel, faites-le valider par un ou une juriste.

## Mentions légales

Conformément à la loi pour la confiance dans l'économie numérique (LCEN, art. 6-III) :

- **Éditeur** : Estelle BOISSERIE, projet personnel non commercial.
- **Contact** : [LinkedIn](https://fr.linkedin.com/in/estelle-boisserie).
- **Hébergement de la démonstration** ([estelle-bsr.github.io/meteo-mobilite](https://estelle-bsr.github.io/meteo-mobilite/)) : GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.

Ces informations sont aussi affichées dans l'application (bouton « Sources & licence »).

## Licence du code

© 2026 Estelle BOISSERIE. Le code est distribué sous [PolyForm Noncommercial 1.0.0](../LICENSE), une licence rédigée par des juristes spécialisés en logiciel :

- **autorisé** : consulter, tester, étudier, modifier et partager le code pour un usage personnel, pédagogique, de recherche ou au sein d'organismes non commerciaux (associations, établissements d'enseignement…) ;
- **interdit** : tout usage commercial sans accord écrit d'Estelle BOISSERIE, notamment la vente, l'intégration dans un produit ou un service payant, ou l'installation de la borne dans une entreprise ;
- **obligatoire** : toute copie conserve la mention « Required Notice: Copyright (c) 2026 Estelle BOISSERIE » et le texte de la licence.

Le dépôt étant public, la licence n'empêche pas matériellement la copie. Elle fixe les conditions d'utilisation et fonde une réclamation en cas de non-respect.

## Usage commercial

Une entreprise qui souhaite installer la borne doit, en plus de l'accord écrit de l'éditeur :

| Service                        | Condition à respecter                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| Open-Meteo                     | L'API gratuite est réservée à un usage non commercial : souscrire une offre commerciale             |
| Tuiles OpenStreetMap           | La politique d'usage interdit les usages intensifs : passer par un fournisseur de tuiles            |
| Serveurs d'itinéraires FOSSGIS | Service communautaire sans garantie : héberger son propre serveur OSRM ou passer par un fournisseur |
| franceinfo (RSS)               | Vérifier auprès de France Télévisions les conditions d'affichage dans un lieu professionnel         |
| CoinGecko, CityBikes           | Vérifier leurs conditions d'utilisation pour un usage commercial                                    |

Les sources publiques françaises (API Adresse, RTE éCO2mix, jours fériés, calendrier scolaire, contours IGN) sont sous Licence Ouverte Etalab : réutilisation libre, y compris commerciale, avec mention de la source.

## Données personnelles (RGPD)

**Aucune donnée personnelle n'est collectée ni conservée par l'application.**

| Question                             | Réponse                                                                                                                                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compte, inscription                  | Aucun                                                                                                                                                                                                                         |
| Cookies, traceurs, mesure d'audience | Aucun ; aucun bandeau de consentement n'est donc nécessaire                                                                                                                                                                   |
| Stockage dans le navigateur          | Aucun (ni `localStorage`, ni cookies, ni base locale)                                                                                                                                                                         |
| Ce que saisit un visiteur            | Ville et adresses, envoyées uniquement au service de recherche ou d'itinéraire concerné, gardées **en mémoire** puis **effacées après 30 secondes d'inactivité**                                                              |
| Adresse IP                           | Comme pour toute page web, les services de données contactés reçoivent l'adresse IP de l'appareil ; ils la traitent selon leur propre politique                                                                               |
| Hébergement de la démo               | GitHub Pages enregistre l'adresse IP des visiteurs pour la sécurité du service, selon la [déclaration de confidentialité de GitHub](https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement) |
| Polices de caractères                | Inter et Outfit, hébergées avec l'application : aucune requête vers un service de polices externe                                                                                                                             |
| Liens et QR codes                    | Ils ouvrent des services tiers (Google Maps, franceinfo…), soumis à leurs propres règles                                                                                                                                      |

L'éditeur ne détenant aucune donnée, il n'y a rien à consulter, rectifier ou supprimer chez lui. Toute personne peut adresser une réclamation à la [CNIL](https://www.cnil.fr). Une entreprise qui installe la borne devient responsable de son propre déploiement (réseau, journalisation du serveur, affichage dans ses locaux).

## Propriété intellectuelle des contenus tiers

- **Bibliothèques** : toutes sous licences permissives (MIT, ISC, BSD, Apache 2.0). Leur texte de licence est reproduit dans [`THIRD_PARTY_NOTICES.txt`](../public/THIRD_PARTY_NOTICES.txt), généré à chaque build et publié avec l'application.
- **Polices** : Inter et Outfit, sous [SIL Open Font License 1.1](https://openfontlicense.org), embarquées dans l'application. Leur licence est jointe dans [`src/assets/fonts`](../src/assets/fonts) et reproduite dans `THIRD_PARTY_NOTICES.txt`.
- **Données** : chaque source est citée avec ses conditions dans [CREDITS.md](../CREDITS.md) et dans l'application. Les sources qui l'exigent (Open-Meteo, OpenStreetMap, CoinGecko, RTE) sont aussi citées directement à l'écran, à côté de leurs données.
- **Presse** : seuls les **titres** des articles franceinfo sont affichés, avec un lien vers l'article d'origine. Les résumés et les photos ne sont pas repris, car ils relèvent du droit voisin des éditeurs de presse (Code de la propriété intellectuelle, art. L218-2).
- **Marques** : Google Maps, Waze, OpenStreetMap, franceinfo et les autres noms cités appartiennent à leurs propriétaires. L'application propose seulement des liens et n'est affiliée à aucun d'eux.
- **Icônes et visuels** : icônes Lucide (ISC) ; le logo, les deux icônes dessinées pour le projet et la charte graphique sont des créations originales qui appartiennent au projet.

## Limites de responsabilité

Les informations sont fournies **à titre indicatif**, sans garantie d'exactitude, d'exhaustivité ni de disponibilité :

- les prévisions météo, la qualité de l'air et le pollen proviennent de modèles ; les seuils de pollen et d'intensité carbone sont des **repères indicatifs** ;
- les durées en voiture sont calculées **hors trafic** ; les émissions de CO₂ sont des **moyennes** (ADEME) ;
- les conseils vestimentaires et les recommandations de transport sont **des suggestions**, pas des consignes de sécurité ;
- les cours et taux de change peuvent être décalés et **ne constituent pas un conseil en investissement**.

## Accessibilité

Le projet suit les bonnes pratiques d'accessibilité : navigation au clavier, contrastes élevés, libellés pour les lecteurs d'écran, résumés textuels des graphiques, respect de la préférence « réduire les animations ». En tant que projet personnel, il n'est pas soumis à l'obligation légale de conformité au RGAA, qui concerne les organismes publics et certaines grandes entreprises.
