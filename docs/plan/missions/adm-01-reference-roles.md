# ADM-01 · document de référence : rôles et permissions

Document externe, collé par le chef le 6 déc. 2026 comme référence pour la mission [ADM-01](adm-01.md). Il est recopié ici pour que la session de conception le lise. Seules les tournures adressées au lecteur ont été retirées.

**Ce que le chef en a retenu (6 déc., outil de questions)** :
- les matrices du § 1 et les quatre niveaux du § 4 sont **la base du plan**. Le plan les adapte aux applications de Planner et soumet chaque écart au chef ;
- le **cumul des rôles** du § 6 est retenu (RBAC) ;
- **l'administrateur système est technique seul**, comme le dit le § 6. La ligne « CRUD partout » de la matrice du § 1 n'est donc **pas** retenue ;
- l'architecture « Odoo plus Moodle » des § 3 et 5 **ne s'applique pas** : Planner reste une seule plateforme, à pile inchangée. Ces paragraphes servent seulement à repérer ce qui relève de la gestion administrative et ce qui relève de la pédagogie.

---

## 1. Rôles métier (côté gestion administrative)

| Rôle | Étudiants | Enseignants | Emploi du temps | Salles | Notes | Finance | Configuration |
|---|---|---|---|---|---|---|---|
| Administrateur système | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| Direction | R | R | R | R | R | R | R limité |
| Secrétariat / Scolarité | CRUD | R | R | R | R | R | — |
| Responsable pédagogique | R | R | CRUD | R | R | — | — |
| Enseignant | R limité | R limité | R | — | CRUD limité | — | — |
| Responsable des salles | R | R | R | CRUD | — | — | — |
| Comptabilité | R limité | — | — | — | — | CRUD | — |
| Étudiant / Parent | R limité | — | R limité | — | R limité | R limité | — |

Légende :
- C : création ;
- R : consultation ;
- U : modification ;
- D : suppression ;
- « limité » : seulement les données autorisées, ou celles qui appartiennent à l'utilisateur ;
- — : aucun accès.

## 2. Rôles standards de Moodle (côté pédagogie)

| Rôle | Cours | Ressources | Devoirs | Notes | Utilisateurs | Configuration |
|---|---|---|---|---|---|---|
| Administrateur | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| Manager | CRUD | CRUD | CRUD | CRUD | CRUD limité | R limité |
| Créateur de cours | CRUD | CRUD | CRUD | CRUD | — | — |
| Enseignant | R | CRUD | CRUD | CRUD | R limité | — |
| Enseignant non éditeur | R | R | R | U limité | R limité | — |
| Étudiant | R | R | CRUD sur ses travaux | R limité | R sur son profil | — |
| Invité | R limité | R limité | — | — | — | — |

C'est une proposition fonctionnelle simplifiée. Dans Moodle, les droits réels dépendent des capacités, du contexte et des règles d'attribution des rôles. CRUD n'y correspond pas à une seule permission native.

## 3. Partage entre gestion administrative et pédagogie

| Fonction | Gestion administrative | Pédagogie |
|---|---|---|
| Inscription d'un étudiant | source principale | compte créé ou synchronisé |
| Classes et groupes | source principale | groupes et cohortes |
| Affectation des enseignants | source principale | attribution aux cours |
| Matières | source principale | cours pédagogiques |
| Planification des cours | source principale | affichage ou consultation |
| Réservation des salles | source principale | pas d'équivalent |
| Évaluations | suivi administratif | réalisation des évaluations |
| Saisie des notes | selon l'organisation | notes pédagogiques |
| Bulletin scolaire | consolidation | résultats exportés |
| Paiement des frais | source principale | aucun accès financier |
| Absences | gestion administrative | suivi pédagogique complémentaire |
| Documents | documents administratifs | supports de cours |

## 4. Quatre niveaux de permission

1. **Consultation** : l'utilisateur voit seulement les informations autorisées.
2. **Opérationnel** : il crée et modifie des données dans son périmètre.
3. **Validation** : il valide des décisions, par exemple un emploi du temps ou des notes.
4. **Administration** : il configure la plateforme, les droits et les paramètres.

Exemples :
- un enseignant ne modifie ni les inscriptions, ni les factures, ni la structure pédagogique d'ensemble ;
- un responsable pédagogique modifie la planification, mais pas les paramètres techniques ;
- un étudiant consulte ses résultats, son emploi du temps et ses documents, sans accès aux données de ses camarades.

## 5. Architecture décrite par le document (non retenue pour Planner)

Le document propose deux systèmes séparés et synchronisés :
- un **ERP** (Odoo) pour la gestion administrative : étudiants, enseignants, classes, salles, emplois du temps, facturation ;
- un **LMS** (Moodle) pour la pédagogie : cours, ressources, devoirs, quiz, notes, suivi pédagogique.

Les deux partageraient l'identité et les données communes par API. Planner réunit ces deux côtés dans une seule plateforme.

## 6. Rôles et utilisateurs

Les rôles se distinguent des utilisateurs. Un utilisateur peut cumuler plusieurs rôles :
- un enseignant peut aussi être responsable pédagogique ;
- un secrétaire peut aussi être responsable des inscriptions ;
- un directeur peut aussi être enseignant ;
- un administrateur technique ne doit pas disposer automatiquement de tous les droits métier.

C'est un contrôle d'accès par rôles (RBAC), plus souple.
