# Mission · « Reportée » au lieu d'« Annulée » sur le site, dans les notifications, les courriels et l'agenda

| | |
|---|---|
| Demande | chef, 26 déc. 2026 : « Un cours peut être reporté, pas annulé » ; proposition validée le même jour : le même mot partout |
| Agent | session « Recette R1 mobile émulateur L1 L2 L5 » |
| Branche | `fix/seance-reportee-partout`, depuis `origin/main` |
| Dossier | `..\travaux-planner\fix-seance-reportee-partout` |
| Taille | S, sans migration : la coordination de Cursor valide le plan court |
| À côté | #701 (`fix/mob-seance-reportee`) fait la même chose sur le téléphone ; en reprendre les mots |

## À faire

1. **Plan court** `docs/conception/planning/seance-reportee-partout.md`, commité seul : la liste complète des textes concernés, avant et après, en français, en anglais et en arabe là où ils existent. L'envoyer à la coordination et attendre le visa.
2. Une **séance de cours** que l'administration retire se dit « Reportée », avec « la nouvelle date vous sera communiquée ». Points de départ, à compléter :
   - `backend/controllers/affectationController.js`, vers la ligne 143 ;
   - `backend/services/planning/imprevus.js`, vers la ligne 185 ;
   - `backend/services/desactivation/desactivation.js`, vers la ligne 35 ;
   - `backend/services/calendrier/envoiEdt.js`, vers la ligne 69, et `ics.js`, vers la ligne 136 ;
   - `backend/demo/edtFichier.js`, les écrans du site et `shared/i18n/`.
3. Sur le site, la carte est grisée et marquée « Reportée », ni barrée ni rouge, comme sur le téléphone.

## Ne pas changer

- Les valeurs en base (`annule`, `reporte`, `a_reprogrammer`), les routes et leurs réponses : seuls les textes et l'aspect changent.
- Dans l'agenda, `STATUS:CANCELLED` reste : il retire l'ancienne date de l'agenda de la personne. Seuls le titre et la description changent.
- Les épreuves d'examen, les réservations de salle, les rendez-vous et les réglages : eux s'annulent vraiment.
- Une séance déplacée à une date connue s'affiche seulement à sa nouvelle date, avec « Reportée » (confirmé par le chef le 26 déc.).
- `mobile/` : c'est #701.

## Règles

- Un test par canal : notification, courriel, agenda, site. Chercher les tests et les parcours existants qui lisent « annulée ».
- Textes passés au skill unslop. Une commande lourde à la fois ; ni Docker ni émulateur sans signal.
- Si le chef répond à la recette R1 dans votre session, la recette passe avant, à mon signal pour le verrou.
- `verifier-neutre` avant de finir ; pas de push ; pas de co-auteur ; `suivi.md` non modifié. À la fin : fiche de session, SHA et chiffres.

## Suivi

- 26 déc., 22 h : plan court `596319230` **visé** par la coordination de Cursor, avec deux corrections : phrase de l’agenda vraie dans tous les cas, « date à venir » gardé pour `a_reprogrammer`. À fusionner après #701.
