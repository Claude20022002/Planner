# Questions de produit · accueils des rôles (UIX-14a)

Maquettes seulement. Chaque question a une proposition, pour le chef.

| N° | Question | Proposition |
|---|---|---|
| 1 | Après la grille, ouvrir l’application du rôle mène-t-il à cet accueil court, ou à la première rubrique ? | Oui : l’application s’ouvre sur cet accueil. La grille reste l’arrivée après connexion. |
| 2 | Un compte qui cumule plusieurs rôles voit-il un accueil par application, ou un seul accueil fusionné ? | Un accueil par application ouverte. Pas de fusion sur une seule page. |
| 3 | Les blocs des fonctions pas encore codées (validation d’emploi du temps, frais, justificatifs, jurys) figurent-ils déjà sur la maquette ? | **Tranchée par Q7 du plan UIX-14** (`docs/conception/interface/uix-14-ecrans-roles.md`, § 3.1 et § 4.3) : seulement ce qui existe ; aucun bloc « prévu » ni « bientôt » à l’écran. Les modules à venir sont décrits au § 4.3 du plan. |
| 4 | Sur l’accueil de la direction, quels chiffres restent, une fois la planification sortie ? | Versions à valider, documents à signer, un instantané court de l’école (effectifs, signalements ouverts). Ni « Prochains départs », ni « Planifier une séance ». |
| 5 | La comptabilité n’a aujourd’hui que l’export des heures des vacataires. L’accueil montre-t-il déjà les frais et les relevés de paie ? | L’export est l’action réelle. Frais et relevés apparaissent en état vide « prévu », sans chiffre inventé de caisse. |
| 6 | L’observateur voit-il des noms d’étudiants ? | Non. Volumes, heures et séances sans donnée nominative, avec la portée et la date de fin. |
| 7 | L’intervenant et l’enseignant partagent l’espace enseignant. Deux accueils distincts ? | Oui. L’intervenant n’écrit pas le cours et n’envoie pas d’annonce aux groupes. |
| 8 | Un seul état vide par page suffit-il pour la correction ? | Oui pour ces maquettes. Le produit montrera l’état vide de chaque bloc. |
| 9 | Les devoirs, masqués dans le produit, apparaissent-ils sur l’accueil de l’enseignant et de l’étudiant ? | Non, tant que l’interrupteur est éteint. Une question de classe ou un support suffit. |
| 10 | L’accueil de la scolarité traite-t-il les reports, alors que la planification les traite aussi à portée école ? | Oui pour la scolarité : c’est sa file du jour. La planification garde les reports de sa portée. Le partage exact reste à confirmer. |

## Reprise sur le plan UIX-14 fusionné (24-25 déc., équipe 7)

Décision du chef du 24 déc. (Q-U2 = oui) : les maquettes sont reprises sur les écarts E1 à E6 de l’inventaire (`docs/conception/interface/uix-14/inventaire-ecrans-roles.md`, § 2), une maquette par commit.

| Écart | Où | État | Commits |
|---|---|---|---|
| E1 · SYS sans « À traiter » ; Usage du mois, Journal, Identité | SYS | repris | `b9a5127b` |
| E2 · aucun bloc « prévu » ou « bientôt » | DIR, SCO, CPT, VIE | repris | `b4a1d0b6` (DIR), `3594c1db` (SCO), `0632aa59` (CPT), `334e6791` (VIE) |
| E2 · (suite) | PED, PLN, SAL, OBS | rien à retirer : le décompte de l’inventaire comptait « imprévu » et « heures prévues » | — |
| E3 · bouton plein seulement pour Planification, Espace enseignant, Comptabilité ; ailleurs un lien | SYS, DIR, SCO, PED, SAL, ETU, VIE, OBS ; PLN (« Planifier une séance ») | repris | `b9a5127b`, `b4a1d0b6`, `3594c1db`, `eff10d6e`, `a321ae40`, `244f7f08`, `334e6791`, `e86f68d9` ; PLN `bebe3119` |
| E3 · (suite) | CPT, ENS, INT | déjà conformes (« Exporter les heures », « Faire l’appel ») : aucun changement | — |
| E4 · DIR : « À décider » en note barrée tant qu’EDT-10 n’existe pas ; « L’école cette semaine », trois chiffres liés | DIR | repris | `b4a1d0b6` |
| E5 · VIE sans « Justificatifs » ; « Séances d’aujourd’hui sans appel » | VIE | repris | `334e6791` |
| E6 · OBS : bandeau permanent et « Votre accès » ; « Supports des cours » en attente du chef | OBS | repris | `e86f68d9` (avec `.bandeau-portee` dans `commun.css`) |
