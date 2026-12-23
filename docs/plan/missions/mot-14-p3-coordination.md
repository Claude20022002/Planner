# Mission · MOT-14 P3 · relecture de CX-36 et visas du coordinateur

<!-- Fiche écrite par la session de P3 à la demande du chef (23 déc.), pour la session coordinatrice.
     Elle reprend le modèle docs/plan/modeles/mission.md : la mission est une relecture et des visas, pas du code. -->

| | |
|---|---|
| État | **close** le 2026-12-23 à 12 h 22 : CX-36 prêt, précision 10 visée, questions 1 à 3 acceptées (`decisions.md`, `bd33ce20`, PR #557) |
| Agent | la session coordinatrice (Claude, branche `doc/coordination-2026-12-14-soir`, PR #557) |
| Modèle recommandé | le plus capable : la relecture porte sur un outil statistique qui rend un verdict, et une erreur fausserait toute la campagne de P3 |
| Attribuée le | 2026-12-23, par la session de P3 ; demande du chef : oui, le 2026-12-23 |
| Module et chantier | [MOT](../modules/MOT-moteur.md) · chantier MOT · MOT-14, optimisation du noyau, piste P3 |
| Fonction | MOT-14 P3 : LNS par fenêtres F2 et F4, `SOLVER_LNS` à `non` par défaut · taille M, sans migration ni sécurité |
| Branches à relire | `etude/mot-14-p3-mesure` à `751825bf` (banc, CX-36) ; `feat/mot-14-lns-fenetres` à `591a0acb` (code, PR brouillon #622, base `feat/mot-14-portefeuille`). Les deux sont poussées. |
| Dossiers | `..\travaux-planner\mot-14-p3-mesure` et `..\travaux-planner\mot-14-lns-fenetres` : **lecture seule** pour le coordinateur |
| Plan de conception | [`mot-14-lns-fenetres.md`](../../conception/moteur-planification/mot-14-lns-fenetres.md) · piste visée par le chef (23 déc.), réponses A à D et précisions 1 à 9 visées par le chef ; **précision 10 : visa du coordinateur attendu** |

## Critère de « terminé »

La mission est close quand :

1. le verdict de relecture de CX-36 est écrit dans `decisions.md`, sur les trois commits `e1a5c775`, `2f1f35fe` et `751825bf` ;
2. la précision 10 est visée ou renvoyée avec une correction ;
3. les décisions du 23 déc. sur P3 sont reportées dans `decisions.md`, et la ligne de MOT-14 P3 est à jour dans `suivi.md` ;
4. le chef sait que le calibrage peut partir sur le serveur.

## Ce qu'il faut faire

| N° | Attendu |
|---|---|
| 1 | **Relire CX-36** (`e1a5c775`, Codex) avec la grille de la fiche de session de P3, § « Suite de la session (11 h – 12 h) ». Points à vérifier : quatre fichiers seulement (`NoyauBanc.java`, `p3.py`, `p3_rapport.py`, `test_p3.py`), aucun fichier de `solver/` du produit ; `NoyauBanc` sans `--lns` suit le chemin d'avant ; cloisonnement des graines (1 à 99 au calibrage, 201 à 203 en développement, 501 à 503 seulement pour `verdict-p3` avec `--accord-chef`) ; `calibrage.json` commité avant la grille ; ordre des bras alterné ; « NON FIABLE » sur une faute nouvelle ou un invalide annoncé faisable, avec arrêt partagé entre les parties. |
| 2 | **Relire `751825bf`** (session de P3) : critère « aucune famille au-dessus de 1,02 » dans `p3_rapport.py`. Familles de `bench.analysis.starts.family` (synthétiques, supérieur privé, réelles ITC-2007), médiane appariée $(C'+1)/(C+1)$ par famille ≤ 1,02, dans le verdict de développement et de confirmation, pas dans le calibrage ni les ablations. Un test nouveau : gain global, famille privée à 107/101, seul ce critère échoue. |
| 3 | **Relancer les tests** : `python -m pytest bench/tests/test_p3.py -q --basetemp <dossier temporaire hors dépôt> -p no:cacheprovider` dans `mot-14-p3-mesure` (attendu : 17 sur 17, environ 40 s). Sans `--basetemp`, le dossier temporaire créé par le bac à sable de Codex donne 4 erreurs sans lien avec le code. |
| 4 | **Viser la précision 10** (`Lns.Reglage`, record interne au paquet : types permis, taille de départ de 8 à 64, budget minimal en coups ; le produit ne connaît que `Reglage.DEFAUT`, F2 et F4, 16, 20 000 ; seul `NoyauBanc` passe un autre réglage). Choix réversible dans le module, donc du ressort du coordinateur. |
| 5 | **Reporter dans `decisions.md`** ce qui n'y est pas encore : les réponses A à D et les précisions 1 à 9 de la fiche de P3 (chef, 23 déc.) ; la correction de la précision 6, acceptée par le chef ; et les décisions du chef du 23 déc. (après-midi), données plus bas ; puis le verdict de CX-36 et le visa de la précision 10. Le numéro CX-36 est déjà confirmé (12 h 03). |
| 6 | **Mettre à jour `suivi.md`** : MOT-14 P3 → code fait (PR brouillon #622), `SOLVER_LNS=non` ; solveur 169 sur 169 ; outil CX-36 prêt avec le critère de famille ; protocole de calibrage validé ; calibrage à lancer sur le serveur par le chef. |
| 7 | **Dire au chef** que le calibrage peut partir (commandes dans la fiche de session de P3, § « Commandes pour le chef de projet »), et rappeler que M0 (CX-34, #607) n'a toujours pas été lancé. |

## Ce qui est déjà décidé

- **Chef, 23 déc. (outil de questions, session de P3)** :
  - **protocole de calibrage validé** : graines 1 à 7 ; S1, S2, S3 faciles, privé 300 serré, privé 800 moyen ; les 9 réglages (taille 8, 16 ou 32 × budget 5 000, 20 000 ou 50 000 coups) ; 350 calculs à 60 s, environ 3 h sur deux cœurs ; lancé par le chef sur le serveur ;
  - **critère « aucune famille au-dessus de 1,02 » confirmé pour P3**. Il figure dans la question 8 de l'étude, visée le 23 déc. pour P1 et P3, mais le § 9.4 l'avait omis. Il est ajouté avant toute mesure : aucun seuil n'est changé après une mesure ;
  - le verdict de CX-36, le visa de la précision 10 et le numéro reviennent à **la session coordinatrice** ;
  - **tests de durée** : relancés seuls à poste libre. C'est fait : `ControleNoyauTest` 10 sur 10 (31,2 s), `CollegeFictifTest` 1 sur 1 (20,5 s, pour 31 s permis), révision `5e99b388`.
- **Coordinateur, 23 déc., 12 h 03** : numéros CX-34 (M0), CX-35 (P1) et CX-36 (P3) confirmés ; prochain numéro libre CX-37.
- **CI** : `ci-cd.yml` ne tourne que pour les PR vers `main`. #622 n'en aura pas tant que sa base est `feat/mot-14-portefeuille` ; la CI de #618 est verte mais ne contient pas P3. La CI vers `main` jugera P3 quand la pile y arrivera.
- **Règles de la mesure**, inchangées : aucune modification de `Controle`, de G1 ni de G2 ; un planning annoncé faisable et invalide est une faute bloquante (« NON FIABLE ») ; seuils jamais changés après une mesure ; mesures sur le serveur lancées par le chef seulement.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Remarque 2 de la relecture : le calibrage et les ablations passent par `NoyauBanc`, **sans arrêt sans progrès**, sur les 60 s entières pour tous les bras. La comparaison reste juste, mais elle favorise un peu les réglages qui gagnent tard ; la grille de développement, faite par le service, garde l'arrêt de production. | Accepter, et l'écrire dans le verdict de CX-36 pour qu'on en tienne compte en lisant le calibrage. | coordinateur |
| 2 | Le § 9.4 de l'étude (visée, branche `etude/mot-14-optimisation-noyau`) ne cite pas le critère de famille. | Ne pas retoucher un document visé : la ligne de `decisions.md` fait foi, et la `TASK-CX-36` porte déjà le critère avec son origine. | coordinateur |
| 3 | Si le calibrage ne retient pas 16 / 20 000, il faut changer `Lns.Reglage.DEFAUT` avant de construire l'image de la grille (`p3.py` le vérifie). | La session de P3 fait la retouche sur `feat/mot-14-lns-fenetres`, puis la réunit dans le banc ; le coordinateur la vise (choix réversible dans le module). | coordinateur |

## Périmètre d'écriture

Le coordinateur écrit :

- `docs/plan/decisions.md` et `docs/plan/suivi.md`, sur sa branche ;
- la colonne « Suivi » de cette fiche, s'il veut y noter son verdict (sinon, `decisions.md` suffit).

Le coordinateur ne touche pas :

- le code et le banc de P3 (`etude/mot-14-p3-mesure`, `feat/mot-14-lns-fenetres`). S'il veut une correction, il la renvoie à la session de P3, ou à Codex par sa boîte pour un fichier de CX-36 ;
- le serveur : le calibrage, la grille et les ablations sont lancés par le chef.

## Prompt à donner au coordinateur

```text
Tu es le coordinateur de Planner. Mission courte, avant ou après ta liste du jour : relire CX-36
(banc de mesure de MOT-14 P3, LNS par fenêtres) et rendre les visas qui te reviennent.
Lis la fiche docs/plan/missions/mot-14-p3-coordination.md sur la branche feat/mot-14-lns-fenetres
(git show origin/feat/mot-14-lns-fenetres:docs/plan/missions/mot-14-p3-coordination.md),
puis la fiche de session docs/sessions/2026-12-23-feat-mot-14-lns-fenetres.md de la même branche.
Branches à relire, en lecture seule : etude/mot-14-p3-mesure (751825bf ; commits e1a5c775, 2f1f35fe,
751825bf) et feat/mot-14-lns-fenetres (591a0acb, PR brouillon #622).
Fais, dans l'ordre : le verdict de relecture de CX-36 ; le visa de la précision 10 ; les trois questions
de la fiche ; le report dans decisions.md (réponses A à D, précisions 1 à 9, correction de la
précision 6, décisions du chef du 23 déc. après-midi, ton verdict et ton visa) ; la ligne MOT-14 P3
de suivi.md. Puis dis au chef que le calibrage peut partir, et rappelle M0 (CX-34, #607).
Tu ne modifies pas les branches de P3 ; une correction se renvoie à la session de P3, ou à Codex par sa boîte.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-23 | Relecture préparée par la session de P3 (fiche de session, « Suite de la session ») ; critère de famille ajouté (`751825bf`) ; tests de durée relancés (`591a0acb`) | proposé : conforme |
| 2026-12-23, 12 h 22 | Coordinateur : CX-36 relu sur `e1a5c775`, `2f1f35fe` et `751825bf`, `test_p3` 17 sur 17 ; précision 10 visée ; questions 1 à 3 acceptées telles que proposées ; décisions A à D, précisions 1 à 9, correction 6, critère de famille, protocole de calibrage et tests de durée reportés (`decisions.md` et `suivi.md`, `bd33ce20`). Incident : visa poussé d'abord sur `etude/mot-14-p3-mesure` (`04133f1d`), annulé par `aae2d7eb` sans `--force` ; contenu identique à `751825bf` | **CX-36 prêt** ; mission close |
