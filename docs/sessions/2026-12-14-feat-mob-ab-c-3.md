# Session du 2026-12-14 (3) · MOB-13, lot 13s · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | voir `git log -1` |

## Objectif de la session

Vérifier à l'émulateur les lots 13p, 13q et 13r (déjà codés), puis rendre le logo de l'école lisible en thème sombre. Le chef a validé le lot 13s par « Vas y ».

## Plan

[mob-ab-c-lot-13s-logo-sombre.md](../conception/application/mob-ab-c-lot-13s-logo-sombre.md), commit `15383038`. Un seul logo, dessiné pour un fond clair : en thème sombre, `BadgeEcole` le pose sur `THEMES.clair.couleurs.cellule` (rayon `rayons.xs`, 6 px sur les côtés, 2 px en haut et en bas). Le thème clair ne gagne pas de plaque.

## Fait

| Commit | Contenu |
|---|---|
| `15383038` | plan court du lot 13s, visé par le chef |
| voir `git log -1` | code : plaque en thème sombre, test, puce du module |

## Vérifié

- `npm test -- __tests__/badge-ecole.test.js` depuis `mobile/` : 1 suite, 5 tests, verts (les quatre cas déjà là, plus la plaque limitée au thème sombre).
- Émulateur `hestim_pixel` (`emulator-5554`, 1080 × 2400), Expo Go, compte de démo (étudiant du groupe 4A IIIA). Serveur de démo sur le port 5000, base locale `planner_mobabc`. Captures hors dépôt : `..\travaux-planner\captures\mob-13pqr\`. Aucun mot de passe dans les captures.

| Lot | Vu à l'écran | Résultat |
|---|---|---|
| 13p | après un rafraîchissement, deux cartes : séance annulée aujourd'hui (14 déc., Réseaux, fictive) et séance reportée demain (15 déc., Bases de données NoSQL) | **bon**, clair et sombre |
| 13q | serveur arrêté : le fil reste, « Hors connexion. Mis à jour à 11 h 17. », bouton « Réessayer », « Tout marquer comme lu » masqué | **bon** |
| 13r | copie locale effacée, Wi-Fi : `Consignes.pdf` (4,0 Mo) repart seul et s'ouvre (fichier de 4 190 888 octets) | **bon** |
| 13s | Aujourd'hui et Compte en sombre : le logo est sur une plaque blanche, le mot se lit. En clair : le logo est sur le fond de l'écran, sans plaque | **bon** |

Non revu cette fois : le bouton du PDF quand seules les données mobiles sont là ; la purge du cache à la déconnexion ; le texte à 200 % et TalkBack en recette formelle. Au premier affichage d'Aujourd'hui le bandeau manquait, puis il est apparu après redémarrage du serveur et un vrai rafraîchissement : pas retenu comme défaut, la coupure réseau était dans le même créneau.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| — | lot 13s | le chef, « Vas y » | close |

## État laissé

- MOB-13 : lots 13p, 13q, 13r et 13s codés ; 13p, 13q (hors déconnexion), 13r (Wi-Fi) et 13s vus à l'émulateur.
- Émulateur laissé sur Aujourd'hui, thème Clair. Metro et le serveur de démo tournent encore (port 5000).
- Branche non poussée.

## Reste à faire, dans l'ordre

1. Le chef pousse `feat/mob-ab-c`.
2. Écarts encore ouverts, chacun avec un plan court si le chef le demande : le message après une coupure de téléchargement ; les titres du Planning coupés à 200 % ; les icônes Lucide de Projets et d'Idées ; la barre d'onglets à 200 % ; le réglage Auto face au thème sombre du système, sur un vrai téléphone ; « Tout marquer comme lu » quand une seule alerte est non lue.
3. Recette T1 à T3 (droite-à-gauche, TalkBack, texte à 200 %) : elle attend le signal du coordinateur, fiche `docs/recette/mob-12-recette-c.md`.
4. Champ « type » des notifications côté serveur : encore une proposition pour le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-13 (bloc D), lot 13s, du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/application/mob-ab-c-lot-13s-logo-sombre.md
et cette fiche (docs/sessions/2026-12-14-feat-mob-ab-c-3.md).
Fait : lots 13p, 13q, 13r et 13s codés. À l'émulateur hestim_pixel : bandeau 13p (clair et sombre),
fil 13q hors réseau, PDF de projet 13r sur Wi-Fi, logo 13s lisible en sombre (plaque blanche) et sans plaque en clair.
Tests du badge : 5/5. Émulateur laissé en thème Clair. Branche non poussée.
Reste : le push par le chef, puis les écarts encore ouverts (message de coupure, titres du Planning à 200 %,
icônes Lucide de Projets et d'Idées, barre d'onglets à 200 %, Auto face au thème du système sur un vrai téléphone,
« Tout marquer comme lu » avec une seule alerte non lue). La recette T1–T3 attend le signal du coordinateur.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; git add <fichiers> ;
jamais .agents/, backend/.expo/ ni skills-lock.json ;
le mot de passe du compte de démo reste dans prive\ ; fiche de session à jour en fin de session ;
suivi.md et decisions.md non modifiés ; jamais de git push.
```
