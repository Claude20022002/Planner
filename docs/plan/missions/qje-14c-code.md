# QJE-14c · Code : les étudiants répondent à un formulaire

| | |
|---|---|
| Plan | [qje-14c-reponses.md](../../conception/jeux/qje-14c-reponses.md), **validé par le chef le 26 déc. 2026** avec la migration 0085 et `id_cours`, sur `doc/qje-14c-plan-court` (`a49b0f911`) |
| Agent | session « MOB-23 lot 3 stages encadrés » |
| Branche | `feat/qje-14c-reponses`, depuis `doc/qje-14c-plan-court` mise à jour sur `origin/main` |
| Dossier | `..\travaux-planner\qje-14c-reponses` |
| Migration | 0085, réservée |

## À faire

1. **D'abord** le branchement de L3 après la fusion de #698, au signal de la coordination. En attendant, QJE-14c peut commencer.
2. Compléter le § 4.3 du plan : après MOB-24 lot A (#702), « À remplir » se place sous la prochaine séance, près des sondages.
3. Suivre les étapes du § 9 et les fichiers du § 5. Rien hors du § 5 sans le demander.

## Conditions

- L'interrupteur `questionnaires_actifs` reste éteint partout.
- Relecture de sécurité avant la PR prête ; **le chef fusionne**.
- QJE-19 lot 1a modifie aussi `backend/services/studio/sessions.js` (`listerSessions`, `supprimerSession`) et `questionnaires.js` (`supprimerQuestionnaire`) : ne pas réécrire ces trois fonctions ; s'il le faut, le dire avant.
- `mobile/src/cours/**` et la page d'un cours sont à #702 : la partie téléphone de l'étudiant se fait après sa fusion.
- Une commande lourde à la fois ; Docker seulement avec le verrou de tests, au signal de la coordination.
- Pas de co-auteur ; pas de push ; `suivi.md` non modifié. À la fin : fiche de session, SHA et chiffres.

## Garde de suppression (26 déc.)

QJE-19 lot 1a crée `backend/services/studio/participations.js` (`refuserSiParticipations`) et l'appelle dans `supprimerSession` et `supprimerQuestionnaire`. QJE-14c y ajoute le compte des réponses anonymes après la fusion du lot 1a, avec son test d'intégration. **QJE-14c ne fusionne pas sans cette garde** : sans elle, supprimer un questionnaire anonyme rempli efface ses réponses.
