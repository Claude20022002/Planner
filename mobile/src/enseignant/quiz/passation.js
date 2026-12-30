// Rôle : règles d'une passation sur le téléphone (MOB-16 lot 6) : quiz prêt ou non et pourquoi, synthèse sans nom.
import { compte } from './compte';

/**
 * Peut-on ouvrir une passation de ce quiz ? `motif` : 'generation' (l'IA écrit encore), 'vide' (aucune question)
 * ou 'relire' (questions de l'IA pas relues, avec leur nombre). Le refus 409 du serveur fait foi.
 */
export const etatOuverture = (quiz) => {
  if (quiz?.generation?.statut === 'en_cours') return { pret: false, motif: 'generation' };
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : null;
  const nombre = questions ? questions.length : Number(quiz?.nb_questions ?? 0);
  if (!nombre) return { pret: false, motif: 'vide' };
  const aRelire = questions ? questions.filter((q) => q.a_relire).length : Number(quiz?.a_relire ?? 0);
  if (aRelire) return { pret: false, motif: 'relire', nombre: aRelire };
  return { pret: true };
};

/** La phrase qui dit pourquoi un quiz ne peut pas être donné, ou '' s'il est prêt. */
export const phraseNonPret = (quiz, t) => {
  const etat = etatOuverture(quiz);
  if (etat.pret) return '';
  return etat.motif === 'relire' ? compte(t, 'app.quizProf.nonPret.relire', etat.nombre) : t(`app.quizProf.nonPret.${etat.motif}`);
};

/** Le refus du serveur pour les questions de l'IA non relues. */
export const estRefusRelecture = (erreur) => erreur?.statut === 409 && erreur?.code === 'QUESTIONS_A_RELIRE';

export const estOuverte = (session) => session?.statut === 'ouverte' && (!session.fermeture || new Date(session.fermeture) > new Date());

/**
 * Synthèse des résultats (avenant, Q3) : nombres, moyenne, réussite et analyse par question.
 * Ni la liste des copies ni les noms et e-mails que la route renvoie ne sortent d'ici.
 */
export const syntheseDe = (resultats) => {
  const s = resultats?.session ?? {};
  const st = resultats?.statistiques ?? {};
  return {
    session: {
      id_session: s.id_session,
      id_questionnaire: s.id_questionnaire,
      titre: s.titre ?? '',
      code: s.code ?? '',
      statut: s.statut,
      direct: s.mode === 'direct',
      ouverture: s.ouverture ?? null,
      fermeture: s.fermeture ?? null,
      rendues: Number(s.copies_rendues ?? 0),
      enCours: Number(s.copies_en_cours ?? 0),
    },
    statistiques: {
      copies: Number(st.copies ?? 0),
      moyenne: st.moyenne ?? null,
      mediane: st.mediane ?? null,
      min: st.min ?? null,
      max: st.max ?? null,
      reussite: st.taux_reussite ?? null,
    },
    questions: (Array.isArray(resultats?.questions) ? resultats.questions : []).map((q, i) => ({
      id_question: q.id_question,
      rang: i + 1,
      enonce: q.enonce ?? '',
      reponses: Number(q.reponses ?? 0),
      facilite: q.facilite ?? null,
      sansReponse: Number(q.sans_reponse ?? 0),
      aCorriger: Number(q.a_corriger ?? 0),
    })),
  };
};

/** Pourcentage lisible : « 72,5 % » en français, « 72.5% » en anglais ; tiret si inconnu. */
export const pourcent = (valeur, langue = 'fr') => {
  if (valeur === null || valeur === undefined || Number.isNaN(Number(valeur))) return '—';
  const nombre = Number(valeur).toLocaleString(langue.startsWith('en') ? 'en' : 'fr', { maximumFractionDigits: 1 });
  return langue.startsWith('en') ? `${nombre}%` : `${nombre} %`;
};
