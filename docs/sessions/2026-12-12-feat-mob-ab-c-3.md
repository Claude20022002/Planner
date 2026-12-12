# Session du 2026-12-12 · MOB-12 · `feat/mob-ab-c` (3)

| | |
|---|---|
| Fait par | Claude (Opus 5.5) |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `83bbbc1a` (codes de refus), puis cette fiche |

## Objectif de la session

Étape 4 de la mission MOB-12 : lots 3 à 9 de l'audit, un commit par lot, puis s'arrêter. Le lot 12 attend l'essai du chef sur téléphone.

## Plan

[Audit MOB-15](../conception/application/mob-15-audit-ecrans.md), § 10, § 11, § 13 et § 15 ; fiche de mission `docs/plan/missions/mob-12-finir-version-c.md` (branche de coordination du 12 déc., midi).

## Fait

- `bb69244b` lot 3, `0c90b7d3` lot 4, `975ff20f` lot 5, `90d80d7f` lot 6, `0fcf74c5` lot 7, `48c9d89c` lot 8, `a455a6ff` lot 9.
- `26246bb3` : fusion locale de `feat/mob-ab-c-absences` (tête `e15732ba`), demandée par le coordinateur.
- `b4f2495c` : retouches de la relecture des lots 3 à 6.
- `834ade86` : `48c9d89c` avait été commité avec une suite en échec (une doublure d'icône dans `bibliotheque-liens.test.js`) ; corrigée ici.
- `d4541d04` : retouches de la relecture des lots 7 et 8 (feuille fermée une seule fois, « Arrêter » retiré à 100 %, absences relues après un arrêt).
- `0c361330` : `origin/main` (`c10bb7f4`) fusionnée, sans conflit.
- `83bbbc1a` : les refus du serveur sont lus à leur code (29 nouveaux, #512) ; les phrases restent en repli pour un serveur plus ancien ou un code par défaut (`INTERDIT`, `CONFLIT`…). Deux cas de plus : une session expirée (401) n'est plus dite « Ce lien a expiré », et un refus de longueur sans nombre donne la phrase de l'écran.

### Lot 9, ce qu'il faut savoir

- `ui/Groupe.jsx` : le bloc commun des listes. Une `LigneMenu` se pose toujours dedans, elle n'a plus de fond à elle.
- « Tout voir » des annonces de l'accueil ouvre la liste complète (`/annonces`), plus les alertes. Elle montre 200 annonces au plus : c'est la limite du serveur.
- Les réponses d'un devoir sont gardées avec les copies hors ligne : la déconnexion les efface, et un devoir modifié par l'enseignant ne les reprend pas.
- Une copie part par `api/envoiFichier.js`. Le dépôt d'un justificatif a son propre envoi (`justificatifs/api.js`, hors périmètre) : les deux pourront se rejoindre plus tard.
- Trois changements hors des constats : un jeton expiré ne fait plus échouer l'envoi d'une copie, un échec d'envoi a sa propre phrase (il disait « Ce devoir ne s'ouvre pas »), et l'ancienne question 3 (couleurs d'état décoratives) est traitée.

## Vérifié

- Mobile, à `83bbbc1a` : 113 suites, 844 tests passés (809 au lot 9). Avec l'ancien `refus/phrase.js`, 34 tests de `refus.test.js` échouent.
- ESLint (`src`, `aides-test`) : 0 erreur, 4 avertissements connus.
- `node scripts/verifier-neutre.mjs` : rien.
- Tests vus en échec sans leur correctif : brouillon d'un devoir, roue d'un cours, jeton expiré, « Arrêter » à 100 %, absences relues, les deux cas de fermeture d'une feuille.
- Serveur : aucun fichier modifié dans cette session, tests non relancés.
- **Pas fait** : aucun essai sur téléphone ni sur émulateur.

### À essayer sur téléphone

1. Calendrier de choix d'une date, avec TalkBack.
2. Glissé des feuilles vers le bas, et feuilles avec le clavier ouvert (filtres).
3. Alertes refusées dans les réglages du téléphone.
4. Heures en anglais.
5. Accueil et Alertes groupés, en clair et en sombre ; boutons fixes de « Mes documents » et d'« Idées de projets ».
6. Envoi d'une copie lourde sur un réseau lent : pourcentage, « Arrêter », renvoi (devoirs masqués par `DEVOIRS_FICHIER_ACTIFS` tant que le chef ne les ouvre pas).

## Limites connues

- Heures en anglais : 12 h ou 24 h d'après la région du téléphone. Le réglage « 24 h » d'Android n'est peut-être pas vu (pas de dépendance ajoutée pour cela, accord du coordinateur).
- Après un scan refusé, « Déclarer ce téléphone » est proposé pour tout refus 409, donc aussi quand l'appel est fermé (`telephone/etat.js`). Les codes permettent maintenant de ne le proposer que pour un téléphone : non fait, hors de ce lot.
- Pastille d'onglet placée en `left` et `translateX` : à revoir avec l'arabe (lot 11).
- 1 rem vaut 14 px sur téléphone : corrigé au lot 12, dans un commit à part.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Ajouter à `mobile/AGENTS.md` : « NativeWind ignore `text-end` et rend mal `border-s` : écrire `items-end`, et `style={{ borderStartWidth: 1 }}`. » Proposition : oui, le test `proprietes-logiques.test.js` le vérifie déjà. | | en attente (chef) |

## État laissé

- MOB-12 → en cours, branche `feat/mob-ab-c`, PR #457. Lots 1 à 10 et codes de refus faits ; lot 9 accepté par le coordinateur, codes de refus à relire.
- Non commités, pas à moi, à laisser : `.agents/`, `backend/.expo/`, `skills-lock.json`.

## Reste à faire, dans l'ordre

1. Relecture des codes de refus par le coordinateur.
2. Essai du chef sur téléphone.
3. Lot 12 : échelle du texte et des espaces, texte courant à 17 px, plus de pas de 4 et 12 px, test qui refuse une classe hors de l'échelle. La correction du rem va dans un commit à part, avec des captures avant et après à 360, 390 et 412 px.

## Commandes pour le chef de projet

À lancer après la relecture du coordinateur.

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-12 (mob-ab-c) du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, la mission
docs/plan/missions/mob-12-finir-version-c.md, l'audit
docs/conception/application/mob-15-audit-ecrans.md (§ 9, 13 et 15)
et la fiche docs/sessions/2026-12-12-feat-mob-ab-c-3.md.
Fait : lots 1 à 10, codes de refus du serveur.
Reste : le lot 12, seulement après l'essai du chef sur téléphone et le signal du coordinateur.
Question en attente : la ligne de mobile/AGENTS.md (fiche, question 1).
Règles : la correction du rem dans un commit à part, avec captures à 360, 390 et 412 px ;
jest à 2 processus au plus (-w 2) ; ne pas couper les ports 5000 et 8081 ;
Alexis écrit dans mobile/src/enseignant, mobile/src/appel, mobile/src/app/appel et auth/regles.js,
et peut toucher les onglets, api/donnees.js et i18n.js depuis la fin du lot 9 : fusionner avant de commencer ;
app.json est à Whissy ; ne pas toucher shared/charte, suivi.md ni decisions.md ;
ne jamais commiter .agents/, backend/.expo/ ni skills-lock.json ;
aucune ligne de co-auteur ; jamais de git push.
```
