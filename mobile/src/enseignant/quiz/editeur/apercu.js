// Rôle : les réponses d'une question, en quelques lignes, sur sa carte fermée (MOB-25, lot B).
import { SAISIES, apercuTrous } from './saisies';

const nombreEcrit = (n) => String(n).replace('.', ',');

/** `[{ id, texte, bonne }]` ; une réponse rédigée sans réponse type ne montre rien, une zone sur une image non plus. */
export const reponsesDe = (q, t) => {
  const d = q.donnees ?? {};
  switch (q.type) {
    case 'vrai_faux':
      return [true, false].map((v) => ({ id: String(v), texte: t(v ? 'app.quizProf.vrai' : 'app.quizProf.faux'), bonne: (d.reponse !== false) === v }));
    case 'choix_unique':
    case 'choix_multiple': {
      const bonnes = q.type === 'choix_multiple' ? d.bonnes ?? [] : [d.bonne];
      return (d.options ?? []).map((o) => ({ id: o.id, texte: o.texte, bonne: bonnes.includes(o.id) }));
    }
    case 'reponse_courte':
      return (d.acceptees ?? []).map((texte, i) => ({ id: String(i), texte, bonne: true }));
    case 'numerique':
      return [{ id: 'n', texte: [nombreEcrit(d.valeur), d.unite].filter(Boolean).join(' '), bonne: true }];
    case 'ordre':
      return (d.elements ?? []).map((e, i) => ({ id: e.id, texte: `${i + 1}. ${e.texte}`, bonne: false }));
    case 'association':
      return (d.paires ?? []).map((p) => ({ id: p.id, texte: t('app.quizProf.paireLue', { gauche: p.gauche, droite: p.droite }), bonne: false }));
    case 'texte_trous': {
      const mots = (d.trous ?? []).map((x) => x.acceptees[0]).join(', ');
      return [{ id: 'texte', texte: apercuTrous(SAISIES.texte_trous.lire(d).texte), bonne: false }, { id: 'mots', texte: mots, bonne: true }];
    }
    default:
      return d.corrige ? [{ id: 'corrige', texte: d.corrige, bonne: true }] : [];
  }
};
