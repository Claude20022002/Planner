// Rôle : relie une offre de stage aux retours d'expérience de la même entreprise (démo du 9 déc.) ; sans écran, donc testé seul.

// Formes juridiques retirées avant de comparer : « Acme SARL » et « ACME » sont la même entreprise
const FORMES = /\b(s\.?a\.?r\.?l\.?|s\.?a\.?s\.?|s\.?a\.?|sarl au|ltd|inc|gmbh|group|groupe)\b/g;

/** Nom d'entreprise comparable : minuscules, sans accents, sans forme juridique, ni ponctuation, ni espaces en trop */
export const normaliserEntreprise = (nom) =>
  String(nom ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(FORMES, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * Les avis publiés qui parlent de l'entreprise de l'offre, les mieux notés d'abord puis les plus
 * récents. Un avis n'est lié que par le nom : sans nom d'entreprise lisible, aucun avis.
 */
export const avisDeLEntreprise = (avis, entreprise) => {
  const cle = normaliserEntreprise(entreprise);
  if (!cle) return [];
  return (Array.isArray(avis) ? avis : [])
    .filter((a) => normaliserEntreprise(a?.company) === cle)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || String(b.published_at ?? '').localeCompare(String(a.published_at ?? '')));
};
