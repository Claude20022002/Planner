# Session du 2026-12-18 · MOB-17 · `feat/mob-17-accueil-illustre`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-17-code` |
| Dernier commit | `9a23fc21` (le commit de cette fiche suit) |

## Objectif de la session

Coder la piste A, la nuée, sur l'adresse de l'école et la connexion, d'après le plan visé par le chef le 18 déc. à 15 h 03.

## Plan

`docs/conception/mobile/mob-17-accueil-illustre.md` sur `doc/mob-17-accueil-illustre` (commit `0a84bcbc`). Cette branche de code part de `origin/feat/mob-ab-c` (`c56df10c`). Les maquettes ne sont pas copiées ici.

## Fait

- `9a23fc21` — la nuée illustre l'adresse de l'école (formulaire et confirmation) et la connexion (y compris l'étape du code). Huit pictogrammes, fixes. La bande se retire sous 360 px ou dès l'échelle de texte 1,3. Les trois écrans de mot de passe ne reçoivent pas `decor`.

## Vérifié

- Jest de `mobile/` : 156 suites, 1 204 tests, verts. Une première passe a laissé deux timeouts (`absences-heures-type`, `deposer-envoi-reel`) ; isolés ils passent, et la relance complète est verte. Ces deux tests ne touchent pas MOB-17.
- ESLint : 0 erreur. 3 avertissements déjà présents dans `mobile/src/i18n.js`, aucun nouveau.
- Poids ajouté, fichiers sources (borne 200 Kio, soit 204 800 octets) : `pictogrammes.js` 4 703 octets, `Nuee.jsx` 3 911 octets, ensemble 8 614 octets, 3 105 octets une fois compressés. `react-native-svg` était déjà dans l'application. Aucune dépendance ajoutée au dépôt.
- Captures 390 × 844 dans `boites\cursor\sortie\apercus-mob-17\` : adresse et connexion, clair et sombre. Le mot de passe n'est pas saisi ; le champ reste vide. À 320 px, la connexion n'a plus les huit pictogrammes (2 SVG restants : les logos Planner). Fonds mesurés : clair `242,245,249` (`#F2F5F9`), sombre `15,26,43` (`#0F1A2B`).

Grille du § 9 de `docs/plan/regles-interface.md`, pour la PR :

1. Oui. Une action pleine : Continuer, ou Se connecter. Le reste est un lien.
2. Oui pour les champs et les boutons déjà là. Le décor ne prend pas le focus.
3. Non joué : axe-core n'est pas branché sur l'application. Le décor est hors du lecteur d'écran.
4. Oui. L'œil du mot de passe garde son nom. Les pictogrammes ne portent pas d'information.
5. Oui. Les cibles des boutons et de l'œil ne changent pas. Les pictogrammes ne se touchent pas.
6. Sans objet : rien à glisser.
7. Oui pour l'adresse : Annuler et Modifier restent. Aucune action nouvelle.
8. Inchangés : chargement, erreur, session ouverte.
9. Inchangés : les messages d'erreur sont ceux de MOB-07 et MOB-11.
10. Oui. Aucune chaîne nouvelle.
11. Inchangé : la vérification d'adresse garde son indicateur et Arrêter.
12. Oui à 320 px : la nuée part, Se connecter reste. Le survol ne sert pas.
13. Oui. La bande est en `direction: ltr` puis miroir (`scaleX: -1`) en droite à gauche. Pas de marge gauche ou droite.
14. Oui. Poids ci-dessus. Pas d'attente réseau ajoutée.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| — | aucune | | |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-17 → code fait, en attente de relecture. `suivi.md` n'est pas modifié sur cette branche.
- Chantier MOB : la relecture du coordinateur, puis le chef pousse. Base de la PR : `feat/mob-ab-c`, pas `main` (les écrans n'y sont pas).

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
2. Le chef pousse `feat/mob-17-accueil-illustre` et ouvre la PR vers `feat/mob-ab-c`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-17-code" push -u origin feat/mob-17-accueil-illustre
gh pr create --base feat/mob-ab-c --head feat/mob-17-accueil-illustre --title "MOB-17 : écrans d'accès illustrés" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-17 (mob-17-code) du chantier MOB, sur la branche feat/mob-17-accueil-illustre,
dans le dossier ..\travaux-planner\mob-17-code.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/mobile/mob-17-accueil-illustre.md (branche doc/mob-17-accueil-illustre)
et cette fiche (docs/sessions/2026-12-18-feat-mob-17-accueil-illustre.md).
Fait : piste A codée (9a23fc21), tests verts, captures dans la boîte.
Reste : relecture du coordinateur, puis push du chef vers feat/mob-ab-c.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
