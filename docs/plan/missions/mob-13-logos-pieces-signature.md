# Mission MOB-13 : logos des tuiles, pièces jointes sur données mobiles, signature

| | |
|---|---|
| Qui | la session Claude de l'avenant 5 (version C), qui tient les écrans ; Codex pour la partie serveur de la signature si le chef la vise |
| Fonctions | lots **13h** (logos), **13i** (pièces jointes), **13j** (signature), en **avenant 6** de la version C |
| Branche | `feat/mob-ab-c` (après 13e, 13f, le lot 12 et 13g) |
| Taille | S chacun ; 13h et 13i sans serveur ; 13j sans migration en V1 |
| Plan | l'avenant 6, écrit par la session dans `docs/conception/application/`, visé par le coordinateur (S, sans migration) |
| Relecture | le coordinateur ; recette de Cursor sur l'émulateur ensuite |
| Décision | chef, 13 déc. (`docs/plan/decisions.md`, « App : logos des modules », « pièces jointes sur données mobiles », « signature de l'auteur ») |

## 13h : les tuiles portent les logos des modules

- Les tuiles de `navigation/FeuilleApplications.jsx` prennent les logos de `shared/icones/modules/` : `cours`, `presences` (absences), `evaluations` (examens), `planning` (calendrier), `stages`, `bibliotheque`, puis `projets` et `idees` quand Fahd les aura livrés (VIT-09e).
- Rendu par `react-native-svg` (déjà une dépendance). Le plan dit comment les SVG du dossier partagé arrivent dans l'app (import transformé, ou composants générés) **sans nouvelle dépendance** ; s'il en faut une (par exemple un transformateur SVG pour Metro), la question remonte au chef.
- Quand VIT-09e sera fusionnée, les logos de Fahd remplacent les actuels sous les mêmes noms : rien à changer dans l'app.

## 13i : pièces jointes et données mobiles

- En Wi-Fi : la pièce jointe d'une annonce ou d'un événement se télécharge d'office (comportement actuel).
- Sur données mobiles (`expo-network`, déjà installé) : la pièce affiche un bouton « Télécharger (poids) » ; rien ne part sans appui.
- Réglage dans Compte : « Toujours télécharger les pièces jointes », éteint par défaut, gardé sur l'appareil.
- Tests : choix selon le type de réseau, réglage allumé ou éteint, réseau inconnu traité comme données mobiles.

## 13j : signature de l'auteur

- L'annonce se termine par un bloc de signature (nom de l'auteur, puis son rôle), à la place du rôle affiché en tête (« Admin SCOLARITE »).
- V1 : avec ce que le serveur renvoie déjà (nom, rôle). Si le nom n'est pas dans la réponse de l'annonce, l'ajouter est un petit lot serveur sans migration (Codex), à décrire dans l'avenant.
- La fonction et le service de l'auteur n'existent pas dans le schéma : les ajouter demande une migration, **au chef** ; pas dans ce lot.

## Périmètre d'écriture

- `mobile/src/navigation/`, `mobile/src/annonce/`, `mobile/src/ui/`, `mobile/app/` (écrans touchés), `mobile/src/i18n.js` (clés `app.applications.*`, `app.pieces.*`, `app.signature.*`), leurs tests ;
- `docs/conception/application/mob-ab-c-avenant-6.md` ; la fiche de session.
- Jamais : `shared/icones/` (Fahd), `docs/plan/suivi.md`.

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 13 déc. | coordinateur | fiche écrite d'après les réponses du chef ; à remettre à la session de l'avenant 5 après le lot 12 |
| 13 déc., 21 h 25 | coordinateur | 13g fini ; ajouter à l'avenant 6 le lot **13k** (affiche des annonces par le téléchargement authentifié) et l'isolement de la copie gardée par école et par compte, purgée à la déconnexion ; session neuve à ouvrir par le chef |
