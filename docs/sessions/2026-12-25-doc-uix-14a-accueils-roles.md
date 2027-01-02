# Session du 2026-12-25 · UIX-14a · `doc/uix-14a-accueils-roles`

| | |
|---|---|
| Fait par | Équipe 7 (Claude, Opus 5.5, dans Cursor), sous le coordinateur « Coordination Cursor pour Planner » |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-14a-accueils` |
| Dernier commit | celui de cette fiche ; les maquettes s'arrêtent à `66e32728` |

## Objectif de la session

Q-U2 = oui (chef, 24 déc., vers 10 h 20) : reprendre les douze maquettes de #632 sur le plan UIX-14 fusionné, écarts E1 à E6 de l'inventaire (`docs/conception/interface/uix-14/inventaire-ecrans-roles.md`, § 2), une maquette par commit. Ensuite, le chef les corrige sur cette base.

## Plan

`docs/conception/interface/uix-14-ecrans-roles.md` (§ 3, § 4.3, § 4.7), et la colonne « Proposition » de l'inventaire, § 2. Pas de code.

## Fait

- `30d63c3d` : fusion de `origin/main` dans la branche (sans conflit, pas de rebase).
- `b9a5127b` SYS (E1, E3) : Usage du mois, Journal : derniers événements, Identité (seulement si incomplète) ; « Créer un compte » en lien.
- `b4a1d0b6` DIR (E2, E3, E4) : un seul bloc actif, « L'école cette semaine » (trois chiffres liés à PLN, SAL, PED) ; « À décider » en note barrée tant qu'EDT-10 n'existe pas.
- `3594c1db` SCO (E2, E3) : « Demandes de documents » (prévu) retiré.
- `eff10d6e` PED (E3), `a321ae40` SAL (E3) : actions en liens.
- `bebe3119` PLN (E3) : bouton plein « Planifier une séance ».
- `0632aa59` CPT (E2) : « Relevé mensuel » et « Frais et caisse » retirés ; « Exporter les heures » reste plein.
- `244f7f08` ETU (E3) : « Scanner l'appel » en lien.
- `334e6791` VIE (E2, E3, E5) : « Justificatifs » retiré ; « Séances d'aujourd'hui sans appel ».
- `e86f68d9` OBS (E3, E6) : bandeau permanent et « Votre accès » ; « Supports des cours » laissé, avec la note « en attente du chef ». **`commun.css` modifié** : classe `.bandeau-portee` (`.vide` se confondait avec le fond).
- `19bc5f29` QUESTIONS.md : question 3 tranchée par Q7 ; tableau des écarts repris, avec les SHA.
- ENS et INT : **pas de commit vide pour E1 à E6** (accord du coordinateur) : rien à y changer, « Faire l'appel » plein est l'action de l'Espace enseignant.

Seconde passe, E7 à E11 (tranchés par le coordinateur comme proposé, puisqu'ils appliquent le plan visé) :

- `183329ed` E11 : encart « Pourquoi ces blocs » après le `h1`, douze pages.
- `41f96548` E8 : « Vue d'ensemble · <application> » à la place de « Accueil · <rôle> » (titre et `h1`), douze pages ; **`index.html` suit** (titre, `h1`, deux phrases), pour ne pas garder l'ancien mot.
- `349b672f` E9 : DIR sans « Écrire une annonce » (§ 4.6).
- E7, blocs du § 4.3 sur le modèle des maquettes du plan : SCO `05de72cb`, PED `efca2935`, SAL `9f33190e`, ENS `41860466` (et `460f0194`, phrase de l'encart), ETU `2db459f9` (et `c9af3582`, phrase de l'encart), VIE `173b73a8` (bloc « Signalements » retiré, la rubrique reste en lien), PLN `77962f79` (pastille permanente « Emploi du temps · version 3 : brouillon »), OBS `596920bf` (« Aujourd'hui » remplacé par « Enseignements » ; « Supports des cours » garde sa note « en attente du chef »).
- `84b4c621` E10 : QUESTIONS.md, questions 4 et 5 tranchées par Q12 et Q7 ; tableau des écarts complété avec les SHA.

Points acceptés par le coordinateur : `.bandeau-portee` dans `commun.css` ; convention de E3 (rangée d'actions entière en liens) ; DIR (« À décider » en note barrée, chiffres liés).

Convention de E3 (acceptée) : dans les neuf applications sans bouton plein, toute la rangée d'actions passe en `bouton-texte` (lien, cible de 44 px), y compris le bouton secondaire, pour qu'il ne passe pas devant l'action. Les boutons des états vides, dans les blocs, sont laissés.

Troisième passe, E12 et E13 (tranchés par le coordinateur selon la proposition) :

- `66e32728` E12 : INT reprend les quatre blocs d'ENS (Aujourd'hui, Mes groupes, À faire, Mon service du mois), limités à ses séances, sans annonce ni écriture du cours.
- Commit de cette fiche, E13 : QUESTIONS.md, question 10 tranchée par Q10 du plan ; tableau des écarts complété jusqu'à E13.

## Écart à l'inventaire

- **Décompte de E2** : l'inventaire annonçait des mentions « prévu » dans huit maquettes (DIR 4, SCO 4, SAL 4, CPT 5, PLN 3, PED 2, VIE 2, OBS 1). Sa recherche comptait aussi « imprévu » et « heures prévues ». Les vrais blocs « prévu » n'étaient que dans DIR, SCO, CPT et VIE ; PED, PLN, SAL et OBS n'avaient rien à retirer. Décompte accepté par le coordinateur.

## Vérifié

- Après chaque passe (E1 à E6, puis E7 à E11), Playwright (Chromium, `file://`) sur les 12 maquettes et l'index, à 1 280 et à 390 px : 26 passages, 0 erreur ou avertissement de console, 0 débordement horizontal, un `h1` par page. Captures dans `C:\Users\clusa\AppData\Local\Temp\uix-14a-captures\` (hors du dépôt).
- Recherche de « prévu » et « bientôt » en mot entier dans les maquettes : aucun résultat. Le `h1` est le premier titre des douze pages ; aucune page ne passe quatre blocs.
- Données réelles : aucune (noms inventés, école fictive « Campus Nova », ni adresse, ni numéro, ni jeton).
- `node scripts/verifier-neutre.mjs` : passe (code 0). Contrôle des secrets à chaque commit : passe.
- Non lancé : axe-core (non demandé ; la mesure du 24 déc. reste à refaire sur ces versions si le chef le veut).

## Questions

E7 à E11 : relevés en première passe, **tranchés par le coordinateur selon la proposition** et repris (voir « Fait »).

| N° | Question | Proposition | État |
|---|---|---|---|
| E12 | INT garde ses blocs de #632 (Aujourd'hui, Service, Reports). Le plan veut l'Espace enseignant réduit : les blocs d'ENS, sans annonce ni écriture du cours (maquette 08 du plan) | Reprendre INT sur les quatre blocs d'ENS, limités à ses séances, en un commit | tranchée par le coordinateur selon la proposition, reprise (`66e32728`) |
| E13 | QUESTIONS.md, question 10 (reports entre SCO et PLN) : déjà tranchée par Q10 du plan (SCO décide, PLN replace) | La noter « tranchée par Q10 » | tranchée par le coordinateur selon la proposition, reprise (commit de cette fiche) |
| E14 (au chef) | Les maquettes de #632 n'ont ni le menu de l'application (ses rubriques) ni le lien nommé « Applications » vers la grille, que le plan met en haut de chaque page (§ 4.1, § 4.5, RI-05) et que montrent ses maquettes ; « Tous les rôles » ne sert qu'à naviguer entre les maquettes. Non corrigé (consigne du coordinateur : pas de E14 dans cette session) | Ajouter, à la correction du chef ou dans une session suivante, le lien « Applications » et le menu de chaque application, d'après les rubriques du § 4.3 | au chef |
| — | « Supports des cours » d'OBS | Laissé avec la note « en attente du chef » | au chef (point 4 de l'équipe 5) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-14a → PR #632 ouverte, maquettes reprises sur E1 à E6, en attente de la correction du chef. Non poussée.
- Chantier UIX : UIX-14b (code) après le lot d d'ADM-01.

## Reste à faire, dans l'ordre

1. Le coordinateur relit et pousse la branche, en une fois.
2. Réponse du chef sur E14.
3. Réponse du chef au point 4 de l'équipe 5 (« Supports des cours » d'OBS).
4. Correction des maquettes par le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-14a-accueils" push origin doc/uix-14a-accueils-roles
```

La PR #632 existe déjà : le push la met à jour.

## Prompt de reprise

```text
Tu reprends UIX-14a (maquettes des Vues d'ensemble par rôle) du chantier UIX, sur la branche
doc/uix-14a-accueils-roles (PR #632), dans le dossier ..\travaux-planner\uix-14a-accueils.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (lecture seule),
le plan docs/conception/interface/uix-14-ecrans-roles.md (§ 3, § 4.3, § 4.7),
l'inventaire docs/conception/interface/uix-14/inventaire-ecrans-roles.md (§ 2),
puis cette fiche (docs/sessions/2026-12-25-doc-uix-14a-accueils-roles.md).
Fait : les douze maquettes de docs/maquettes/accueil-roles/ sont reprises sur les écarts E1 à E6
(un commit par maquette, de b9a5127b à e86f68d9), puis sur E7 à E13 (de 183329ed à 66e32728, et le commit de la fiche), QUESTIONS.md à jour.
Reste : E12 et E13 sont repris ; E14 (menu de l'application, lien « Applications ») attend le chef ; « Supports des cours »
d'OBS attend le chef (point 4 de l'équipe 5) ; ensuite, le chef corrige les maquettes.
Règles : n'écrire que dans docs/maquettes/accueil-roles/ et sa fiche ; rien hors du plan validé ;
questions numérotées avec proposition ; contrôles Playwright à 1 280 et 390 px, captures hors du dépôt,
node scripts/verifier-neutre.mjs ; commits locaux seulement, jamais de git push, pas de co-auteur.
```
