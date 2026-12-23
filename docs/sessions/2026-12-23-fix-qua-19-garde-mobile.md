# Session du 2026-12-23 · QUA-19 · `fix/qua-19-garde-mobile`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | QUA, hors chantier, à la demande du chef (23 déc. 2026) |
| Dossier de travail | `..\travaux-planner\qua-19-garde-mobile` |
| Dernier commit | voir `git log` de la branche (historique refait par le coordinateur avant la première poussée, un fichier par commit) |

## Objectif de la session

Réécrire le plan en termes neutres, puis coder la garde de session et le lecteur du mobile, d’après le plan visé.

## Plan

[docs/conception/application/qua-19-garde-mobile.md](../conception/application/qua-19-garde-mobile.md), visé par Claude20022002 le 2026-12-23, propositions 6 à 12, après relecture du coordinateur. Condition du chef : § 2 et § 8 réécrits avant le code.

## Fait

- plan, inventaire neutre.
- tests de la garde et du lecteur.
- test de purge du compte.
- garde de session de la pile.
- fichier local borné au compte.
- garde dans la pile racine.
- même décision dans les onglets.
- aperçu du fichier local et type lu.
- mode du type en égalité stricte.
- lecteur borné aux quatre types.
- purge du compte à la déconnexion.
- oubli du CV et de LinkedIn.
- oubli de la photo.
- ouverture `https://` hors développement.
- support de cours, même règle d’ouverture.
- tests existants mis à jour.
- fiche de session.
- dernier commit de la fiche.

## Vérifié

Les cinq tests du § 8, lancés avant le code (`npm test -- __tests__/qua-19-garde-mobile.test.js --no-coverage`) : 5 échecs sur 5, un par exigence du § 8 (le détail reste dans le relevé privé de la boîte).

Après le code :

- `__tests__/qua-19-garde-mobile.test.js` et `__tests__/qua-19-purge-compte.test.js` : 5 tests, verts (le 5e est dans le second fichier)
- suites liées (apercu, dossier, rôle hors réseau, navigateur, pdf.js) : 8 suites, 43 tests, verts
- suite Jest mobile : 169 suites, 1256 tests verts, 6 échecs hors de ce correctif (`qrcode/lib/core/qrcode` introuvable dans `node_modules` joint depuis `mob-presentation` ; un délai de `lecture-reessayer`, vert ensuite en isolé)
- `npx expo lint` : 1 erreur, `import/no-unresolved` sur `qrcode/lib/core/qrcode` dans `src/direct/modulesQr.js` ; 3 avertissements déjà là sur `i18n.js`. Aucun fichier de ce correctif n’est signalé.
- `docs/plan/suivi.md` non modifié. Pas de push.
- Essai sur téléphone : non fait.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| — | aucune | | |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-19 garde mobile → code fait, en attente de relecture, push et PR
- Hors chantier. Le bilan QUA-19 reste au coordinateur après fusion.

## Reste à faire, dans l’ordre

1. Relecture du coordinateur.
2. Push et PR par le chef.
3. Essai sur téléphone : lien `iplanner://` sans session, CV une fois connecté, déconnexion.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qua-19-garde-mobile" push -u origin fix/qua-19-garde-mobile
gh pr create --base main --head fix/qua-19-garde-mobile --title "QUA-19 : garde de session et lecteur du mobile" --fill
```

## Prompt de reprise

```text
Tu reprends QUA-19 (garde mobile) hors chantier, sur la branche fix/qua-19-garde-mobile,
dans le dossier ..\travaux-planner\qua-19-garde-mobile.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/qua-19-garde-mobile.md et cette fiche
(docs/sessions/2026-12-23-fix-qua-19-garde-mobile.md).
Fait : plan visé et réécrit en termes neutres ; garde de session, fichier local,
lecteur, purge du compte, ouverture https hors développement ; tests du § 8 verts.
Reste : relecture du coordinateur ; push et PR par le chef ; essai téléphone.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
