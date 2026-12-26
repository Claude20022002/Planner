# MOB-25, lot A · Une application Quiz et la page d'une classe, pour le prof

| | |
|---|---|
| Plan | [mob-25-espace-du-prof.md](../../conception/application/mob-25-espace-du-prof.md), **validé par le chef le 26 déc. 2026**, sur `etude/mob-25-espace-du-prof` (`ef9d0f5ae`), avec sa maquette |
| Agent | session « MOB-16 lot 5b copies et projets » |
| Branche | `feat/mob-25-a-quiz-classe`, depuis `ef9d0f5ae` |
| Dossier | `..\travaux-planner\mob-25-a-quiz-classe` |

## À faire, dans cet ordre

1. **La page d'une classe** (§ 4.5) : quatre lignes, un écran par partie, « Un support » et « Une annonce », la liste des étudiants avec sa recherche. Test de régression de la superposition.
2. **Un seul « Quiz »** (§ 4.1) : `/direct` y renvoie, « Donner aux étudiants » demande la classe puis « En direct » ou « À faire seul ». Les jeux quittent l'espace du prof. Le pilotage `/direct/quiz/[id]` et `/direct/jeu/[id]` reste.
3. **La feuille Applications et le logo**, après la fusion de #694 et #698 (fenêtre de 20 h) : ces deux PR modifient `rubriquesEnseignant.js`, et #694 `logosModules.js`. Garder leurs tuiles. Fusionner `main` au signal de la coordination.

L'éditeur de question est le lot B : ne pas le commencer.

## Fichiers que vous pouvez écrire

`mobile/src/app/classes/**`, `mobile/src/classes/**`, `mobile/src/app/direct/index.jsx`, `mobile/src/app/quiz-enseignant/index.jsx` et `donner/**`, `mobile/src/enseignant/quiz/` sauf `EditeurQuestion.jsx`, `CarteQuestion.jsx`, `question.js` ; après 20 h `mobile/src/navigation/rubriquesEnseignant.js`, `logosModules.js`, `textes.js`, `shared/icones/modules/formulaires*.svg` ; les textes et les tests de ces écrans ; une ligne dans `MOB-application.md` ; votre fiche de session.

**Ne pas écrire** : `mobile/src/cours/**` (MOB-24 lot A est en cours dessus), `mobile/src/app/jeux.jsx` et tout écran de l'étudiant, `mobile/src/enseignant/devoirs/**` (#698).

## Conditions

- Textes du § 4 du plan, français, anglais et arabe là où l'écran a déjà ces langues, passés au skill unslop (`C:\Users\clusa\.agents\skills\unslop\SKILL.md`).
- Accessibilité du § 8 du plan ; les sept suites de règles d'interface.
- Une commande lourde à la fois ; ni Docker, ni émulateur, ni les ports 5000 et 8200 : le chef essaie l'application.
- Fichiers de moins de 300 lignes ; pas de co-auteur ; pas de push ; `suivi.md` non modifié.
- Si le code contredit le plan : s'arrêter et écrire à la coordination de Cursor.
- À la fin : fiche de session, SHA et chiffres à la coordination de Cursor.

## Ajout du chef, 26 déc.

Les quiz sont « notre propre Wooclap » : le prof relance un quiz depuis son historique. Faire « Déjà donnés » et « Relancer » (§ 4.1 du plan, mis à jour sur `etude/mob-25-espace-du-prof`), avec les tests du § 8. Aucune route nouvelle : `GET /studio-quiz/sessions` suffit.

**Nom** (chef, 26 déc.) : « Mes quiz » devient « Quiz » partout sur le téléphone (tuile, titre, messages de l'IA, français et anglais). La liste de l'écran s'intitule « Tous les quiz ».

## Relecture du 26 déc., 16 h 50 (`6b10bdfa9`)

Lu en entier : page d'une classe, étudiants, annonces, Quiz, « Donner aux étudiants », « Déjà donnés », « Relancer ». **Aucun défaut bloquant.** Tests non relancés par la coordination : 603 verts d'après la session. Rien n'a été vu à l'écran.

## Étape 4 : « + Créer » (avenant validé par le chef le 26 déc.)

Plan : `2a3665c6b` sur `etude/mob-25-espace-du-prof`, § « Avenant du 26 déc. ». À récupérer sur la branche.

1. « + Créer », en haut de la page d'une classe, remplace « Ajouter pour cette classe ».
2. La feuille propose support, annonce, quiz (nouveau ou déjà prêt) et sondage ; devoir si les devoirs sont ouverts. Une ligne éteinte par l'école ne s'affiche pas. La classe suit jusqu'à l'envoi, aussi pour un quiz écrit à ce moment-là.
3. Ligne « Sondages » dans la classe, vers `/formulaires/[classe]`. `/formulaires` renvoie vers « Mes classes ».
4. Après la fenêtre de 20 h : tuile et logo Formulaires retirés de la feuille Applications (l'étape 3 ci-dessus ne garde donc que Mes classes et Quiz, plus les tuiles des autres PR).
5. Textes : retirer les textes morts de `mobile/src/direct/textes.js` ; « leurs étudiants » et non « leurs élèves » dans l'aide de Mes classes ; l'aide de Quiz et « Code de la passation » sans le mot « passation ».

Fichiers en plus : `mobile/src/direct/textes.js`, `mobile/src/app/formulaires/index.jsx`, `mobile/src/i18n.js`, et dans `mobile/src/app/quiz-enseignant/[id].jsx` et `generer.jsx` seulement le passage de la classe et les trois propriétés mortes.
