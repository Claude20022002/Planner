# MOB-24, lot A · Mes cours, page d'un cours, fiche de l'enseignant, projets

| | |
|---|---|
| Fonction | MOB-24, lot A (téléphone seulement) |
| Plan | [mob-24-page-du-cours.md](../../conception/application/mob-24-page-du-cours.md), **validé par le chef le 26 déc. 2026**, sur `etude/mob-24-page-du-cours` (`ba24bfe67`), avec sa maquette |
| Agent | session « Correctif N1 MOB-20 champ nom » |
| Branche | `feat/mob-24-a-mes-cours`, depuis `etude/mob-24-page-du-cours` à `ba24bfe67` ; fusionner `main` au signal de la coordination |
| Dossier | `..\travaux-planner\mob-24-a-mes-cours` |
| Passe après | le correctif de la PR #701 |

## À faire

Le lot A du § 5 du plan, § 4.1 à 4.5, et rien d'autre :

1. « Mes cours » trié par prochaine séance, avec la date à la place du point, et sans « 0 support ».
2. La page d'un cours en une seule page, sans onglet : prochaine séance, prof, supports, projet du cours, annonces. Les questions et les sondages ouverts restent sous la prochaine séance.
3. La fiche complète de l'enseignant. **La photo reçue (`avatar_url`) s'affiche** ; sinon les initiales. Test de régression.
4. « Mes projets » en deux groupes, « Projets de vos cours » et « Projets de l'année ».
5. Les anciens liens avec `partie=flux`, `supports`, `questions` ou `aPropos` ouvrent la page à la bonne hauteur.

Sans le lot B, le serveur ne donne ni titre, ni objectif, ni nature. **Ne rien inventer** : les supports restent par section, et la partie « Séances » ne s'affiche pas. Prévoir ces champs comme facultatifs.

## Fichiers que vous pouvez écrire

`mobile/src/app/cours/**`, `mobile/src/cours/**`, `mobile/src/app/projets/index.jsx`, `mobile/src/projets/lire.js`, `mobile/src/projets/textes.js`, `mobile/src/projets/api.js` (paramètre `limite`), les tests `mobile/__tests__/` de ces écrans, `docs/plan/modules/MOB-application.md` (une ligne), votre fiche de session.

`mobile/src/cours/Parties.jsx` sert aussi à la classe de l'enseignant (`app/classes/[classe].jsx`) : **ne pas le modifier ni le retirer**. `LigneFlux.jsx` reste au Fil de l'enseignant. `mobile/src/projets/depot.js` ne change pas.

## Conditions

- Textes du § 4.5, français et anglais, passés au skill unslop (`C:\Users\clusa\.agents\skills\unslop\SKILL.md`).
- 320 dp, texte à 200 %, droite à gauche, contraste en clair et en sombre ; les sept suites de règles.
- Un worker, une commande lourde à la fois ; ni Docker, ni émulateur, ni les ports 5000 et 8200 : le chef essaie l'application.
- Fichiers de moins de 300 lignes ; pas de co-auteur ; pas de push ; `suivi.md` non modifié.
- À la fin : fiche de session, SHA et chiffres à la coordination de Cursor.

## Relecture du 26 déc. : prête pour la PR

`54470c295`, tout le code lu. Relancés par la coordination : 5 suites, 41 tests verts. Crus sur parole : les 228 tests des cours et des projets, à confirmer par la CI. Acceptés : `cibles-roles.test.js`, les textes ajoutés, les quatre premières sections au-delà de cinq, le correctif de `chargerCours.js`. **Reste avant la fusion** : `main` fusionnée après 20 h, CI verte, et la vue à l'écran (recette du chef).
