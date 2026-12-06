# Session du 2026-12-03 · VIT-16 et VIT-02 (lot 1) · `feat/vit-16-contact-a-propos`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), avec un membre de l'équipe |
| Chantier | VIT (fonctions « libres », hors chantier : accord du chef à obtenir) |
| Dossier de travail | `..\travaux-planner\vit-16-contact` ; VIT-02 dans `..\travaux-planner\vit-02-formulaire` (`feat/vit-02-formulaire-contact`, depuis cette branche) |
| Dernier commit | `cc5d3ee9` (fusion de `origin/main` `dd5401c8`, sans conflit) ; les plans sont indexés, à commiter |

## Objectif de la session

Le clic sur « Contact » de la vitrine mène à une section vide (`/fr/#contact` : titre, « le formulaire arrive bientôt », un bouton qui
renvoie à lui-même). Demande : une page Contact avec un formulaire pour nous écrire.

## Plan

- VIT-16 : [vit-16-contact-a-propos.md](../conception/vitrine/vit-16-contact-a-propos.md), § 10 ajouté (reprise du 3 déc. : ce qui a
  changé depuis le 18 nov., questions R1 à R5 au chef).
- VIT-02, lot 1 : [vit-02-formulaire-contact.md](../conception/vitrine/vit-02-formulaire-contact.md), sur `feat/vit-02-formulaire-contact` :
  formulaire court (nom, e-mail, sujet, message, consentement), **sans réception** pour l'instant (choix du 3 déc.) ; le bouton
  prépare un e-mail (`mailto:`) ; le sujet « faille » renvoie au signalement privé de GitHub ; sujet « Autre » ajouté (demande du 3 déc.).
- Aucun des deux n'est validé : **pas de code dans le dépôt**.

## Fait

- `origin/main` fusionnée dans `feat/vit-16-contact-a-propos` (`cc5d3ee9`).
- Plan VIT-16 : § 10 (indexé, à commiter).
- Plan VIT-02 lot 1 (indexé, à commiter, sur `feat/vit-02-formulaire-contact`).
- Maquette **hors du dépôt** : `C:\Users\Pc\atelier-contact` (copie de la vitrine, page `/contact/`, formulaire, FR et EN ;
  `LISEZMOI.md` dit ce qui change et comment la lancer, port 4322). Rien de la maquette n'est dans le dépôt.

## Vérifié

- Navigateur automatisé (Playwright, Chromium), sur la maquette : le bouton « Contact » de l'en-tête mène à `/fr/contact/` ; le formulaire
  prépare `mailto:contact@finadmintech.fr` avec l'objet du sujet et le corps (nom, e-mail, message), en FR et en EN ; « Autre » donne
  « Autre demande » / "Other request" ; le sujet « faille » cache le message et grise le bouton ; captures à 1440 et 390 px correctes.
- Non lancés (aucun code dans le dépôt) : build, tests unitaires, `verifier-neutre.mjs`, axe-core.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| VIT-16 R1 | Les corrections du « validé avec corrections » du 18 nov. | — | au chef, bloque |
| VIT-16 R2 | `[RÉSEAU]` (nom et adresse) ; sinon retirer la carte réseau | — | au chef, bloque |
| VIT-16 R3 | « deux jours ouvrés » (D1) ou « aucun chiffre » | — | au chef, bloque |
| VIT-16 R4, R5 | À propos dans VIT-16 ; lien faille vers l'adresse commune d'ici VIT-02 | — | au chef |
| VIT-02 Q1 à Q4 | bouton qui prépare un e-mail ; champs courts ; faille par GitHub ; pas de changement de la confidentialité au lot 1 | — | au chef, bloque |
| VIT-02 Q5, Q6 | 2 000 caractères ; sujets, avec « Autre » en dernier | — | au chef |

## État laissé

- VIT-16 → plan complété le 3 déc., attend les réponses R1 à R3 du chef, puis le code.
- VIT-02 → plan du lot 1 écrit (branche `feat/vit-02-formulaire-contact`), au chef ; lot 2 (réception des messages) mis de côté.

## Reste à faire, dans l'ordre

1. Commiter les deux plans (chacun seul), le chef pousse les deux branches.
2. Montrer la maquette au chef ; recueillir le « validé » et les réponses (VIT-16 R1 à R5, VIT-02 Q1 à Q6).
3. Coder VIT-16 selon le plan (la maquette sert de base : `langues.js`, `contact.astro`, `contact.json`), tests du § 8, ligne du module.
4. Puis VIT-02 lot 1 sur sa branche, rebasée sur VIT-16 : `FormulaireContact.astro`, tests du § 8 du plan.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vit-16-contact" push -u origin feat/vit-16-contact-a-propos
git -C "..\travaux-planner\vit-02-formulaire" push -u origin feat/vit-02-formulaire-contact
```

## Prompt de reprise

```text
Tu reprends VIT-16 (page Contact de la vitrine) puis VIT-02 lot 1 (formulaire de contact sans serveur), module VIT.
VIT-16 : branche feat/vit-16-contact-a-propos, dossier C:\Users\Pc\travaux-planner\vit-16-contact.
VIT-02 : branche feat/vit-02-formulaire-contact (partie de VIT-16), dossier C:\Users\Pc\travaux-planner\vit-02-formulaire.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, les plans
docs/conception/vitrine/vit-16-contact-a-propos.md (§ 10) et docs/conception/vitrine/vit-02-formulaire-contact.md,
et cette fiche (docs/sessions/2026-12-03-feat-vit-16-contact-a-propos.md).
Fait : plans écrits ; maquette hors dépôt dans C:\Users\Pc\atelier-contact (LISEZMOI.md, npx astro dev --port 4322) :
page /contact/, formulaire nom, e-mail, sujet (dont « Autre »), message, consentement ; le bouton prépare un mailto: ;
le sujet « faille » renvoie au signalement privé de GitHub.
Reste : obtenir le « validé » du chef et ses réponses (VIT-16 R1 à R5, VIT-02 Q1 à Q6), puis reporter la maquette dans
les branches avec les tests (build, npm run test:unit, test:poids, verifier-neutre.mjs, axe-core à 390 et 1440 px).
Questions en attente : celles des deux plans. La réception des messages (lot 2) est mise de côté.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; l'utilisateur commite lui-même
(donne-lui les commandes) ; fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
