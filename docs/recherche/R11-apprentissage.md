# R11 · Apprendre les habitudes de planification

3 décembre 2026, chercheur (Claude n° 2). Mission `boites/claude-2/2026-12-03-2313-mission-R11-apprentissage.md` (décisions du chef du 3 déc. : N1 → N4, N1 à N3 dans la base de l'école, seuls des réglages passent d'une école à l'autre, première note sur 10 **sans** apprentissage). Étiquettes de R3 : **lu**, *fait* (lecture du code, avec lignes), *résumé*, **à vérifier**, *hypothèse*. Références : [BIBLIO.md](BIBLIO.md). **Aucun code, rien de mesuré ici.**

## 0. La prémisse « ne pas refaire d'énormes calculs »

*Fait* : le noyau rend un premier planning valide en **1,23 s au plus** sur `confirm` (33 instances simulées), le reste des 60 s sert à la qualité (`REFERENCE_SOLVERS_STUDY.md` § 1 ter, l. 59). Sur nos instances, le calcul n'est donc pas « énorme » pour la faisabilité ; la prémisse est fausse sous cette forme. Réserves du même texte : instances simulées, 94 % des paramètres supposés.
Ce que l'apprentissage peut gagner (*hypothèse*, chacune mesurable) : (a) **mise en place** : l'école ne règle pas 498 paramètres, on lui propose un profil ; (b) **acceptation** : moins de corrections à la main, parce que le planning ressemble à ses habitudes ou à l'an passé ; (c) **qualité à temps égal** : un bon départ laisse plus de temps au recuit. Le temps lui-même ne compte que pour la réoptimisation, où H5 demande ≤ 20 % d'un calcul à froid (`docs/PROTOCOL.md:24`).
Réfutation : (b) si les corrections à la main ne baissent pas ; (c) si l'écart de coût à 60 s reste dans le bruit du noyau, 4,6 à 16,1 % (`REFERENCE_SOLVERS_STUDY.md` § 1 ter, l. 42).

## 1. N1 · Repartir du planning précédent

**1.1 Ce qui change d'une année à l'autre** (*fait*, lecture du schéma).

| Objet | Clé dans la base | D'une année à l'autre |
|---|---|---|
| Séance envoyée au solveur | `e<id_enseignement>-<n>` (`backend/services/generation/timefold/probleme.js:124-125`) | **nouvelle** : l'enseignement porte sa période (`backend/models/Enseignement.js:17-21`) |
| Groupe | `id_groupe`, avec `id_annee` et un parent (`Groupe.js:25-30`, `:42`) | **nouveau** chaque année |
| Cours | `code_cours` (`Cours.js:12`) | stable |
| Composante (CM, TD…) | `id_composante`, rattachée au cours (`CoursComposante.js:13-18`) | stable *(hypothèse : rien ne la recopie par année ; **à vérifier**)* |
| Salle, enseignant, créneau | `id_salle`, `id_user`, `id_creneau` (jour, rang, régime) | stables, sauf départ, fermeture ou grille changée |
| Période | unique par (`id_annee`, `code`) (`Periode.js:39`) | S1 de l'an $N$ ↔ S1 de l'an $N-1$ par le code |

Aucun code de reconduction d'une année à l'autre (recherche « reconduire », « rentree », « annee_precedente » dans `backend/` : absence constatée). Les changements possibles : séance ajoutée ou retirée ; effectif, longueur, nombre par semaine, enseignant ou groupe changés ; salle ou enseignant disparus ; grille changée.

**1.2 Correspondance des séances** (proposition). Clé d'une séance : $\kappa(\ell)$ = (`code_cours`, type de composante, groupes directs, enseignant). Trois passes, déterministes (égalités départagées par identifiant) : (i) clé égale ; (ii) clé égale sauf l'enseignant (remplaçant) ; (iii) groupes **mis en regard** une fois pour toutes (même filière, même niveau, même nom), puis (i) et (ii). Le reste est « nouveau » ou « retiré ». Dans une même clé, les $n$ séances d'un enseignement sont interchangeables : on les apparie dans l'ordre de leurs créneaux. Chaque passe est un couplage biparti (une ancienne pour au plus une nouvelle), polynomial (**lu** : Schrijver [36], couplage biparti) ; ici, des clés égales suffisent, sans pondération. La mise en regard des groupes (iii) se **montre** à l'école avant usage : jamais en silence (Q26).

**1.3 Départ réparé.** On reporte (créneau, salle) de l'an passé sur chaque séance appariée : c'est $\tilde x$, souvent **invalide** (salle trop petite si l'effectif monte, enseignant indisponible, créneau supprimé, nouveaux conflits). Réparer = garder les positions encore admissibles une à une, puis construire le reste ; c'est déjà le schéma du noyau (§ 1.4). Ensuite deux choix : (A) départ seul, le recuit reste libre ; (B) départ et terme de stabilité de R3, $d(x,\tilde x)$ mesuré sur les **seules** séances appariées. C'est un problème de perturbation minimale avec beaucoup de séances perturbées à la fois ([1] § 6 : jusqu'à environ 13,4 % en entrée, **lu**). La réparation par fenêtres centrées sur les séances non reportées est l'étape E1 à E3 de [PLAN-LNS.md](PLAN-LNS.md) (§ 5, point 1) ; le terme $d$ est celui de [R3](R3-reoptimisation.md) § 3, mais $x_0=\tilde x$ n'est **pas** le planning publié de Q1 : c'est un autre usage, à trancher (Q27).

**1.4 Ce que le noyau accepte déjà** (*fait*, lecture, branche `etude/mot-14-recherche`).
- Contrat : `solve(…, warm_start=None)` (`bench/BENCHMARK_CONTRACT.md:238`) ; un départ est une solution `solution.v1`.
- Export : départ indexé par `lesson_id` ; une séance, une salle ou un créneau **inconnus** font échouer l'export (`bench/kernel/export.py:53-63`) ; une séance absente du départ part vide (`:156`). La correspondance de § 1.2 doit donc précéder l'appel ; un départ brut de l'an passé serait refusé (identifiants nouveaux).
- Construction : épinglées d'abord (`Construction.java:45-48`) ; départ entier s'il est valide (`:81-93`) ; sinon séance par séance, si le créneau et la salle sont dans le domaine, l'horaire valide, le vœu non « impossible » (`:95-98`) et si la pose ne crée aucune faute dure (`:100-104`) ; puis la construction habituelle (`:59-76`).
- Manques : (1) aucun terme de distance dans le score (« départ » n'apparaît que dans `Construction`) : le recuit peut tout déplacer ; pour Timefold, 74 affectations sur 84 changées après 30 s (audit M4, `docs/SOLVER_AUDIT.md:107-109`), non mesuré pour le noyau. (2) Un redémarrage retire **toutes** les non-épinglées, départ compris (`Construction.java:231-234`) : sur une instance difficile, le départ réparé se perd (voir Q25). (3) Le calendrier v1.3 est refusé (`export.py:99-100`). (4) Planner n'envoie aucun départ : séances `epinglee: false`, sans créneau (`probleme.js:141`) ; seules les séances déjà tenues sont envoyées épinglées (`:184-198`).

## 2. Signaux : ce qu'on enregistrerait (liste fermée)

**Existant** (*fait*). `HistoriqueAffectation` garde déjà chaque changement : action (création, modification, suppression, annulation, report), date et heure, anciennes et nouvelles données en JSON, commentaire, forçage, `id_affectation` et **l'auteur** `id_user` (`backend/models/HistoriqueAffectation.js:12-43`), écrit par `backend/services/planning/seances.js:76`. C'est un journal de gestion, pas une source d'apprentissage : il porte l'auteur, que la décision 4 du chef exclut.

| N° | Signal | Contenu | Sert à |
|---|---|---|---|
| G1 | geste | type ∈ {déplacer, changer de salle, échanger, épingler, désépingler, retirer, forcer, annuler} | N2 : quoi corrige-t-on |
| G2 | avant | créneau, salle, et les compteurs de règles $\varphi(x)$ du vérificateur (un nombre par règle) | N2, N3 |
| G3 | après | idem, $\varphi(x')$ ; donc $\Delta\varphi=\varphi(x')-\varphi(x)$ | N2 (optimisation inverse) |
| G4 | proposition refusée | suggestion de Planner montrée puis écartée (rang dans le front de R3), ou planning calculé remplacé | N2 : préférence révélée |
| G5 | contexte | phase (brouillon, publié), séance issue du calcul ou saisie à la main, **jour** (pas l'heure) | tri des signaux |

Rien d'autre : ni auteur, ni commentaire libre (il peut contenir un nom ; le motif d'un forçage reste dans le journal de gestion, Q14), ni `id_affectation` (sa jointure avec `HistoriqueAffectation` rendrait l'auteur), ni l'heure du geste. Un geste « annulé » dans la minute (R9, principe annuler) n'est pas un signal : il est retiré avec celui qu'il annule.

**Minimisation.** Un geste sans auteur peut encore **désigner une personne** : (1) la séance désigne son enseignant et son groupe ; « on retire toujours Mme X du lundi » est une donnée sur Mme X, parfois sensible (santé, famille), *hypothèse* sur la nature, certaine sur l'identification ; (2) l'auteur se devine : seule l'administration modifie (Q19), souvent une ou deux personnes, et le jour du geste suffit à la retrouver. Proposition, en deux niveaux :
- **N-détail** : G1 à G5 avec la séance, donc l'enseignant ; gardé dans la base de l'école jusqu'au calcul de l'année suivante, 13 mois au plus (*hypothèse*), puis agrégé et effacé. Usage : N1, N2 et les **questions posées à l'école** (§ 3), rien d'autre.
- **N-agrégé** : comptes par (règle, sens de $\Delta\varphi$), par (type de geste, jour, rang), par type de séance ; aucun identifiant de personne, de groupe ou de salle. Seul niveau permis pour N3 et, réduit aux réglages, pour N4.
Enregistrer demande probablement une migration (décision 4) : la liste ci-dessus est l'entrée du plan à présenter au chef ; aucun numéro réservé. Durées et base légale : avis juridique (décision 3), Q28.
