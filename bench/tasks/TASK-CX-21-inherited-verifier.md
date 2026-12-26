# TASK-CX-21 · Fautes héritées et partiel : vérificateur et cas (E1, première moitié)

Plan validé par le chef le 4 décembre : `mot-14-integration-noyau.md`, § 2 bis (B1 à B3) et E1 (branche `etude/mot-14-integration-noyau`). Contrat : **v1.4, § 3.8**, écrit avant ce code. Branche `etude/mot-14-epinglees`, base `etude/mot-14-banc-solveur`. **Ne pas lire ni modifier `bench/kernel/` dans cette tâche** : le vérificateur s'écrit d'après le contrat seul.

## À faire

1. `bench/verifier/` : entrées v1.4 ; partage nouvelles / héritées par code ; faisabilité et statut partiel ; `n_unplaced`, `inherited_violations`. Totaux par code **identiques** à v1.3.
2. `bench/generator/` : variantes à épinglées, à partir d'instances plantées. Saines ; deux sur le même créneau et la même salle ; même enseignant en semaines alternées (deux motifs, sans calendrier, comme `probleme.js:163-200` les envoie) ; sur une indisponibilité ; salle hors liste ; journée d'enseignant déjà au-dessus du plafond ; deux campus sans le temps du trajet. Chaque variante dit combien de fautes héritées elle plante, comptées sans le vérificateur.
3. Les adaptateurs qui ne savent pas encore v1.4 **refusent clairement** ces instances : jamais de silence.

## Épreuves

- Toutes les instances d'avant : rapports du vérificateur identiques, octet pour octet après tri des clés, hors champs nouveaux.
- Total planté = total hérité, pour chaque variante ; une épinglée déplacée reste un c02 ; une libre ajoutée à une journée déjà dépassée rend h11 nouvelle ; une libre glissée **entre** deux épinglées change les voisines de h12 (cas à deux campus, trajets donnés par paire).
- Mutants à tuer : héritée si **une** leçon est épinglée ; h11 soustraite au lieu d'être partagée ; salle hors liste comptée c02 ; partiel annoncé faisable ; `EN_MEME_TEMPS` à moitié placé accepté.
- `pytest` sur `bench/verifier`, `bench/generator`, `bench/adapters`, avec les nombres.

## Règles

Fichiers : `bench/verifier/`, `bench/generator/`, refus dans `bench/adapters/` ; le contrat et les schémas sont au coordinateur. Graines 1 à 99, jamais 301 à 303 ni ITC-2007 pairs. Fichiers de 300 lignes au plus. Le contrat contredit le code, ou est ambigu : arrêtez-vous sur ce point, dites-le, continuez le reste. Bundle et rapport dans `..\boites\codex\sortie\`. Jamais de push ni de co-auteur d'agent.
