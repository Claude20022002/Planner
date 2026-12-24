/**
 * Messages d'« Appliquer » du studio (EDT-09 E3b), purs. Un refus 422 nomme la séance comme sur sa carte
 * (cours, jour, heure) et reprend la solution du serveur. Un 409 liste chaque séance changée et son auteur.
 * `t` lit les clés de `studioPlanification`.
 */
import { formaterDate, nomDuJour } from './formats.js';

/** Heures d'une séance : les siennes, puis celles du jour dans le jeu, puis celles du créneau. Repris par ligneLot.js. */
export const horaireDe = (jeu, seance) => {
  if (seance?.heure_debut && seance?.heure_fin) return seance;
  const duJeu = jeu?.horaires?.[`${seance?.id_creneau}|${seance?.date_seance}`];
  if (duJeu?.heure_debut && duJeu?.heure_fin) return duJeu;
  return jeu?.creneaux?.find((c) => c.id_creneau === seance?.id_creneau) ?? null;
};

/** Cours, jour et heure d'une séance, lus dans le jeu et les libellés. Jamais l'identifiant. */
export const nommerSeance = ({ id, jeu, libelles, langue, t }) => {
  const seance = jeu?.seances?.find((s) => s.id_affectation === id);
  if (!seance) return t('appliquer.seanceSansNom');
  const cours = libelles?.cours?.[seance.id_cours];
  const nomCours = [cours?.code, cours?.nom].filter(Boolean).join(' · ') || t('appliquer.seanceSansNom');
  const jour = `${nomDuJour(seance.date_seance, langue)} ${formaterDate(seance.date_seance, langue, { day: 'numeric', month: 'long' })}`;
  const horaire = horaireDe(jeu, seance);
  const heures = horaire?.heure_debut && horaire?.heure_fin
    ? t('appliquer.heures', { debut: horaire.heure_debut, fin: horaire.heure_fin })
    : '';
  return [nomCours, jour, heures].filter(Boolean).join(', ');
};

/** Cartes dont la séance figure dans le 409 : marque `seance_changee`, déjà lue par le volet Lot. */
export const marquerSeancesChangees = (lot, ids) => {
  const voulus = new Set(ids);
  return {
    ...lot,
    cartes: (lot?.cartes ?? []).map((c) => (voulus.has(c.seance.id) ? { ...c, marque: 'seance_changee' } : c)),
  };
};

const messageDuRefus = (data, contexte) => {
  if (data.code === 'type_pas_encore_pris_en_charge') return contexte.t('appliquer.typePasEncore');
  const seance = nommerSeance({ ...contexte, id: data.seance });
  const solution = data.violations?.[0]?.solution;
  return solution
    ? contexte.t('appliquer.refuse', { seance, solution })
    : contexte.t('appliquer.refuseSansSolution', { seance });
};

const messageDuConflit = (data, contexte) => {
  const lignes = (data.seances ?? []).map((s) => {
    const seance = nommerSeance({ ...contexte, id: s.id });
    return s.modifiee_par
      ? contexte.t('appliquer.seancePar', { seance, nom: s.modifiee_par })
      : contexte.t('appliquer.seanceAutre', { seance });
  });
  return [contexte.t('appliquer.conflit'), ...lignes, contexte.t('appliquer.recharger')].filter(Boolean).join(' ');
};

/**
 * Message d'un échec d'`Appliquer`, et les séances à marquer si c'est un 409.
 * @returns {{ message: string, idsAMarquer: number[] }}
 */
export const issueDAppliquer = (erreur, contexte) => {
  const data = erreur?.response?.data ?? {};
  const status = erreur?.status;
  if (status === 413 || data.code === 'lot_trop_grand') return { message: contexte.t('appliquer.tropGrand'), idsAMarquer: [] };
  if (status === 403 || data.code === 'DROIT_REQUIS') return { message: contexte.t('appliquer.droit'), idsAMarquer: [] };
  if (status === 404 || data.code === 'hors_portee') return { message: contexte.t('appliquer.horsPortee'), idsAMarquer: [] };
  if (status === 409) {
    return {
      message: messageDuConflit(data, contexte),
      idsAMarquer: (data.seances ?? []).map((s) => s.id).filter((id) => id != null),
    };
  }
  if (status === 422) return { message: messageDuRefus(data, contexte), idsAMarquer: [] };
  return { message: contexte.t('appliquer.echec'), idsAMarquer: [] };
};
