# Correctif : une alerte ouvre l'écran dont elle parle

Plan court. Visé par la coordination de Cursor le 1er janvier 2027, par délégation (correctif S, sans migration, ni sécurité, ni choix de produit). Relevé d'origine : défauts 5 et 6 des manques par rôle.

## Cause

`mobile/src/alertes/liens.js` traduit le lien d'une alerte en écran du téléphone. Il ne connaît ni les devoirs avec fichier, ni les examens, ni « Mon service », ajoutés après lui. Ces liens retombent sur la liste des alertes : toucher la ligne ne fait rien.

## Ce qui change

| Lien envoyé par le serveur | Étudiant | Enseignant |
|---|---|---|
| `/jeux/devoirs-fichier/<id>` | le devoir | le devoir n'est pas envoyé à l'enseignant : liste des alertes |
| `/mes-examens` | Examens | surveillance : aucun écran sur le téléphone, le message dit tout. Liste des alertes |
| `/quiz/code/<code>` | le scanner, comme le message le demande | liste des alertes |
| `/demandes-report`, `/demandes-report?demande=<id>` | liste des alertes | Mon service, onglet Reports |
| `/disponibilites` | liste des alertes | Mon service, onglet Disponibilités |
| `/mes-affectations` | liste des alertes | Planning |
| `/mes-services` | liste des alertes | Mon service, onglet Services |

Dans la liste, le rôle vient du compte. Pour une notification touchée application fermée, le compte n'est pas encore lu : c'est le rôle gardé à la dernière connexion qui sert (`mobile/src/auth/roleGarde.js`, déjà utilisé hors réseau). Un identifiant qui n'est pas un nombre, ou un lien inconnu, mène toujours à la liste des alertes. Aucun changement du serveur ni du site.

**Après relecture.** Le toucher qui lance l'application fermée se lit à part (`getLastNotificationResponse`) : l'écoute seule peut le manquer. Sans session, il attend la connexion, pour que le rôle du compte choisisse l'écran (`mobile/src/alertes/useNotificationTouchee.js`).

## Vérification

- Un test par ligne du tableau, pour les deux rôles, et un test qui vérifie que chaque écran ouvert existe dans `mobile/src/app`.
- Le test échoue sur le code d'avant.
- Suite entière du téléphone.

## Hors de ce correctif

- Répondre à une proposition de report sur le téléphone : l'onglet Reports est en lecture seule. Lot à part.
- Rejoindre un quiz en direct d'un seul toucher, sans scanner.
