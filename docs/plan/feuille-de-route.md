# Feuille de route : le pilote du supérieur, bloc par bloc

| | |
|---|---|
| Mise à jour | 11 déc. 2026, QUA-16c ([plan validé](../conception/qualite/qua-16-prd-app-flow.md)), d'après `origin/main` à `b0bf708a` |
| Tenue par | le coordinateur |
| Remplace | la version du 21 nov. (files des agents, étapes du site vitrine) : elle reste lisible dans l'historique, au commit `6d540d0f` |
| Avec | [suivi.md](suivi.md) pour l'état fin de chaque fonction et les missions en cours ; [decisions.md](decisions.md) pour les décisions ; le [README du plan](README.md), § 2, pour les étapes au-delà du pilote |

## 1. L'ordre décidé

1. **Le supérieur jusqu'au bout, puis on descend** (21 nov.) : on conçoit pour toutes les écoles, on construit pour le supérieur. Ensuite la formation professionnelle, le lycée, le collège, le primaire ([README](README.md), § 2).
2. **Le pilote : une seule école du supérieur, sur sa propre installation** (7 déc.). Plusieurs écoles sur une installation (PLA) viennent après le pilote, sauf PLA-03.
3. **Le cœur du pilote** (7 déc.) : la planification avec son studio, l'appel, les devoirs et les supports de cours.
4. **Des blocs courts**, qui comptent comme des chantiers : au plus trois ouverts, un bloc se ferme avant qu'un autre s'ouvre à sa place (7 déc.).
5. **Le mobile d'abord** (9 déc.) : « on finit l'app et ses écrans ». Dans une première phase, l'application est la seule pièce de Planner dans la vie de l'école pilote ; ses données viennent d'Odoo ([plan du mobile](../conception/application/mob-finir-application.md)).
6. **D, puis B ; C en pause ; A pas pour l'instant** (10 déc. au soir). Les PR de C déjà codées se finissent. **Aucune fonction neuve hors des blocs** (7 déc.), sauf la documentation de QUA-16 et QUA-17, décidée le 11 déc.

Sources : [decisions.md](decisions.md), sections du 21 nov., du 7 déc. (« le pilote du supérieur, bloc par bloc »), du 9 et du 10 déc. ; [suivi.md](suivi.md), « Chantiers ».

```mermaid
flowchart LR
    D["D. L'application mobile<br/>ouvert, priorité 1"] --> B["B. L'école se configure seule<br/>ouvert, priorité 2"]
    B --> C["C. La planification et son studio<br/>en pause depuis le 10 déc."]
    C --> E["E. Les devoirs et les supports<br/>pas encore ouvert"]
    A["A. Héberger une école seule<br/>ouvert, en attente"] -.-> P(("Pilote réel"))
    D --> P
    E --> P
```

## 2. Bloc par bloc : ce qui reste pour le pilote

État relevé le 11 déc. sur `main` et dans les PR ouvertes. Le [PRD par rôle](prd-par-role.md) donne le détail par fonction.

### D. L'application mobile (ouvert le 9 déc., priorité 1)

Le bloc suit les lots du plan validé le 9 déc. ([mob-finir-application.md](../conception/application/mob-finir-application.md), § 4). « Fini » : l'étudiant et l'enseignant, complets, sur un vrai téléphone.

| Lot | Contenu | État le 11 déc. |
|---|---|---|
| 0 | plan du mobile ; plan MOB-02 corrigé ; protocole du test A/B/C | plan validé ; MOB-02 : PR #450 (plan) |
| 1 | socle étudiant : préchargement (MOB-06), mesure de l'ouverture (MOB-03), pdf.js local (MOB-09) | MOB-06 fusionné (#470) ; MOB-09 fusionnée (#384) ; MOB-03 à faire |
| 1b | justificatifs d'absence (VSC-03a) | plan validé (#475) ; serveur en PR #478 ; écran de la scolarité (lot 3) ensuite |
| 2 | socle enseignant (MOB-02) : route, rôle, écran d'appel | à faire (Alexis ; aucun commit depuis le 9 déc., date de reprise au chef) |
| 3 | appel sans réseau sur le téléphone (MOB-08 natif) | à faire ; le serveur et le pilote web sont sur `main` (#308) |
| 4 | versions A (#471), B (plan #450) et C (#457) ; tour A/B/C, puis A/B ; fusion de la version retenue | en cours, toutes en brouillon |
| 5 | étude des rôles sur le téléphone | à faire |
| 6 | synchronisation continue depuis Odoo (ADM-03b) | à faire : plan au chef |
| 7 | pilote : distribution, usage, correctifs | après les lots 4 et 6 |

**Reste pour le pilote** : lots 2, 3, 4, 6 et 7 ; l'essai sur un vrai téléphone (MOB-01) et la mesure de MOB-03.

### B. L'école se configure seule (ouvert le 7 déc., priorité 2)

Fonctions : ADM-01, ADM-03, ADM-04 (modèle du supérieur).

| Fonction | État le 11 déc. |
|---|---|
| ADM-01, rôles et habilitations | lot a (#395, migration 0108) et avenant des douze rôles (#435, migration 0112) fusionnés ; **lot b en PR #437, bloquante** (trois défauts de sécurité, dont un retrait de responsable de filière qui laisse les droits : `suivi.md`, état du 10 déc.) ; lots c en PR : #441, #444, #445, #438, #440, #439 ; lot d (menus par rôle, avec UIX-14, plan en attente du chef) et lots e, f à faire |
| ADM-03, import | à faire ; se fait pour le supérieur sans VSC-07 (7 déc.) |
| ADM-04, assistant de démarrage | à faire |

**Reste pour le pilote** : les droits branchés (lots b et c), les menus par rôle (lot d), l'import et le démarrage. Sans le lot b, aucun compte ne peut recevoir un rôle autre que ceux d'avant ([PRD](prd-par-role.md), § 1).

### C. La planification et son studio (ouvert le 7 déc., en pause depuis le 10 déc.)

Fonctions : EDT-09, MOT-05, MOT-14, EDT-01, EDT-02, EDT-03, EDT-04, EDT-06 ; MOT-13c y est passée le 7 déc.

| Fonction | État le 11 déc. |
|---|---|
| EDT-01 (changement structurel refusé), EDT-04 (PDF et courriels selon l'école), EDT-06 (convocations) | fusionnées (#425, #265, #452) |
| EDT-02 (horaires saisonniers) | PR #391, à finir (PR déjà codée) |
| EDT-09 (Studio de planification) | plan à valider (corrections : #467) |
| EDT-03 (explication des conflits), MOT-05 (profils lus en base) | à faire |
| MOT-14 (programme solveur) | PR #331 (recherche) |
| MOT-13c | visa du chef attendu |

**Reste pour le pilote** : le studio (EDT-09) et l'explication des refus (EDT-03), quand le bloc reprend.

### E. Les devoirs et les supports de cours (pas encore ouvert)

Fonctions : COU-02 à COU-06, COU-12, BIB-06.

| Fonction | État le 11 déc. |
|---|---|
| COU-02 (devoirs avec fichier) | fusionnée et **masquée** (#385 à #387) : l'allumer est un commit à part, à la mise en service (`shared/fonctions.js`) |
| COU-04 (questions de la classe), COU-05 (« vu »), COU-12 (annonces) | fusionnées (#392 ; #390, #394, #397 ; #380) |
| COU-03 (commentaires), COU-06 (export des notes d'un devoir) | à faire |
| BIB-06 (API de la Bibliothèque) | fusionnée (#432) ; écrans web (BIB-09) et mobile (BIB-10) à faire ; les deux dépôts de cours encore sur StudyLib relèvent de BIB-07 (plan de Codex) |

**Reste pour le pilote** : ouvrir le bloc ; COU-03, COU-06, les écrans de la Bibliothèque, et la mise en service des devoirs.

### A. Héberger une école seule (ouvert le 7 déc., en attente)

Fonctions : EXP-02, EXP-03, EXP-04, EXP-05, PLA-03, EXP-08.

| Fonction | État le 11 déc. |
|---|---|
| EXP-02 | lot a fusionné (#179) ; lot b à faire |
| EXP-03, EXP-05 | code fait ; mise en service à faire |
| PLA-03 | lot a fusionné (#173) ; lot b : PR #446, qui contredit le plan validé le 15 nov. (au chef) |
| EXP-04 | à faire |
| EXP-08, test d'intrusion | à faire ; **condition légale** avant toute donnée réelle de mineur, avec le contrat de sous-traitance et le dossier CNDP de l'école ([README](README.md), § 6) |

**Reste pour le pilote** : tout le bloc, et l'hébergement de l'école pilote (Q-09, Q-23).

## 3. Après le pilote

Décidé le 7 déc. : VSC-08 (évaluations, crédits et jurys), DOC, INS, FIN (toujours après VEN-02), RHP-01, les quiz et les jeux (QUI, JEU), puis plusieurs écoles sur une installation (PLA-01, PLA-02, PLA-04, PLA-05, PLA-07, PLA-06). Les étapes 4 à 7 restent celles du [README](README.md), § 2.

## 4. Le site vitrine, en pause (7 déc.)

Le chantier VIT est fermé depuis le 7 déc. : ce qui est codé se finit (VIT-29, VIT-30, VIT-02, VIT-16) ; VIT-28 attend la fin du pilote ([suivi.md](suivi.md), « Fermés »). La **mise en ligne du site** (VIT-06) garde ses douze conditions du 18 et du 19 nov. : audit de `vitrine/`, mentions légales, logos officiels, site non indexé sur le sous-domaine, contenu complet, vidéo, illustrations, pages par rôle, catalogue et FAQ, ajouts d'après OpenEduCat, contact réel, performance mobile. Leur texte complet et leurs fiches sont dans la version du 21 nov. (`git show 6d540d0f:docs/plan/feuille-de-route.md`).

## 5. Questions

| N° | Question | Proposition |
|---|---|---|
| 1 | Le bloc A est « ouvert, en attente » : il compte parmi les trois chantiers ouverts sans avancer. Faut-il le passer « en pause », comme C ? | Non : il reste ouvert, car l'hébergement de l'école pilote en dépend, et il ne demande rien aux agents avant que le chef le relance |
| 2 | Le bloc E n'a pas de date. Quand s'ouvre-t-il ? | Quand B ou D se ferme, à la place du bloc fermé (règle des trois chantiers) ; le plan du mobile fait venir les « Classes » et les devoirs **pendant** le pilote (question 6 de ce plan) |
