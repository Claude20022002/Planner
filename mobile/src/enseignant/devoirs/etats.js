// Rôle : règles des copies d'un devoir (MOB-16, lot 5b) : état d'une copie (rendu, en retard, rendu papier, non rendu), saisie de la note sur 20 (virgule ou point, deux décimales), commentaire de 2 000 caractères ; une copie en une phrase.
import { direRendu, ecartRetard } from '../../devoir/remise';
import { jourEtHeure } from '../../quand';

export const COMMENTAIRE_MAX = 2000;

/**
 * 'papier' : noté sans fichier ; 'retard' : fichier remis après la date limite ; 'rendu' : fichier remis ;
 * 'nonRendu' : rien. Une copie notée garde son état de remise.
 */
export const etatCopie = (copie) => {
  const rendu = copie?.rendu;
  if (rendu?.mode_rendu === 'papier') return 'papier';
  if (!copie?.fichier && !rendu) return 'nonRendu';
  if (rendu?.en_retard) return 'retard';
  return copie?.fichier ? 'rendu' : 'nonRendu';
};

/** Les copies déposées, pour savoir si le devoir en a reçu au moins une. */
export const copiesRecues = (copies) => (copies ?? []).filter((c) => etatCopie(c) !== 'nonRendu').length;

/** Combien d'étudiants ont rendu, sur combien, et combien en retard. */
export const bilanCopies = (copies) => ({
  rendus: copiesRecues(copies),
  attendus: (copies ?? []).length,
  retards: (copies ?? []).filter((c) => etatCopie(c) === 'retard').length,
});

/** « 3 copies rendues sur 22, dont 1 en retard » ; sans effectif connu, seulement les copies. */
export const direBilan = ({ rendus, attendus, retards }, t) => [
  t(attendus ? 'app.devoirsEnseignant.rendusSur' : 'app.devoirsEnseignant.rendus', { count: rendus, total: attendus }),
  retards ? t('app.devoirsEnseignant.dontRetard', { count: retards }) : null,
].filter(Boolean).join(', ');

/** Notée, ou validée sans note (COU-18). Un serveur plus ancien n'envoie pas `traite` : la note suffit. */
export const estTraitee = (copie) => copie.rendu?.traite === true || copie.rendu?.note != null;

/** Reçue en fichier, ni notée ni validée. */
export const aTraiter = (copie) => Boolean(copie.fichier) && !estTraitee(copie);

/** Un délai sert à qui n'a rien rendu, ou rendu en retard ; jamais une fois la copie traitée. */
export const delaiUtile = (copie) => !estTraitee(copie) && ['nonRendu', 'retard'].includes(etatCopie(copie));

export const nomDe = (copie) => [copie.prenom, copie.nom].filter(Boolean).join(' ');

/** Ordre de la liste : à traiter d'abord, puis le reste, par nom. */
export const trierCopies = (copies) => [...(copies ?? [])].sort((a, b) => {
  const rang = (c) => (aTraiter(c) ? 0 : 1);
  return rang(a) - rang(b) || `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`, 'fr');
});

/** « 12,5 » ou « 12.5 » → `{ note: 12.5 }` ; sinon `{ erreur: 'noteBornes' }` (vide, illisible, hors de 0 à 20, plus de deux décimales). */
export const lireNote = (saisie) => {
  const propre = String(saisie ?? '').trim().replace(',', '.');
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(propre)) return { erreur: 'noteBornes' };
  const note = Number(propre);
  return note >= 0 && note <= 20 ? { note } : { erreur: 'noteBornes' };
};

/** Note écrite à la française pour la saisie et la liste : 12,5. */
export const noteEcrite = (note, langue = 'fr') => (note == null ? '' : String(note).replace('.', String(langue).startsWith('en') ? '.' : ','));

const direNote = (copie, t, langue) => {
  if (copie.rendu?.note != null) return t('app.devoirsEnseignant.noteSur20', { note: noteEcrite(copie.rendu.note, langue) });
  return estTraitee(copie) ? t('app.devoirsEnseignant.sansNote') : null;
};

/** À côté de la pastille, qui dit déjà l'état : « 16 janv., 11 h, 12 heures de retard, 15,5 / 20 » ; vide pour « Non rendu ». */
export const detailCopie = (copie, limite, t, langue) => {
  const { rendu } = copie;
  const etat = etatCopie(copie);
  const fichier = etat === 'rendu' || etat === 'retard';
  const ecart = etat === 'retard' ? ecartRetard(limite, rendu.rendu_le) : null;
  return [
    fichier && rendu?.rendu_le ? jourEtHeure(rendu.rendu_le, langue) : null,
    ecart ? t('app.devoirsEnseignant.deRetard', { duree: t(`app.remise.${ecart.cle}`, { count: ecart.count }) }) : null,
    direNote(copie, t, langue),
  ].filter(Boolean).join(', ');
};

/** « Rendu le 10 janv., 9 h, à temps, 15,5 / 20 » ; « Non rendu, Aucun fichier ». `limite` : celle de cet étudiant. */
export const direCopie = (copie, limite, t, langue) => {
  const etat = etatCopie(copie);
  return [
    copie.rendu?.rendu_le && etat !== 'nonRendu' ? direRendu(copie.rendu, limite, t, langue) : t(`app.devoirsEnseignant.etats.${etat}`),
    copie.fichier ? null : t('app.devoirsEnseignant.sansFichier'),
    direNote(copie, t, langue),
  ].filter(Boolean).join(', ');
};
