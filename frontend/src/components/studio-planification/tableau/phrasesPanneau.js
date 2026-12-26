/**
 * Phrases du panneau après dépose (EDT-09 P1, pas 6 ; plan § 4.6), pures : titre (« TD Réseaux déplacé en B14 »),
 * ligne (« Bo Diallo · mardi 10 h 30 »), phrase (aucun conflit, séances réajustées à vérifier, ou séances sans place),
 * la liste « Ce que ce déplacement touche » et l'annonce entière pour le `role="status"`. Séparées de
 * `phrasesTableau.js` pour la taille.
 */
import { formaterDate } from '../formats.js';
import { heureCourte, nomPersonne, texteDeLaCarte } from './phrasesTableau.js';

/** « mardi 10 h 30 » : le jour et l'heure de début de la pose, avec l'horaire du jour s'il diffère (Ramadan). */
export const quandDeLaPose = (jeu, pose, langue) => {
  if (!pose?.date_seance) return null;
  const creneau = (jeu?.creneaux ?? []).find((c) => c.id_creneau === pose.id_creneau);
  const horaire = jeu?.horaires?.[`${pose.id_creneau}|${pose.date_seance}`] ?? creneau;
  const jour = formaterDate(pose.date_seance, langue, { weekday: 'long' });
  return horaire?.heure_debut ? `${jour} ${heureCourte(horaire.heure_debut, langue)}` : jour;
};

const enListe = (noms, langue) => {
  try {
    return new Intl.ListFormat(langue, { type: 'conjunction' }).format(noms);
  } catch {
    return noms.join(', ');
  }
};

/**
 * @param {object} depot `dernierDepot` de la piste S : { seance, avant, apres, verdict, touchees[], sansPlace[] }
 * @param {object} options jeu, contexte (celui du modèle), t, langue
 * @returns {{ titre: string, sousTitre: string|null, phrase: string, touchees: string[], annonce: string }}
 */
export const phrasesDuPanneau = (depot, { jeu, contexte, t, langue }) => {
  const options = { contexte, regroupement: 'salles', t };
  const moduleDe = (s) => texteDeLaCarte(s, options).module;
  const apres = depot.apres ?? {};
  const idSalle = apres.id_salle !== undefined ? apres.id_salle : depot.seance.id_salle;
  const salle = idSalle == null ? null : contexte.libelles.salles?.[idSalle]?.nom ?? null;
  const module = moduleDe(depot.seance);
  const titre = salle ? t('panneau.titre', { module, salle }) : t('panneau.titreSansSalle', { module });
  const enseignant = nomPersonne(contexte.libelles.enseignants?.[depot.seance.id_user_enseignant]);
  const quand = quandDeLaPose(jeu, { ...depot.seance, ...apres }, langue);
  const sousTitre = enseignant && quand ? t('panneau.sousTitre', { enseignant, quand }) : enseignant || quand || null;

  const sansPlace = depot.sansPlace ?? [];
  const touchees = (depot.touchees ?? []).map((x) => {
    const s = x.seance ?? x;
    const ou = quandDeLaPose(jeu, { ...s, ...(x.apres ?? {}) }, langue);
    return [moduleDe(s), ou].filter(Boolean).join(' · ');
  });
  let phrase;
  if (sansPlace.length) {
    phrase = t('panneau.sansPlace', { count: sansPlace.length, liste: enListe(sansPlace.map((x) => moduleDe(x.seance ?? x)), langue) });
  } else if (touchees.length) {
    phrase = t('panneau.reajustees', { count: touchees.length });
  } else {
    phrase = `${t(depot.verdict === 'possible' ? 'panneau.aucunConflit' : 'panneau.reserve')} ${t('panneau.aucunePerte')}`;
  }
  return { titre, sousTitre, phrase, touchees, annonce: [titre, sousTitre, phrase].filter(Boolean).join('. ') };
};
