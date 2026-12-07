# Format des données attendues pour la démonstration

Document à joindre au courriel. Les exemples fictifs sont dans les fichiers joints (`emploi-du-temps.nominal.json`, `emploi-du-temps.limite.json`, `emploi-du-temps.vide.json`).
Si Odoo ne peut pas produire ce format, envoyez-nous votre export tel quel : nous ferons la conversion.

## Règles générales

- Fichiers JSON, encodage **UTF-8**.
- **Date** : `AAAA-MM-JJ` (ex. `2026-12-07`).
- **Heure** : `HH:MM` ou `HH:MM:SS`, en **heure locale de l'école**, sans fuseau (ex. `08:30:00`).
- **Date et heure précises** (annonces, alertes) : ISO 8601 avec fuseau (ex. `2026-12-06T18:30:00+01:00`).
- Champ facultatif sans valeur : `null`. Identifiants : nombres entiers stables d'un envoi à l'autre.
- Données **anonymisées ou fictives** de préférence ; aucune donnée d'étudiant mineur.

## Fichier « emploi du temps » (le principal)

Un objet avec `du`, `au` (dates), puis quatre listes : `groupes`, `seances`, `evenements`, `examens`.

| Liste | Champ | Obligatoire | Description |
|---|---|---|---|
| groupes | `id_groupe`, `nom_groupe` | oui | classes ou promotions de l'étudiant |
| seances | `id_affectation` | oui | identifiant de la séance |
| | `date_seance` | oui | jour de la séance |
| | `creneau.heure_debut`, `creneau.heure_fin` | oui | heures locales |
| | `statut` | oui | `planifie`, `confirme`, `annule`, `reporte`, `realise` ou `a_reprogrammer` |
| | `cours.code_cours`, `cours.nom_cours` | oui | matière |
| | `cours.type_cours` | non | CM, TD, TP… |
| | `groupe.nom_groupe` | oui | groupe concerné |
| | `enseignant.id_user`, `.nom`, `.prenom` | non | nom et prénom seulement |
| | `salle.id_salle`, `.nom_salle` | non | `null` si la séance est à distance |
| | `salle.batiment`, `.etage`, `.type_salle` | non | si connus |
| | `lien_visio` | non | adresse https d'un cours à distance |
| | `date_seance_initiale`, `creneauInitial` | non | seulement pour une séance reportée |
| evenements | `id`, `titre`, `type`, `date_debut`, `date_fin` | oui | `type` : `vacances`, `examen`, `ferie`, `ramadan`, `stage`, `autre` |
| examens | `id`, `titre`, `date`, `heure_debut`, `heure_fin`, `salles` | oui | `salles` : liste de noms |
| | `cours.code`, `cours.nom` | non | matière |

## Fichiers facultatifs

- **Profil de l'étudiant de démonstration** : `id_user`, `nom`, `prenom`, `identifiant` (obligatoires), `niveau` (facultatif). Compte fictif suffisant.
- **Annonces** : `titre`, `corps`, `date` (obligatoires) ; `auteur` (prénom, nom), `cible` (public visé).
- **Alertes** : `titre`, `message`, `date_envoi` (obligatoires).

Non demandés : absences, notes, bulletins (non affichés par l'application à ce stade).
