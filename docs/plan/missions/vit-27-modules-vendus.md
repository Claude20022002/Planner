# Mission VIT-27 · Le site présente les modules vendus, avec ce que chacun apporte et les actions de chaque rôle

| | |
|---|---|
| Demandée par | chef, 4 déc. 2026, vers midi : « mets à jour sur le site vitrine l'ensemble des apps (modules) vendues et liste les actions et l'apport de chaque module sur sa page de présentation » |
| Agent | Codex (il a fait VIT-24 et VIT-25 ; il connaît `vitrine/`) ; effort `xhigh` |
| Branche | `feat/vit-27-modules-vendus`, depuis `main` `25a3794a` |
| Dossier | `..\travaux-planner\vit-27-modules-vendus` |
| Taille | L : le plan va au chef après la relecture du coordinateur |
| État | phase (a), plan, lancée le 4 déc. |

## Source du contenu (validée par le chef le 4 déc., « je valide »)

`..\travaux-planner\doc-parcours-applications\docs\plan\parcours-et-applications.md` (version 3, `5a88e1e5`), § 1, § 2, § 4, § 5 et § 7 avec les propositions des questions 1 à 15. L'état réel de chaque action de l'enseignant, de l'étudiant et du parent est dans l'audit de Cursor : `..\travaux-planner\doc-espace-enseignant\docs\conception\espace-enseignant\audit-actions.md` (`7e7c86d5`).

## Ce qui change sur le site

1. **Le registre** `vitrine/src/donnees/modules.js` suit le § 5 du document. Les 15 modules vendus sont : Planification (ancien « Emploi du temps »), Ressources, Suivi, Vacataires et heures, Évaluations, Vie scolaire et familles, Inscriptions, Frais et caisse, Paiements en ligne, Documents vérifiables, Pilotage, Échanges avec l'État, Stages, Formation et financeurs, et l'option IA.
2. **Ce qui devient gratuit** quitte les modules vendus et va dans « Inclus dans tout abonnement » (`socle`) : l'appel (ancien « Présences »), l'espace de cours, les quiz et les jeux, les annonces, et les actions du § 4 du document, rôle par rôle. Le contenu des pages actuelles (vidéos VIT-25, personnages VIT-26, bloc « Selon votre équipement » VIT-20d) est **gardé**, déplacé si besoin, jamais jeté sans le dire dans le plan.
3. **Chaque module a sa page de présentation**, y compris s'il est « Bientôt ». Elle contient :
   - **ce qu'il apporte** à l'établissement (colonne « Scolarité, administration » du § 5) ;
   - **les actions de chaque rôle** : scolarité et administration, enseignant, étudiant, parent ;
   - s'il s'utilise seul, ou avec quel autre module ;
   - pour chaque ligne, un état : **disponible** (prouvé dans le code, fichier cité dans le plan, comme pour VIT-20d) ou **bientôt**.
4. Les modules candidats du § 6 (Restauration, Transport, Internat, Santé) **n'apparaissent pas** : ils n'ont pas de calendrier.

## Règles du site, inchangées

- Ne promettre que ce qui existe ou se démontre (VIT-18) ; test de garde des textes et des superlatifs (VIT-18b) ; aucun prix, aucun pays, aucun nom d'école.
- 200 Ko au plus par page (VIT-19) ; CSP calculée par page (VIT-06).
- Français et anglais ; l'arabe construit, non indexé (comme aujourd'hui).
- Fichiers courts (300 lignes, et un composant par rôle de page), noms en français, commentaire de rôle en tête.

## Phase (a) : le plan, sans code

Écris `docs/conception/vitrine/vit-27-modules-vendus.md` d'après le [modèle](../modeles/conception.md) :
- les pages et les adresses (ancienne adresse `emploi-du-temps` : redirection Nginx ou page gardée ?) ;
- le menu « Applications », le catalogue, la page « Bientôt » (VIT-22), l'accueil, les pages par rôle, la FAQ et la page « Comparer » à mettre à jour ;
- le texte de chaque page de module (français), ligne par ligne, avec l'état de chaque action et sa preuve dans le code ;
- les tests à ajouter (registre, une page par module, aucun « disponible » sans preuve) ;
- les questions au chef, numérotées, chacune avec ta proposition.

Fichiers permis en phase (a) : ce plan et ta fiche de session `docs/sessions/2026-12-04-feat-vit-27-modules-vendus.md`. Pas `docs/plan/suivi.md`. Un commit par fichier. Livraison par **bundle** de `refs/heads/feat/vit-27-modules-vendus` dans `sortie\`, avec sa commande d'import, si l'index partagé refuse l'écriture. Aucune ligne de co-auteur. Rapport dans `sortie\`.

## Phase (b) : le code, après le visa du chef

Elle sera envoyée par un autre message.
