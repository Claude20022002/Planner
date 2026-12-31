# QJE-14c · Plan court : les étudiants répondent à un questionnaire

| | |
|---|---|
| Accord | le chef, 26 déc. 2026 (MOB-25, question 7) : lancer QJE-14c ; **son plan court lui est soumis avant tout code** |
| Plan d'ensemble | [qje-14-studio-forms.md](../../conception/jeux/qje-14-studio-forms.md), validé le 21 nov. |
| Agent | session « MOB-23 lot 3 stages encadrés » |
| Branche | `doc/qje-14c-plan-court`, depuis `origin/main` |
| Dossier | `..\travaux-planner\qje-14c-plan-court` |
| Migration | 0085, réservée à QJE-14c dans `suivi.md` |

## À faire

**Un document seulement, aucun code** : `docs/conception/jeux/qje-14c-reponses.md`, sur le modèle de `qje-14a-modele.md` et de `qje-14b-editeur.md`.

- Répondre depuis le site et depuis le téléphone, sur un chemin de sections et de sauts refait par le serveur.
- Réponses nominatives et anonymes : tables de la migration 0085, transaction, ce qui est figé, seuil de 3 réponses.
- Ce que le lot E de MOB-25 lira : la synthèse par question. Dire si elle vient de 14c ou de 14d.
- L'interrupteur `questionnaires_actifs`, l'effacement après 12 mois, les notifications.
- Contrôler le plan d'ensemble contre le code livré par 14a et 14b, et nommer chaque écart.
- Tests, retour arrière, questions numérotées avec leur proposition. Ne pas reposer une question déjà tranchée.

Le branchement de L3 après la fusion de #698 passe avant : l'interrompre au signal de la coordination.

## Conditions

Pas de co-auteur ; pas de push ; `suivi.md` non modifié. À la fin : SHA et questions à la coordination de Cursor.
