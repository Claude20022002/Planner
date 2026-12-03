# Session du 2026-11-29 · QJE-15 · `feat/qje-15-jeux-par-niveau`

| | |
|---|---|
| Fait par | agent de Cursor (Composer) |
| Chantier | exception hors chantier |
| Dossier de travail | `..\travaux-planner\qje-15-jeux-par-niveau` |
| Dernier commit | le commit de cette fiche (suite : alt = titre) |

## Objectif de la session

Intégrer les onze illustrations « Atelier isométrique » (choix du chef, 29 nov.) : crédits, textes de remplacement, vérifications, poids EP-19. Puis correction : le texte de remplacement est le **titre** du jeu (plan validé), pas l'accroche.

## Plan

[docs/conception/jeux/qje-15-jeux-par-niveau.md](../conception/jeux/qje-15-jeux-par-niveau.md) · § 4 bis ; consigne coordinateur `qje-15-illustrations-reprise` (14 h 19).

## Fait

- Fusion de `main` déjà faite par le coordinateur (`87b2ef18`, `a997d935`) : non refaite.
- Vérifié : les onze WebP de `..\travaux-planner\qje-15-illustrations\images\<code>.webp` (série principale, 10,9 à 11,3 Ko) sont bien ceux de `shared/jeux/images/` et `vitrine/public/jeux/` ; aucune variante arcade/papier.
- `credits.md` : les onze images en « générée », style Atelier isométrique, Codex ImageGen, 2026-11-29.
- Texte de remplacement : d'abord l'accroche (consigne 13 h 24), puis **corrigé en titre** (consigne 15 h 11, plan § 4 bis.2).
- Mobile : `big-o-lab` et `quete-sql` ajoutés à `VUES`. Image `accessible={false}` : le titre est déjà dans `accessibilityLabel` du bouton (décorative à côté du titre).
- Test de rendu : `alt` de `big-o-lab.webp` = titre (« Labo Big-O » / « Big-O Lab ») ; échoue sur `b4bbb1d6` (accroche), passe après correction.

## Vérifié

- Vitrine, `npm run test:unit` : 172 verts, 1 sauté, 0 échec.
- Build : 43 pages.
- `bibliotheque-des-jeux.rendu.cjs` : 2 verts (français et anglais).
- EP-19 (`npm run test:poids`) : page la plus lourde = `fr/bibliotheque-des-jeux/index.html`, **184,2 Ko** (188 660 octets), sous 200 Ko.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.
- Backend, `rangementJeux.test.js` : 4 verts.
- Mobile, `groupeJeux.test.js` : 3 verts.
- Frontend web de QJE-15 : non touché (attend #229).

## Questions

Aucune.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QJE-15 → illustrations Atelier isométrique intégrées (shared + vitrine + mobile) ; web après #229

## Reste à faire, dans l'ordre

1. Le web (`BibliothequeJeux`, `ProposerJeuDialog`, `Jeux.jsx` sous 300 lignes), après la fusion de #229.
2. Le chef pousse. La relecture est au coordinateur.
3. Ensuite, mission `ep18-plans-sans-appareil` (plans seuls, après cette livraison).

## Écarts avec le plan

- Les neuf « vues » du § 4 bis sont remplacées par la série générée « Atelier isométrique » (choix du chef du 29 nov.) ; Labo Big-O et Requête Parfaite ne manquent plus.
- Écart de la consigne 13 h 24 (accroche en `alt`) corrigé le 29 nov. à 15 h : retour au titre du plan.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qje-15-jeux-par-niveau" push
```

La PR #285 est déjà ouverte : ce push la met à jour. Rien n'est poussé depuis cette session.

## Prompt de reprise

```text
Tu reprends QJE-15 (jeux par niveau, puis par domaine), sur la branche
feat/qje-15-jeux-par-niveau, dans le dossier ..\travaux-planner\qje-15-jeux-par-niveau.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/jeux/qje-15-jeux-par-niveau.md
et cette fiche (docs/sessions/2026-11-29-feat-qje-15-jeux-par-niveau.md).
Fait : onze illustrations Atelier isométrique dans shared et vitrine ;
crédits datés du 29 nov. ; accroches en alt ; mobile à jour ; EP-19 à 184,2 Ko.
Reste : écrans web après #229. Ensuite ep18-plans-sans-appareil (plans seuls).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
