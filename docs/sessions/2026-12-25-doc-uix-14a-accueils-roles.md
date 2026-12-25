# Session du 2026-12-25 · UIX-14a · `doc/uix-14a-accueils-roles`

| | |
|---|---|
| Fait par | Équipe 7 (Claude, Opus 5.5, dans Cursor), sous le coordinateur « Coordination Cursor pour Planner » |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-14a-accueils` |
| Dernier commit | celui de cette fiche ; les maquettes s'arrêtent à `19bc5f29` |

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
- ENS et INT : **aucun commit**, rien à changer (« Faire l'appel » plein, c'est l'Espace enseignant). `index.html` inchangé.

Convention de E3 : dans les neuf applications sans bouton plein, toute la rangée d'actions passe en `bouton-texte` (lien, cible de 44 px), y compris le bouton secondaire, pour qu'il ne passe pas devant l'action. Les boutons des états vides, dans les blocs, sont laissés.

## Vérifié

- Playwright (Chromium, `file://`) sur les 12 maquettes et l'index, à 1 280 et à 390 px : 26 passages, 0 erreur ou avertissement de console, 0 débordement horizontal, un `h1` par page. Captures dans `C:\Users\clusa\AppData\Local\Temp\uix-14a-captures\` (hors du dépôt).
- Recherche de « prévu » et « bientôt » en mot entier dans les maquettes : aucun résultat.
- Données réelles : aucune (noms inventés, école fictive « Campus Nova », ni adresse, ni numéro, ni jeton).
- `node scripts/verifier-neutre.mjs` : passe (code 0). Contrôle des secrets à chaque commit : passe.
- Non lancé : axe-core (non demandé ; la mesure du 24 déc. reste à refaire sur ces versions si le chef le veut).

## Questions

Écarts au plan que E1 à E6 ne couvrent pas (« E7 et suivants ») : **non corrigés**, soumis au coordinateur.

| N° | Écart | Proposition | État |
|---|---|---|---|
| E7 | Blocs différents du § 4.3 : SCO (« Reports et imprévus » au lieu de « À traiter »), PED (Séances à viser, Enseignements, Charge au lieu de Préparation, Suivi du mois, Séances à vérifier), PLN (Conflits, À traiter, Aujourd'hui au lieu de À traiter, Prochaines séances, Cette semaine, Examens à venir ; pas de pastille de version), SAL (« Imprévus de salle » au lieu de « Salles indisponibles »), ENS (Questions de la classe, À confirmer au lieu de Mes groupes, À faire, Mon service du mois), ETU (« À faire » au lieu de « Changements », « Annonces récentes » absent), VIE (« Signalements » en plus), OBS (« Aujourd'hui » au lieu de « Enseignements ») | Une seconde passe, une maquette par commit, sur les blocs du § 4.3, avec les maquettes du plan pour modèle | au coordinateur |
| E8 | Titres « Accueil · … » et lien « Tous les rôles » ; le plan dit « Vue d'ensemble » et « Applications » (§ 4.1, § 4.8) | Renommer dans les douze pages ; « Tous les rôles » reste comme lien de navigation des maquettes seulement | au coordinateur |
| E9 | DIR garde le lien « Écrire une annonce » ; § 4.6 place les annonces en Scolarité, Espace enseignant et Portail étudiant | Retirer le lien de DIR | au coordinateur |
| E10 | QUESTIONS.md, questions 4 et 5 : déjà tranchées par Q12 et Q7 | Les noter « tranchée par Q12 » et « tranchée par Q7 » | au coordinateur |
| E11 | L'encart « Pourquoi ces blocs » (`h2`) précède le `h1` (inventaire, § 4) | Le placer après le `h1`, ou le laisser hors du code (c'est déjà prévu) | au coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-14a → PR #632 ouverte, maquettes reprises sur E1 à E6, en attente de la correction du chef. Non poussée.
- Chantier UIX : UIX-14b (code) après le lot d d'ADM-01.

## Reste à faire, dans l'ordre

1. Le coordinateur relit et pousse la branche (main gelée ce soir).
2. Réponses du coordinateur sur E7 à E11 ; une seconde passe si elles sont acceptées.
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
(un commit par maquette, de b9a5127b à e86f68d9, ENS et INT inchangés), QUESTIONS.md à jour (19bc5f29).
Reste : les écarts E7 à E11 de cette fiche attendent la réponse du coordinateur ; « Supports des cours »
d'OBS attend le chef (point 4 de l'équipe 5) ; ensuite, le chef corrige les maquettes.
Règles : n'écrire que dans docs/maquettes/accueil-roles/ et sa fiche ; rien hors du plan validé ;
questions numérotées avec proposition ; contrôles Playwright à 1 280 et 390 px, captures hors du dépôt,
node scripts/verifier-neutre.mjs ; commits locaux seulement, jamais de git push, pas de co-auteur.
```
