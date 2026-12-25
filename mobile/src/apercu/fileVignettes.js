// Rôle : une seule vignette se rend à la fois (MOB-21 A4, § 10) ; les suivantes attendent leur tour.

let chaine = Promise.resolve();
let actifs = 0;

/** Enfile un rendu ; le suivant ne part qu'après la fin du précédent, même en cas d'échec. */
export const enfilerRendu = (travail) => {
  const suite = chaine.then(async () => {
    actifs += 1;
    try {
      return await travail();
    } finally {
      actifs -= 1;
    }
  });
  chaine = suite.then(() => {}, () => {});
  return suite;
};

/** Nombre de rendus en cours, pour les tests. */
export const rendusActifs = () => actifs;

/** Remet la file à vide entre deux tests. */
export const reinitialiserFile = () => {
  chaine = Promise.resolve();
  actifs = 0;
};
