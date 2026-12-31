# Mission MOB-17 · code des écrans d'accès illustrés (piste A, la nuée)

| | |
|---|---|
| Agent | agent de Cursor |
| Fonction | MOB-17, écrans de choix de l'école et de connexion illustrés |
| Plan validé | `docs/conception/mobile/mob-17-accueil-illustre.md` sur `doc/mob-17-accueil-illustre` (commit `0a84bcbc`), **visé par le chef le 18 déc. à 15 h 03** |
| Branche | `feat/mob-17-accueil-illustre`, prise de `origin/feat/mob-ab-c` (`c56df10c`) |
| Dossier | `..\travaux-planner\mob-17-code` |
| Écrit par | coordinateur, 18 déc. 2026 |

## Ce que le chef a retenu

- **Piste A, la nuée, sur les deux écrans** : l'adresse de l'école (formulaire et confirmation) et la connexion (y compris l'étape du code).
- Les cinq autres propositions telles quelles : les huit objets des maquettes ; pas d'animation ; nuée masquée dès l'échelle de texte 1,3 ou sous 360 px de large ; le logo reste celui de `connexion.jsx` ; les écrans de mot de passe (oublié, réinitialisation, changement) restent sans motif.
- La piste B n'est pas codée.

## Fichiers que vous pouvez écrire

Ceux du § 5 du plan, et eux seuls :

- `mobile/src/acces/pictogrammes.js` (créé) ;
- `mobile/src/acces/Nuee.jsx` (créé) ;
- `mobile/src/auth/Formulaire.jsx` (paramètre `decor` facultatif) ;
- `mobile/src/app/connexion.jsx` et `mobile/src/app/installation.jsx` ;
- `mobile/__tests__/acces-illustrations.test.js` (créé) ;
- la fiche de session `docs/sessions/2026-12-18-feat-mob-17-accueil-illustre.md`.

Les dessins de `docs/conception/mobile/mob-17/pictogrammes/` sont sur la branche du plan : les reprendre depuis `..\travaux-planner\mob-17-plan` (lecture seule). Ne pas copier ces maquettes sur la branche de code.

Hors périmètre : la navigation (`mobile/src/navigation/`, travail en cours sur `fix/mob-essai-01`), `shared/`, `suivi.md`, toute dépendance nouvelle.

## Terminé quand

1. Les critères du § 1 et les tests du § 8 du plan passent : Jest de `mobile/` en entier, ESLint sans nouvelle erreur.
2. Le poids ajouté au paquet est mesuré et noté dans la fiche (borne : 200 Kio).
3. Une capture par écran (adresse, connexion ; clair et sombre), prise dans le navigateur ou l'émulateur, est déposée dans `boites\cursor\sortie\apercus-mob-17\`, **sans aucune frappe de mot de passe filmée ni affichée**.
4. Les commits sont locaux, sans co-auteur, avec `git add <fichiers>` ; la fiche de session est commitée.
5. Le rapport dans `boites\cursor\sortie\` donne : commits, tests et chiffres, écarts au plan, questions.

Aucun `git push`, aucun `gh`.
