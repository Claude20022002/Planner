// Rôle : ranger les supports d'une classe par jour de dépôt, au jour de l'école, le plus récent en haut (COU-21, avenant 1).
import { aujourdhui, dansJours } from '../../../../shared/dates.js';
import { jour } from '../../quand';

/** [{ jour: 'AAAA-MM-JJ' | null, supports }] ; chaque support porte sa `section`. Une date absente passe en dernier. */
export const rangerParDate = (espace) => {
  const tous = (espace?.sections ?? []).flatMap((s) => (s.supports ?? []).map((x) => ({ ...x, section: s.titre })));
  const instant = (x) => Date.parse(x.createdAt) || 0;
  tous.sort((a, b) => instant(b) - instant(a) || b.id_support - a.id_support);
  const jours = new Map();
  for (const support of tous) {
    const cle = instant(support) ? aujourdhui(new Date(instant(support))) : null;
    if (!jours.has(cle)) jours.set(cle, []);
    jours.get(cle).push(support);
  }
  return [...jours].map(([cle, supports]) => ({ jour: cle, supports }));
};

/** « Aujourd’hui », « Hier », « Vendredi 18 décembre », avec l'année si ce n'est pas celle en cours. */
export const titreDuJour = (date, { t, langue }) => {
  if (!date) return t('app.classes.sansDate');
  if (date === aujourdhui()) return t('app.classes.aujourdhui');
  if (date === dansJours(-1)) return t('app.classes.hier');
  const annee = date.slice(0, 4) === aujourdhui().slice(0, 4) ? {} : { year: 'numeric' };
  const texte = jour(date, langue, { weekday: 'long', day: 'numeric', month: 'long', ...annee });
  return texte.charAt(0).toUpperCase() + texte.slice(1);
};
