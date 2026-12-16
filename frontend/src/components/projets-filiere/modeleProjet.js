// Forme locale du brouillon, validation et sérialisation du contrat d'écriture.
import { localeEcran } from '../../utils/dates.js';

export const dateCivile = (date, langue) => new Intl.DateTimeFormat(
  langue === 'ar' ? 'ar-MA' : localeEcran(langue), { dateStyle: 'long', timeZone: 'UTC' },
).format(new Date(`${date}T00:00:00Z`));

export const purgePrevue = (garder, jalons) => {
  const dernier = jalons.map(({ date_jalon }) => date_jalon).sort().at(-1);
  if (garder || !dernier) return null;
  const fin = new Date(`${dernier}T00:00:00Z`);
  fin.setUTCDate(fin.getUTCDate() + 90);
  return fin.toISOString().slice(0, 10);
};

export const nomEncadrant = (personne) => [personne?.prenom, personne?.nom].filter(Boolean).join(' ');

export const champsProjet = (projet) => ({
  id_filiere: projet?.gestion.id_filiere,
  id_annee: projet?.gestion.id_annee,
  titre: projet?.titre ?? '',
  description: projet?.description ?? '',
  type: projet?.rattachement.id_cours ? 'cours' : 'annuel',
  id_cours: projet?.rattachement.id_cours ?? '',
  nom_projet_annuel: projet?.rattachement.nom_projet_annuel ?? '',
  id_encadrant_principal: projet?.gestion.id_encadrant_principal ?? '',
  groupes: projet?.gestion.groupes ?? [],
  jalons: projet?.jalons.map((jalon) => ({ ...jalon, cle: jalon.id_jalon })) ?? [],
  jalonsStables: Boolean(projet?.livrables?.mode_livrable),
  garder: projet?.gestion.garder ?? false,
});

export const corpsProjet = (champs, creation, encadrantModifiable) => ({
  ...(creation && { id_filiere: champs.id_filiere, id_annee: champs.id_annee }),
  titre: champs.titre,
  description: champs.description,
  id_cours: champs.type === 'cours' ? champs.id_cours : null,
  nom_projet_annuel: champs.type === 'annuel' ? champs.nom_projet_annuel : null,
  ...(encadrantModifiable && { id_encadrant_principal: champs.id_encadrant_principal || null }),
  groupes: champs.groupes,
  jalons: champs.jalons.map(({ id_jalon, titre, description, date_jalon }) => ({
    ...(!creation && champs.jalonsStables && id_jalon != null && { id_jalon }), titre, description, date_jalon,
  })),
  garder: champs.garder,
});

export const chargerEncadrants = async (lister) => {
  try {
    const enseignants = await lister();
    return { modifiable: true, enseignants: enseignants.filter(({ user }) => user?.actif && !user.anonymise_le) };
  } catch (erreur) {
    if (erreur.status !== 403) throw erreur;
    return { modifiable: false, enseignants: [] };
  }
};

export const validerProjet = (champs, annee, publie) => {
  const champsInvalides = {};
  if (!champs.titre.trim()) champsInvalides.titre = 'titreRequis';
  if (!champs.id_filiere) champsInvalides.id_filiere = 'filiereRequise';
  if (!annee) champsInvalides.id_annee = 'anneeRequise';
  if (champs.type === 'annuel' && !champs.nom_projet_annuel.trim()) champsInvalides.nom_projet_annuel = 'nomAnnuelRequis';
  if (champs.type === 'cours' && !champs.id_cours) champsInvalides.id_cours = 'coursRequis';
  if (publie && !champs.groupes.length) champsInvalides.groupes = 'groupesRequis';
  if (publie && !champs.jalons.length) champsInvalides.jalons = 'jalonsRequis';
  const jalonsInvalides = {};
  for (const jalon of champs.jalons) {
    const erreurs = {};
    if (!jalon.titre.trim()) erreurs.titre = 'titreJalonRequis';
    if (!jalon.date_jalon) erreurs.date_jalon = 'dateRequise';
    else if (annee && (jalon.date_jalon < annee.date_debut || jalon.date_jalon > annee.date_fin)) erreurs.date_jalon = 'dateHorsAnnee';
    if (Object.keys(erreurs).length) jalonsInvalides[jalon.cle] = erreurs;
  }
  return { champsInvalides, jalonsInvalides, valide: !Object.keys(champsInvalides).length && !Object.keys(jalonsInvalides).length };
};

export const erreurDuProjet = (erreur, operation = 'lecture') => {
  const interdit = { creation: 'creationInterdite', modification: 'gestionInterdite', fichier: 'fichierInterdit' };
  const erreurs = {
    400: operation === 'fichier' ? 'formatFichier' : 'verifierSaisie',
    403: interdit[operation] ?? 'projetAbsent',
    404: operation === 'fichier' ? 'pieceAbsente' : 'projetAbsent',
    409: 'jalonsProteges',
    413: operation === 'fichier' ? 'tailleFichier' : 'texteTropLong',
  };
  return erreurs[erreur.status] ?? 'reessayerErreur';
};
