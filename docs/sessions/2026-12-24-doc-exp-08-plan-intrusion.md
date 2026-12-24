# Session du 2026-12-24 · Équipe 6 Sécurité (QUA-19, EXP-08) · `doc/exp-08-plan-intrusion`

| | |
|---|---|
| Fait par | Claude Code (**Opus 5.5** ; la fiche de la nuit prévoyait Fable 5.2, choix du modèle laissé au chef, écart accepté par le coordinateur à 1 h 12) |
| Chantier | QUA (hors chantier : sécurité) et EXP (bloc A) |
| Dossier de travail | `travaux-planner\exp-08-plan-intrusion` |
| Dernier commit | voir `git log` de la branche (ce fichier est le dernier commit) |

## Objectif de la session

Équipe 6 de la nuit du 24 déc. ([fiche d'équipe](../plan/missions/equipe-nuit-2026-12-24.md), sur `doc/coordination-2026-12-14-soir`) : l'état de QUA-19 lot par lot ; la relecture de sécurité des branches de la nuit avant leur push ; les PR de sécurité de Dependabot ; le plan d'EXP-08, au chef.

## Plan

Pas de code cette nuit : trois plans écrits et commités, tous **au visa du chef** (sécurité ou droits) :
- [fix-qua-19-portees-ecole.md](../conception/administration/fix-qua-19-portees-ecole.md) : `porteesDuDroit` respecte le suffixe `:ecole` (défense en profondeur ; aucun appel de `main` n'est touché aujourd'hui) ;
- [exp-08-intrusion-charge.md](../conception/exploitation/exp-08-intrusion-charge.md) : test d'intrusion (ZAP, Strix) et de charge (k6) sur une installation locale jetable, 11 questions ;
- [fix-qua-19-lecture-cookies.md](../conception/qualite/fix-qua-19-lecture-cookies.md) : lecteur de cookies sans prototype, décodage tolérant.

## Fait

- `645ac13f` : plan court des portées réservées à l'école.
- `d234e939` : plan d'EXP-08.
- `8274df37` : plan court de la lecture des cookies.
- Poussée par le coordinateur à 1 h 33 (`8274df37`).
- Branche à part `fix/qua-19-en-tete-hote` (dossier `travaux-planner\qua-19-en-tete-hote`, depuis `origin/main` 9a646b43), consigne du coordinateur à 1 h 42 : `51c0568f`, plan court de l'en-tête d'hôte fixé par le relais du site ([fix-qua-19-en-tete-hote.md](../conception/exploitation/fix-qua-19-en-tete-hote.md)), au visa du chef. Pas de code.
- Hors du dépôt (`travaux-planner\boites\securite\`, règle de QUA-19) : relevés d'E3a, d'E3b et de #615 ; état de QUA-19 ; tri du stock CodeQL de `main` (273 alertes) ; relevé et brouillon d'avis de la **faille n° 1, gravité haute, avis privé** (en tête du bilan du matin).

## Vérifié

| Relecture | Tête lue | Verdict |
|---|---|---|
| E3a, `feat/edt-09-e3a-lots` | `5650a807` + diff non commité, puis correctif `91188524` | un constat haut, corrigé sur la branche avant le push (test qui mord) ; deux basses passées à l'équipe 4 ; une question de droits au chef (relevé privé) |
| E3b, `feat/edt-09-e3b-ecrans` | `0a243786` | rien de bloquant ; une basse (relevé privé) |
| #615, CodeQL rouge | `a8912314` | 8 critiques déjà sur `main`, faux positifs ; 7 hautes de limite de débit, dont une à corriger dans la PR (relevé privé) |
| #630 (koa) | `0fcbd08d` | passe ; #621 passe avec une réserve (publication non essayée par la PR) ; #627 à #629 à rebaser (fait par le coordinateur) |
| #645 (recherche des comptes) | `faa7b229` | passe |
| Lots 3 et 5 de QUA-19, `fix/qua-19-lots-3-5` (Codex, lecture seule) | `9764a30b` | prêts pour l'intégration dans #642 ; aucun constat haut ; la mise en service du lot 3 attend la lecture du nombre de relais de confiance sur le serveur ; deux basses et trois infos (relevé privé) |
| Stock CodeQL de `main` | `9a646b43` | 1 faille haute (avis privé), 3 constats bas ou info, 1 déjà connu (lot C), le reste en faux positifs (dont 196 limites de débit) |

- Aucun test lourd lancé (aucun verrou de tests pris) ; mesures d'expressions régulières en Node seul, sur des chaînes fictives, dans le dossier temporaire de la session.
- `node scripts/verifier-neutre.mjs` : passe ; recherche manuelle d'adresses IP dans les fichiers commités : aucune hors `127.0.0.1`.
- **Serveur** : aucune session SSH ouverte. La version servie a été déduite de la sortie du relevé du lot D (23 déc.), sans lire le serveur.
- Base jetable `planner_jetable_qua19` (port 3317) : **non créée**, aucun test ne l'a demandée.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Faille n° 1 (gravité haute, avis privé) : plan court du correctif, hors du dépôt | le viser tel quel ; code par l'équipe 6 ; avis ouvert depuis le brouillon de la boîte | au chef |
| 2 | Limite de corps JSON plus basse que 10 Mo par famille de routes | oui, plan à part | au chef |
| 3 | Droits de lecture du studio par rôle (relevé privé d'E3a) | celle du relevé | au chef (bilan du matin) |
| 4 | Plans courts des portées et des cookies | les viser | au chef |
| 5 | EXP-08, questions 1 à 7 (cible, outils, modèle et budget de Strix, k6, machine louée, seuils, charge cible) | celles du plan | au chef |
| 6 | Exclure `js/missing-rate-limiting` de CodeQL ; puis CodeQL et gitleaks requis ; motifs génériques des secrets | oui | au chef |
| 7 | Plan court de l'en-tête d'hôte (`fix/qua-19-en-tete-hote`, `51c0568f`) | le viser ; corriger aussi l'ancien relais d'entrée (question 1 du plan) | au chef |

## État laissé

- QUA-19 → en cours (état lot par lot dans la boîte de la sécurité ; ligne du module inchangée cette nuit).
- EXP-08 → plan écrit, au visa du chef.

## Reste à faire, dans l'ordre

1. Sur l'accord du chef : lire sur le serveur, en lecture seule, `TRUST_PROXY_HOPS` effectif et la configuration des relais (Traefik, Caddy), puis la recette « deux adresses, deux compteurs » avant la mise en service du lot 3.
2. Après le visa du chef : `fix/qua-19-nettoyage-textes` (faille n° 1), puis `fix/qua-19-portees-ecole` et `fix/qua-19-lecture-cookies`, chacun test d'abord.
3. QUA-19 lot A : finir la lecture (OIDC, journal de sécurité, I-1 à I-16).
4. EXP-08 après le visa et après la fusion de #642, des lots 3 et 5 et d'E3.

## Commandes pour le chef de projet

La branche est déjà poussée par le coordinateur ; ce dernier commit aussi, à sa relecture. Les plans n'ouvrent pas de PR à part : ils partent avec le bilan de la nuit, ou :

```powershell
gh pr create --repo Claude20022002/Planner --base main --head doc/exp-08-plan-intrusion --title "EXP-08 et QUA-19 : plans au visa (intrusion et charge, portées réservées à l'école, lecture des cookies)" --fill
```

## Prompt de reprise

```text
Tu reprends l'équipe 6, Sécurité, de Planner (QUA-19 et EXP-08), sur la branche
doc/exp-08-plan-intrusion, dans le dossier travaux-planner\exp-08-plan-intrusion.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, cette fiche
(docs/sessions/2026-12-24-doc-exp-08-plan-intrusion.md), puis les relevés de
travaux-planner\boites\securite\ (hors du dépôt : ne jamais en recopier le détail dans le dépôt).
Fait : trois plans au visa du chef (portées réservées à l'école, EXP-08, lecture des cookies) ;
relectures d'E3a, E3b, #615, #630, #645 et des lots 3 et 5 (9764a30b) ; tri du stock CodeQL ;
faille n° 1, gravité haute, avis privé (brouillon prêt dans la boîte).
Reste : sur l'accord du chef, lire les relais du serveur pour le lot 3 ; après le visa du chef, le correctif de la faille n° 1,
puis les deux plans courts, test d'abord ; finir le lot A de QUA-19.
Questions en attente : celles du tableau « Questions » de cette fiche.
Règles : pas de code hors d'un plan validé ; aucun détail d'une faille ouverte dans le dépôt,
un commit, un titre ou une issue ; serveur en lecture seule, ssh -o BatchMode=yes, jamais
l'adresse dans le dépôt ; Strix jamais contre la production ; suivi.md non modifié ; jamais de git push.
```
