<!-- Généré par shared/charte/generer.mjs, version 8, empreinte b8f76a01c43f : ne pas modifier ; changer shared/charte/jetons.json -->
# Charte de Planner

Guide généré depuis [jetons.json](jetons.json), version 8. Couleurs du logo relevées sur les SVG officiels du chef (18 nov., originaux dans shared/charte/logos-officiels/) ; bleu-profond : même teinte que bleu, plus sombre. Teintes des applications (version 3, VIT-09a) : celles de la grille d'UIX-09, converties en hexadécimal (logos de VIT-09a). Statuts, lignes des filières et panneau (version 4, UIX-10b) : valeurs d'avant la charte, sauf le panneau, qui passe au fond « ecran ». Pas du téléphone et scène des jeux (version 7, MOB-15b) : deux pas de 4 et 12 px hors du site ; couleurs de la scène telles qu'affichées avant la charte. Le jeton de texte à 12 px (version 8, MOB-12) est réservé au téléphone. Augmenter « version » à chaque valeur changée, puis lancer node shared/charte/generer.mjs.

## Changer une valeur

1. Modifier `shared/charte/jetons.json` et augmenter `version`.
2. Lancer `node shared/charte/generer.mjs` : il vérifie chaque paire de contraste, puis réécrit `vitrine/src/styles/jetons.css` et ce guide.
3. Commiter la source et les deux sorties. En CI, `node shared/charte/generer.mjs --verifier` échoue si une sortie n'est plus à jour ou si une paire passe sous son seuil.

Ne jamais retoucher une sortie à la main. La colonne « Site » marque les jetons écrits dans le CSS du site vitrine ; les autres servent aux applications, qui les lisent par `shared/charte/index.js`.

## Couleurs

| Jeton | Valeur | Rôle | Logo | Site |
|---|---|---|---|---|
| `bleu-nuit` | `#17395C` | couleur principale du logo : titres, bandeaux, fonds forts | oui | oui |
| `bleu` | `#2A679F` | liens, boutons et accents sur fond clair ; contour du focus | oui | oui |
| `bleu-profond` | `#21507C` | survol et appui des boutons bleus | oui | oui |
| `bleu-clair` | `#A6CAEE` | texte et accents sur bleu nuit ou sur l'écran ; action du mode sombre | oui | oui |
| `blanc` | `#FFFFFF` | fond des pages et des cartes ; texte sur les bleus foncés | oui | oui |
| `encre` | `#1D1D1F` | texte courant | oui | oui |
| `gris-fond` | `#F2F5F9` | fond des sections alternées et des panneaux clairs | — | oui |
| `gris-texte` | `#5A6472` | texte secondaire : légendes, aides, dates | — | oui |
| `gris-trait` | `#D9E0E8` | filets décoratifs seulement (1,3:1 sur blanc) ; jamais le bord d'un champ | — | oui |
| `bleu-pale` | `#C9DBEF` | texte doux sur bleu nuit ; fond de sélection | — | oui |
| `ecran` | `#0F1A2B` | fond des écrans d'appareil et du panneau ; fond du mode sombre | — | oui |
| `trait-fort` | `#7D8A9C` | bord des champs et des commandes (WCAG 1.4.11), en clair et en sombre | — | — |
| `bleu-vif` | `#3B82D6` | accent de repli d'une école sans couleurs (D-21) : 3:1 sur blanc et sur l'écran | — | — |
| `jeu` | `#FFC83D` | accent des jeux et du Studio quiz : podium, bouton « Jouer », célébrations ; jamais du texte sur blanc, texte bleu nuit dessus | — | — |

## Mode sombre

Le fond du mode sombre est `ecran` ; l'action est `bleu-clair`, avec le texte `ecran` dessus. Le site vitrine n'a pas de mode sombre.

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `surface-sombre` | `#172338` | cartes et cases du mode sombre, posées sur l'écran (le fond du sombre est « ecran ») | — |
| `texte-sombre` | `#EDF1F7` | texte courant du mode sombre | — |
| `texte-sombre-second` | `#A9B6C8` | texte secondaire du mode sombre | — |
| `focus-sombre` | `#7FB0E6` | contour du focus en mode sombre (l'action du sombre est « bleu-clair », texte « ecran » dessus) | — |

## Teintes des applications (logos)

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `app-cours` | `#2F3475` | tuile du module Espace de cours | — |
| `app-cours-fonce` | `#1F224D` | ton foncé de la tuile Espace de cours | — |
| `app-vacataires` | `#756E2F` | tuile du module Vacataires et heures | — |
| `app-vacataires-fonce` | `#4D481F` | ton foncé de la tuile Vacataires et heures | — |
| `app-evaluations` | `#542F75` | tuile du module Évaluations, crédits et jurys | — |
| `app-evaluations-fonce` | `#371F4D` | ton foncé de la tuile Évaluations, crédits et jurys | — |
| `app-inscriptions` | `#2F7533` | tuile du module Inscriptions | — |
| `app-inscriptions-fonce` | `#1F4D22` | ton foncé de la tuile Inscriptions | — |
| `app-documents` | `#3E752F` | tuile du module Documents vérifiables | — |
| `app-documents-fonce` | `#294D1F` | ton foncé de la tuile Documents vérifiables | — |
| `app-stages` | `#75592F` | tuile du module Stages | — |
| `app-stages-fonce` | `#4D3A1F` | ton foncé de la tuile Stages | — |
| `app-frais` | `#53752F` | tuile du module Frais et caisse | — |
| `app-frais-fonce` | `#364D1F` | ton foncé de la tuile Frais et caisse | — |
| `app-formation` | `#752F70` | tuile du module Formation et financeurs | — |
| `app-formation-fonce` | `#4D1F4A` | ton foncé de la tuile Formation et financeurs | — |
| `app-familles` | `#752F3B` | tuile du module Vie scolaire et familles | — |
| `app-familles-fonce` | `#4D1F27` | ton foncé de la tuile Vie scolaire et familles | — |
| `app-etat` | `#752F4D` | tuile du module Échanges avec l’État | — |
| `app-etat-fonce` | `#4D1F32` | ton foncé de la tuile Échanges avec l’État | — |
| `app-paiements` | `#67752F` | tuile du module Paiements en ligne | — |
| `app-paiements-fonce` | `#434D1F` | ton foncé de la tuile Paiements en ligne | — |
| `app-pilotage` | `#672F75` | tuile du module Pilotage | — |
| `app-pilotage-fonce` | `#431F4D` | ton foncé de la tuile Pilotage | — |
| `app-presences` | `#2F7548` | tuile du module Présences | — |
| `app-presences-fonce` | `#1F4D2F` | ton foncé de la tuile Présences | — |
| `app-planning` | `#0B66D6` | logo de l'application Emploi du temps : ton clair du dégradé de la tuile | — |
| `app-planning-fonce` | `#212F82` | logo de l'application Emploi du temps : ton foncé du dégradé et ombres | — |
| `app-pedagogie` | `#007B80` | logo de l'application Enseignements : ton clair du dégradé de la tuile | — |
| `app-pedagogie-fonce` | `#00475C` | logo de l'application Enseignements : ton foncé du dégradé et ombres | — |
| `app-personnes` | `#775EBA` | logo de l'application Personnes : ton clair du dégradé de la tuile | — |
| `app-personnes-fonce` | `#3F3687` | logo de l'application Personnes : ton foncé du dégradé et ombres | — |
| `app-etablissement` | `#3C638C` | logo de l'application Établissement : ton clair du dégradé de la tuile | — |
| `app-etablissement-fonce` | `#20385C` | logo de l'application Établissement : ton foncé du dégradé et ombres | — |
| `app-annonces` | `#AE532D` | logo de l'application Annonces : ton clair du dégradé de la tuile | — |
| `app-annonces-fonce` | `#75201C` | logo de l'application Annonces : ton foncé du dégradé et ombres | — |
| `app-activites` | `#A94088` | logo de l'application Quiz et jeux : ton clair du dégradé de la tuile | — |
| `app-activites-fonce` | `#5E256D` | logo de l'application Quiz et jeux : ton foncé du dégradé et ombres | — |
| `app-bibliotheque` | `#077952` | logo de l'application Bibliothèque : ton clair du dégradé de la tuile | — |
| `app-bibliotheque-fonce` | `#004C3B` | logo de l'application Bibliothèque : ton foncé du dégradé et ombres | — |

## Typographie

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `police` | `'Inter Variable', Inter, system-ui, sans-serif` | seule famille : Inter variable pour le site, Inter des paquets déjà installés pour le web et le mobile | oui |
| `titre-geant` | `clamp(3rem, 2rem + 5vw, 6rem)` | titre d'ouverture des pages publiques | oui |
| `titre-grand` | `clamp(2.5rem, 1.75rem + 3.5vw, 4.5rem)` | titres de section des pages publiques et des accueils | oui |
| `titre-moyen` | `clamp(1.75rem, 1.4rem + 1.6vw, 2.5rem)` | sous-titres des pages publiques | oui |
| `texte-accroche` | `clamp(1.1875rem, 1.05rem + 0.6vw, 1.3125rem)` | texte d'accroche sous un titre | oui |
| `texte` | `1.0625rem` | texte courant (17 px) : site, web et text-base du téléphone | oui |
| `texte-petit` | `0.875rem` | légendes et mentions | oui |
| `texte-mini` | `0.75rem` | libellés de la barre d'onglets, pastilles et mentions de l'application | — |
| `interligne-titre` | `1.05` | interligne des titres | oui |
| `interligne-texte` | `1.5` | interligne du texte | oui |
| `titre-gestion-grand` | `1.75rem` | titre de page des écrans de gestion (échelle fixe, plus serrée) | — |
| `titre-gestion-moyen` | `1.375rem` | titre de bloc des écrans de gestion | — |
| `titre-gestion-petit` | `1.125rem` | intertitre des écrans de gestion | — |

## Espaces et largeurs

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `espace-0-5` | `0.25rem` | écart le plus serré du téléphone (4 px) : une icône et son texte, les lignes d'un bloc | — |
| `espace-1` | `0.5rem` | écart le plus serré | oui |
| `espace-1-5` | `0.75rem` | écart serré du téléphone (12 px) : entre les lignes d'une liste, marge d'une carte compacte | — |
| `espace-2` | `1rem` | écart courant | oui |
| `espace-3` | `1.5rem` | écart entre blocs voisins | oui |
| `espace-4` | `2.5rem` | écart entre groupes | oui |
| `espace-5` | `4rem` | écart le plus large | oui |
| `espace-section` | `clamp(5rem, 3rem + 8vw, 10rem)` | marge haute et basse d'une section | oui |
| `gouttiere` | `clamp(1rem, 0.5rem + 2.5vw, 2.5rem)` | marge latérale de la page | oui |
| `largeur-lecture` | `44rem` | largeur maximale d'un texte à lire | oui |
| `largeur-contenu` | `76rem` | largeur maximale du contenu | oui |
| `hauteur-entete` | `3.25rem` | hauteur de l'en-tête | oui |

## Rayons

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `rayon-petit` | `0.75rem` | petites cartes et vignettes (12 px) | oui |
| `rayon` | `1.25rem` | cartes (20 px) | oui |
| `rayon-grand` | `2rem` | grands panneaux et appareils (32 px) | oui |
| `rayon-pilule` | `999px` | boutons et puces arrondis | oui |
| `rayon-commande` | `0.5rem` | champs, boutons et puces de la gestion dense (8 px) | — |

## Ombres

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `ombre-carte` | `0 1px 2px rgb(23 57 92 / 6%), 0 8px 24px rgb(23 57 92 / 8%)` | ombre des cartes | oui |
| `ombre-appareil` | `0 30px 60px -20px rgb(23 57 92 / 35%)` | ombre des appareils mis en scène | oui |

## Mouvement

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `duree` | `200ms` | durée normale d'une transition | oui |
| `courbe` | `cubic-bezier(0.22, 1, 0.36, 1)` | courbe de toutes les transitions | oui |
| `duree-rapide` | `120ms` | durée rapide (survol, appui) | — |
| `duree-lente` | `320ms` | durée lente (ouverture d'un panneau) | — |
| `courbe-tableau` | `[0.22, 1, 0.36, 1]` | la même courbe, en tableau, pour Motion (web) et Reanimated (mobile) | — |

## Statuts des séances

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `statut-planifie` | `#3F4759` | séance planifiée : texte et pastille, sur les écrans clairs | — |
| `statut-planifie-fond` | `#EEF0F5` | séance planifiée : fond de la pastille | — |
| `statut-confirme` | `#137D3F` | séance confirmée : texte et pastille | — |
| `statut-confirme-fond` | `#E7F4EC` | séance confirmée : fond de la pastille | — |
| `statut-reporte` | `#B4410C` | séance reportée ou à reprogrammer : texte et pastille | — |
| `statut-reporte-fond` | `#FDEFE7` | séance reportée ou à reprogrammer : fond de la pastille | — |
| `statut-annule` | `#B5161C` | séance annulée : texte et pastille | — |
| `statut-annule-fond` | `#FCE8E9` | séance annulée : fond de la pastille | — |
| `statut-realise` | `#5B6272` | séance réalisée : texte et pastille | — |
| `statut-realise-fond` | `#F1F2F5` | séance réalisée : fond de la pastille | — |

## Lignes des filières

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `ligne-1` | `#3B63E0` | couleur de ligne d'une filière (la même filière garde la même couleur partout) ; jamais orange, rouge ni vert, réservés aux statuts | — |
| `ligne-2` | `#1592C9` | couleur de ligne d'une filière | — |
| `ligne-3` | `#0F8A7E` | couleur de ligne d'une filière | — |
| `ligne-4` | `#7048C9` | couleur de ligne d'une filière | — |
| `ligne-5` | `#B03A8C` | couleur de ligne d'une filière | — |
| `ligne-6` | `#46508F` | couleur de ligne d'une filière | — |
| `ligne-inconnue` | `#6B6B72` | ligne d'une séance sans filière connue | — |

## Panneau des départs

Le panneau reste sombre, même en thème clair : fond `ecran`, cases `surface-sombre`, lettres `texte-sombre` et `texte-sombre-second`, cadre à la couleur de l'école ou `bleu-nuit`. Seules ses couleurs propres sont ici.

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `panneau-charniere` | `#0C121C` | charnière des volets : surface-sombre mêlée de noir (décor, sans exigence de contraste) ; fond du panneau : ecran ; cases : surface-sombre ; lettres : texte-sombre et texte-sombre-second | — |
| `panneau-joint` | `#2C384B` | joints et filets du panneau : surface-sombre mêlée de texte-sombre (décor) | — |
| `lampe-en-cours` | `#3FCB74` | lampe et texte « en cours » ou « confirmé » sur le panneau | — |
| `lampe-retard` | `#F26322` | lampe et texte « reporté » sur le panneau | — |
| `lampe-annule` | `#FF5A5F` | lampe et texte « annulé » sur le panneau | — |
| `pas-volet` | `28ms` | décalage entre deux caractères dans la cascade des volets (hors de la famille mouvement, que l'empreinte de la vidéo du site couvre) | — |

## Scène des jeux

La scène des jeux est la même en clair et en sombre : ciel `bleu-nuit`, texte `blanc`. Seules ses couleurs propres sont ici. Avec les couleurs de l'école, l'application calcule la scène et garde 4,5:1 pour son texte.

| Jeton | Valeur | Rôle | Site |
|---|---|---|---|
| `scene-collines` | `#0D1F33` | collines et arbres de la scène des jeux (décor) | — |
| `scene-nuages` | `#3A5774` | nuages de la scène (décor, mais du texte peut passer dessus) | — |
| `scene-texte-attenue` | `#D1D7DE` | texte secondaire écrit sur la scène : points, « /20 », bonnes réponses | — |

## Contrastes vérifiés

Seuils WCAG 2.2 : 4,5:1 pour le texte, 3:1 pour les traits, le focus et les composants. Le rapport est calculé sans arrondi ; il est arrondi ici pour la lecture.

### Clair

| Texte ou trait | Fond | Rapport | Seuil |
|---|---|---|---|
| `encre` | `blanc` | 16,83:1 | 4,5:1 |
| `encre` | `gris-fond` | 15,39:1 | 4,5:1 |
| `gris-texte` | `blanc` | 6,00:1 | 4,5:1 |
| `gris-texte` | `gris-fond` | 5,49:1 | 4,5:1 |
| `bleu` | `blanc` | 5,93:1 | 4,5:1 |
| `bleu` | `gris-fond` | 5,43:1 | 4,5:1 |
| `blanc` | `bleu` | 5,93:1 | 4,5:1 |
| `blanc` | `bleu-profond` | 8,39:1 | 4,5:1 |
| `blanc` | `bleu-nuit` | 11,82:1 | 4,5:1 |
| `bleu-clair` | `bleu-nuit` | 6,93:1 | 4,5:1 |
| `bleu-pale` | `bleu-nuit` | 8,37:1 | 4,5:1 |
| `bleu-nuit` | `blanc` | 11,82:1 | 4,5:1 |
| `bleu-nuit` | `bleu-clair` | 6,93:1 | 4,5:1 |
| `blanc` | `ecran` | 17,46:1 | 4,5:1 |
| `bleu-clair` | `ecran` | 10,23:1 | 4,5:1 |
| `trait-fort` | `blanc` | 3,51:1 | 3:1 |
| `trait-fort` | `gris-fond` | 3,21:1 | 3:1 |
| `bleu-vif` | `blanc` | 3,93:1 | 3:1 |
| `bleu-nuit` | `jeu` | 7,65:1 | 4,5:1 |
| `statut-planifie` | `statut-planifie-fond` | 8,16:1 | 4,5:1 |
| `statut-planifie` | `blanc` | 9,30:1 | 4,5:1 |
| `statut-planifie` | `gris-fond` | 8,51:1 | 4,5:1 |
| `statut-confirme` | `statut-confirme-fond` | 4,60:1 | 4,5:1 |
| `statut-confirme` | `blanc` | 5,21:1 | 4,5:1 |
| `statut-confirme` | `gris-fond` | 4,76:1 | 4,5:1 |
| `statut-reporte` | `statut-reporte-fond` | 5,05:1 | 4,5:1 |
| `statut-reporte` | `blanc` | 5,67:1 | 4,5:1 |
| `statut-reporte` | `gris-fond` | 5,19:1 | 4,5:1 |
| `statut-annule` | `statut-annule-fond` | 5,77:1 | 4,5:1 |
| `statut-annule` | `blanc` | 6,78:1 | 4,5:1 |
| `statut-annule` | `gris-fond` | 6,20:1 | 4,5:1 |
| `statut-realise` | `statut-realise-fond` | 5,46:1 | 4,5:1 |
| `statut-realise` | `blanc` | 6,11:1 | 4,5:1 |
| `statut-realise` | `gris-fond` | 5,59:1 | 4,5:1 |
| `ligne-1` | `blanc` | 5,19:1 | 3:1 |
| `ligne-2` | `blanc` | 3,51:1 | 3:1 |
| `ligne-3` | `blanc` | 4,24:1 | 3:1 |
| `ligne-4` | `blanc` | 6,07:1 | 3:1 |
| `ligne-5` | `blanc` | 5,48:1 | 3:1 |
| `ligne-6` | `blanc` | 7,49:1 | 3:1 |
| `ligne-inconnue` | `blanc` | 5,29:1 | 3:1 |
| `blanc` | `app-cours` | 11,24:1 | 4,5:1 |
| `blanc` | `app-cours-fonce` | 15,06:1 | 4,5:1 |
| `blanc` | `app-vacataires` | 5,21:1 | 4,5:1 |
| `blanc` | `app-vacataires-fonce` | 9,28:1 | 4,5:1 |
| `blanc` | `app-evaluations` | 10,29:1 | 4,5:1 |
| `blanc` | `app-evaluations-fonce` | 14,33:1 | 4,5:1 |
| `blanc` | `app-inscriptions` | 5,66:1 | 4,5:1 |
| `blanc` | `app-inscriptions-fonce` | 9,80:1 | 4,5:1 |
| `blanc` | `app-documents` | 5,54:1 | 4,5:1 |
| `blanc` | `app-documents-fonce` | 9,65:1 | 4,5:1 |
| `blanc` | `app-stages` | 6,51:1 | 4,5:1 |
| `blanc` | `app-stages-fonce` | 10,82:1 | 4,5:1 |
| `blanc` | `app-frais` | 5,31:1 | 4,5:1 |
| `blanc` | `app-frais-fonce` | 9,38:1 | 4,5:1 |
| `blanc` | `app-formation` | 8,76:1 | 4,5:1 |
| `blanc` | `app-formation-fonce` | 13,04:1 | 4,5:1 |
| `blanc` | `app-familles` | 9,43:1 | 4,5:1 |
| `blanc` | `app-familles-fonce` | 13,63:1 | 4,5:1 |
| `blanc` | `app-etat` | 9,25:1 | 4,5:1 |
| `blanc` | `app-etat-fonce` | 13,48:1 | 4,5:1 |
| `blanc` | `app-paiements` | 5,05:1 | 4,5:1 |
| `blanc` | `app-paiements-fonce` | 9,05:1 | 4,5:1 |
| `blanc` | `app-pilotage` | 9,37:1 | 4,5:1 |
| `blanc` | `app-pilotage-fonce` | 13,62:1 | 4,5:1 |
| `blanc` | `app-presences` | 5,59:1 | 4,5:1 |
| `blanc` | `app-presences-fonce` | 9,72:1 | 4,5:1 |
| `blanc` | `app-planning` | 5,40:1 | 4,5:1 |
| `blanc` | `app-planning-fonce` | 11,71:1 | 4,5:1 |
| `blanc` | `app-pedagogie` | 5,07:1 | 4,5:1 |
| `blanc` | `app-pedagogie-fonce` | 10,21:1 | 4,5:1 |
| `blanc` | `app-personnes` | 5,13:1 | 4,5:1 |
| `blanc` | `app-personnes-fonce` | 10,05:1 | 4,5:1 |
| `blanc` | `app-etablissement` | 6,26:1 | 4,5:1 |
| `blanc` | `app-etablissement-fonce` | 11,79:1 | 4,5:1 |
| `blanc` | `app-annonces` | 5,15:1 | 4,5:1 |
| `blanc` | `app-annonces-fonce` | 10,61:1 | 4,5:1 |
| `blanc` | `app-activites` | 5,56:1 | 4,5:1 |
| `blanc` | `app-activites-fonce` | 10,71:1 | 4,5:1 |
| `blanc` | `app-bibliotheque` | 5,43:1 | 4,5:1 |
| `blanc` | `app-bibliotheque-fonce` | 10,01:1 | 4,5:1 |

### Sombre

| Texte ou trait | Fond | Rapport | Seuil |
|---|---|---|---|
| `texte-sombre` | `ecran` | 15,40:1 | 4,5:1 |
| `texte-sombre` | `surface-sombre` | 13,89:1 | 4,5:1 |
| `texte-sombre-second` | `ecran` | 8,49:1 | 4,5:1 |
| `texte-sombre-second` | `surface-sombre` | 7,66:1 | 4,5:1 |
| `ecran` | `bleu-clair` | 10,23:1 | 4,5:1 |
| `bleu-clair` | `surface-sombre` | 9,22:1 | 3:1 |
| `focus-sombre` | `ecran` | 7,69:1 | 3:1 |
| `focus-sombre` | `surface-sombre` | 6,94:1 | 3:1 |
| `trait-fort` | `ecran` | 4,98:1 | 3:1 |
| `trait-fort` | `surface-sombre` | 4,49:1 | 3:1 |
| `bleu-vif` | `ecran` | 4,45:1 | 3:1 |
| `jeu` | `ecran` | 11,29:1 | 3:1 |
| `lampe-en-cours` | `ecran` | 8,32:1 | 4,5:1 |
| `lampe-en-cours` | `surface-sombre` | 7,50:1 | 4,5:1 |
| `lampe-retard` | `ecran` | 5,47:1 | 4,5:1 |
| `lampe-retard` | `surface-sombre` | 4,94:1 | 4,5:1 |
| `lampe-annule` | `ecran` | 5,72:1 | 4,5:1 |
| `lampe-annule` | `surface-sombre` | 5,16:1 | 4,5:1 |

### Scène des jeux (clair et sombre)

| Texte ou trait | Fond | Rapport | Seuil |
|---|---|---|---|
| `blanc` | `bleu-nuit` | 11,82:1 | 4,5:1 |
| `scene-texte-attenue` | `bleu-nuit` | 8,16:1 | 4,5:1 |
| `blanc` | `scene-nuages` | 7,51:1 | 4,5:1 |
| `scene-texte-attenue` | `scene-nuages` | 5,18:1 | 4,5:1 |
| `blanc` | `scene-collines` | 16,65:1 | 4,5:1 |
| `scene-texte-attenue` | `scene-collines` | 11,49:1 | 4,5:1 |

## Paires interdites

| Texte | Fond | Rapport | Pourquoi |
|---|---|---|---|
| `bleu` | `bleu-pale` | 4,20:1 | texte bleu sur fond bleu pâle : sous 4,5:1 |
