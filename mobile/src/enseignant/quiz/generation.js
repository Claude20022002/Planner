// Rôle : brouillon de quiz écrit par l'IA du serveur (MOB-23 lot 5) : disponibilité, lancement sur un sujet, attente de la fin.
import { ErreurApi, planner } from '../../api/client';
import { lireQuiz } from './api';

export const DIFFICULTES = ['decouverte', 'application', 'approfondissement'];
export const NOMBRE_DEFAUT = 10;
export const SUJET = { min: 3, max: 300 };

/** L'IA écrit-elle des quiz sur ce serveur, et reste-t-il un appel aujourd'hui ? `raison` : 'configuration' ou 'quota'. */
export const disponibilite = (ia) => {
  if (!ia?.texte) return { possible: false, raison: 'configuration' };
  if (Number(ia.restantes?.quiz ?? 0) <= 0) return { possible: false, raison: 'quota' };
  return { possible: true, restantes: Number(ia.restantes.quiz), nombreMax: Number(ia.nombre_max ?? NOMBRE_DEFAUT) };
};

/** Langue de l'application, si l'IA la connaît ; le français sinon. */
export const langueIa = (langue) => (String(langue ?? '').startsWith('en') ? 'en' : 'fr');

const parametres = ({ titre, sujet, nombre, difficulte, langue }) => {
  const p = new URLSearchParams();
  if (titre) p.set('titre', titre);
  if (sujet) p.set('sujet', sujet);
  p.set('nombre', String(nombre ?? NOMBRE_DEFAUT));
  if (difficulte) p.set('difficulte', difficulte);
  p.set('langue', langueIa(langue));
  return p.toString();
};

/**
 * Lance la génération sur un sujet écrit. Le serveur répond tout de suite (202) avec le quiz créé ;
 * l'écriture continue en tâche. Le téléphone n'appelle aucun service tiers (EP-13).
 */
export const lancerSurSujet = ({ sujet, nombre = NOMBRE_DEFAUT, difficulte = 'application', langue = 'fr' }) => {
  const texte = String(sujet ?? '').trim();
  if (texte.length < SUJET.min || texte.length > SUJET.max) return Promise.reject(new ErreurApi(400, 'Sujet', 'SUJET_INVALIDE'));
  return planner(`/studio-quiz/ia/generations?${parametres({ sujet: texte, nombre, difficulte, langue })}`, { method: 'POST' });
};

const pause = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms));

/** Fin de l'attente : l'écran a été quitté (`abandon`) ou les 3 minutes sont passées (`delai`). */
export class AttenteArretee extends Error {
  constructor(raison) {
    super(raison);
    this.raison = raison;
  }
}

/**
 * Relit le quiz toutes les 3 s tant que l'IA écrit, 3 minutes au plus. Rend le quiz fini ;
 * lève une ErreurApi 502 avec la phrase du serveur si la génération a échoué.
 */
export const attendreGeneration = async (idQuiz, { signal, intervalle = 3000, max = 180_000, lire = lireQuiz, attendre = pause } = {}) => {
  const fin = Date.now() + max;
  for (;;) {
    if (signal?.aborted) throw new AttenteArretee('abandon');
    const quiz = await lire(idQuiz);
    const statut = quiz?.generation?.statut ?? null;
    if (statut === 'erreur') throw new ErreurApi(502, quiz.generation.erreur || 'Génération interrompue', 'GENERATION_ECHEC');
    if (statut !== 'en_cours') return quiz;
    if (Date.now() + intervalle > fin) throw new AttenteArretee('delai');
    await attendre(intervalle);
  }
};
