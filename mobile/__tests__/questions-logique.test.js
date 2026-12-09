/**
 * Questions de classe : bornes du serveur, validation du brouillon, libellés, erreurs, fusion des pages.
 */
import {
  cleErreur,
  cleCacheFils,
  filtreServeur,
  fusionnerFils,
  idValide,
  libelleAuteur,
  libelleEtat,
  lireClasse,
  longueur,
  parametre,
  peutRetirer,
  peutSignaler,
  relirePremierePage,
  referenceValide,
  remplir,
  reseauCoupe,
  valideBrouillon,
  LIMITE_TEXTE,
  LIMITE_TITRE,
} from '../src/questions/logique';
import { en, fr, textesQuestions } from '../src/questions/textes';

const tx = fr.questions;

describe('lireClasse', () => {
  it('lit « idCours-idGroupe »', () => {
    expect(lireClasse('12-34')).toEqual({ idCours: '12', idGroupe: '34' });
  });
  it('refuse une forme inconnue', () => {
    expect(lireClasse('12')).toBeNull();
    expect(lireClasse('12-34-56')).toBeNull();
    expect(lireClasse('a-b')).toBeNull();
    expect(lireClasse(undefined)).toBeNull();
    expect(lireClasse(['12-34'])).toBeNull();
  });
  it('idValide : entier de 1 à 10 chiffres', () => {
    expect(idValide('42')).toBe(true);
    expect(idValide('4x')).toBe(false);
    expect(idValide('12345678901')).toBe(false);
  });
});

describe('filtreServeur', () => {
  it('« Toutes » n’envoie rien ; les deux autres passent telles quelles', () => {
    expect(filtreServeur('toutes')).toBeUndefined();
    expect(filtreServeur('sans_reponse')).toBe('sans_reponse');
    expect(filtreServeur('avec_reponse')).toBe('avec_reponse');
    expect(filtreServeur('autre')).toBeUndefined();
  });
});

describe('valideBrouillon : bornes du serveur', () => {
  it('accepte un titre et un texte dans les bornes', () => {
    expect(valideBrouillon({ titre: 'Sujet', texte: 'Ma question' })).toEqual({ ok: true, erreurs: {} });
  });
  it('refuse un champ vide ou ne contenant que des espaces', () => {
    const r = valideBrouillon({ titre: '   ', texte: '' });
    expect(r.ok).toBe(false);
    expect(r.erreurs).toEqual({ titre: 'vide', texte: 'vide' });
  });
  it('compte les caractères (points de code), pas les unités de code', () => {
    const titreLimite = 'é'.repeat(LIMITE_TITRE);
    expect(valideBrouillon({ titre: titreLimite, texte: 'x' }).ok).toBe(true);
    expect(valideBrouillon({ titre: titreLimite + 'é', texte: 'x' }).erreurs).toEqual({ titre: 'trop_long' });
    expect(longueur('😀😀')).toBe(2);
  });
  it('texte : 2 000 caractères au plus', () => {
    expect(valideBrouillon({ titre: 'a', texte: 'b'.repeat(LIMITE_TEXTE) }).ok).toBe(true);
    expect(valideBrouillon({ titre: 'a', texte: 'b'.repeat(LIMITE_TEXTE + 1) }).erreurs).toEqual({ texte: 'trop_long' });
  });
  it('refuse les caractères de contrôle, mais garde tabulation et retour à la ligne', () => {
    expect(valideBrouillon({ titre: 'a\u0007b', texte: 'x' }).erreurs).toEqual({ titre: 'controle' });
    expect(valideBrouillon({ titre: 'a', texte: 'ligne 1\n\tligne 2\r\n' }).ok).toBe(true);
  });
});

describe('libellés', () => {
  it('libelleEtat suit les cinq états du serveur ; un état inconnu se lit « Sans réponse »', () => {
    expect(libelleEtat('a_repondre', tx)).toBe('À répondre');
    expect(libelleEtat('votre_question_a_recu_une_reponse', tx)).toBe('Réponse reçue');
    expect(libelleEtat('avec_reponse', tx)).toBe('Avec réponse');
    expect(libelleEtat('inconnu', tx)).toBe('Sans réponse');
  });

  it('auteur : « Vous » pour soi ; le nom seulement pour un enseignant ; un étudiant n’est jamais nommé', () => {
    expect(libelleAuteur({ role: 'etudiant', est_moi: true, nom: null }, tx)).toBe('Vous');
    expect(libelleAuteur({ role: 'etudiant', est_moi: false, nom: null }, tx)).toBe('Un étudiant');
    expect(libelleAuteur({ role: 'enseignant', est_moi: false, nom: 'Claire Martin' }, tx)).toBe('Claire Martin');
    expect(libelleAuteur({ role: 'enseignant', est_moi: false, nom: null }, tx)).toBe('Enseignant');
    expect(libelleAuteur(null, tx)).toBe('');
  });

  it('retrait proposé seulement pour sa propre question', () => {
    expect(peutRetirer({ auteur: { est_moi: true } })).toBe(true);
    expect(peutRetirer({ auteur: { est_moi: false } })).toBe(false);
    expect(peutRetirer({})).toBe(false);
  });

  it('signalement refusé sur son propre message', () => {
    const mien = { auteur: { est_moi: true }, reponse: { auteur: { est_moi: true } } };
    const autre = { auteur: { est_moi: false }, reponse: { auteur: { est_moi: false } } };
    expect(peutSignaler(mien, 'question')).toBe(false);
    expect(peutSignaler(autre, 'question')).toBe(true);
    expect(peutSignaler(mien, 'reponse')).toBe(false);
    expect(peutSignaler(autre, 'reponse')).toBe(true);
    expect(peutSignaler({ auteur: { est_moi: false } }, 'reponse')).toBe(false);
    expect(peutSignaler(autre, 'autre')).toBe(false);
  });

  it('remplir remplace les {{variables}}', () => {
    expect(remplir('Dernière mise à jour : {{heure}}.', { heure: '09:30' })).toBe('Dernière mise à jour : 09:30.');
    expect(remplir('{{n}} / {{max}}', { n: 3 })).toBe('3 / ');
  });
});

describe('cleErreur', () => {
  it('réseau → hors ligne ; 429 ou PLAFOND_QUESTIONS → plafond', () => {
    expect(cleErreur({ code: 'RESEAU' })).toBe('hors_ligne');
    expect(cleErreur({ statut: 429 })).toBe('plafond');
    expect(cleErreur({ code: 'PLAFOND_QUESTIONS', statut: 429 })).toBe('plafond');
  });
  it('404 → indisponible ; 400 → invalide ; le reste → erreur', () => {
    expect(cleErreur({ statut: 404 })).toBe('indisponible');
    expect(cleErreur({ statut: 400 })).toBe('invalide');
    expect(cleErreur({ statut: 403 })).toBe('indisponible');
    expect(cleErreur({ statut: 0, code: 'RESEAU' })).toBe('hors_ligne');
    expect(cleErreur({ statut: 500 })).toBe('erreur');
    expect(cleErreur(undefined)).toBe('erreur');
  });
});

describe('réseau et paramètres de route', () => {
  it('une coupure est un refus d’envoi ; un état inconnu laisse l’appel partir', () => {
    expect(reseauCoupe({ isConnected: false })).toBe(true);
    expect(reseauCoupe({ isConnected: true, isInternetReachable: false })).toBe(true);
    expect(reseauCoupe({ isConnected: true, isInternetReachable: null })).toBe(false);
    expect(reseauCoupe(null)).toBe(false);
  });
  it('parametre prend la première chaîne', () => {
    expect(parametre(['12-34', 'autre'])).toBe('12-34');
    expect(parametre(undefined)).toBe('');
  });
});

describe('relirePremierePage : la première page se remplace, la suite reste', () => {
  it('retire l’ancienne première page et garde les pages suivantes, sans doublon', () => {
    const deja = [{ id_question: 1 }, { id_question: 2 }, { id_question: 3 }];
    const page = [{ id_question: 4 }, { id_question: 2 }];
    expect(relirePremierePage(deja, [1, 2], page).map((f) => f.id_question)).toEqual([4, 2, 3]);
  });
});

describe('fusionnerFils : pas de doublon entre deux pages', () => {
  it('ajoute la page suivante sans répéter une question déjà affichée', () => {
    const deja = [{ id_question: 1 }, { id_question: 2 }];
    const suite = [{ id_question: 2 }, { id_question: 3 }];
    expect(fusionnerFils(deja, suite).map((f) => f.id_question)).toEqual([1, 2, 3]);
  });
  it('accepte une liste vide ou absente', () => {
    expect(fusionnerFils(undefined, [{ id_question: 9 }])).toEqual([{ id_question: 9 }]);
    expect(fusionnerFils([{ id_question: 1 }])).toEqual([{ id_question: 1 }]);
  });
});

describe('divers', () => {
  it('clé de cache par cours, groupe et filtre', () => {
    expect(cleCacheFils('12', '34', 'toutes')).toBe('questions.12.34.toutes');
  });
  it('référence d’envoi : UUID', () => {
    expect(referenceValide('3f2504e0-4f89-41d3-9a0c-0305e82c3301')).toBe(true);
    expect(referenceValide('pas-un-uuid')).toBe(false);
  });
});

describe('textes FR et EN : même structure de clés', () => {
  const cles = (objet, prefixe = '') =>
    Object.entries(objet).flatMap(([k, v]) => (v && typeof v === 'object' ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`]));

  it('chaque clé française existe en anglais, et inversement', () => {
    expect(cles(en.questions).sort()).toEqual(cles(fr.questions).sort());
  });

  it('la langue choisit le paquet ; le français est le repli', () => {
    expect(textesQuestions('en-GB')).toBe(en);
    expect(textesQuestions('fr')).toBe(fr);
    expect(textesQuestions(undefined)).toBe(fr);
  });

  it('la confidentialité suit le serveur : l’étudiant n’est pas nommé, le signalement va aux responsables', () => {
    expect(fr.questions.auteurs.etudiant).toBe('Un étudiant');
    expect(fr.questions.fil.signalement.aide).toContain('responsables de filière');
    expect(fr.questions.fil.signalement.envoye).toBe('Signalement transmis.');
    const interdit = /anonyme|anonymous|modéré|modere|moderated/i;
    expect(fr.questions.confidentialite).not.toMatch(interdit);
    expect(en.questions.confidentialite).not.toMatch(interdit);
    expect(fr.questions.confidentialite).toContain('n’est pas affiché');
    expect(fr.questions.confidentialite).toContain('responsable de filière');
  });
});
