/**
 * Lieu d'une salle à partir de la séance (salle jointe dans monEmploiDuTemps) :
 * nom, bâtiment (virtual = nom du campus), étage. Rien si l'information manque.
 */
import { buildingOf } from '../../../shared/session.js';

/**
 * Extrait les infos de lieu depuis une séance normalisée (toBoardSession) ou brute.
 * @returns {{ nom, batiment, etage, campus } | null}
 */
export const infoSalle = (seance) => {
  if (!seance) return null;
  const brute = seance.raw?.salle || seance.salle || null;
  const nom = seance.room || brute?.nom_salle || '';
  const batiment = seance.building || buildingOf(brute) || brute?.batiment || '';
  const etage = seance.floor ?? brute?.etage ?? null;
  const campus = brute?.campus?.nom || (batiment || '');
  if (!nom && !batiment && etage == null) return null;
  return {
    nom: nom || '',
    batiment: batiment || '',
    etage: etage == null || etage === '' ? null : Number(etage),
    campus: campus || '',
  };
};

/**
 * Libellé lisible. `textes` optionnel : { batiment, etage, etageN } (fr/en via textes.js).
 * Sans bâtiment ni étage : le nom seul, ou null si tout manque.
 */
export const libelleSalle = (seanceOuInfo, textes = {}) => {
  const dejaInfo = Boolean(
    seanceOuInfo
      && typeof seanceOuInfo === 'object'
      && 'nom' in seanceOuInfo
      && 'batiment' in seanceOuInfo
      && 'etage' in seanceOuInfo
      && !('room' in seanceOuInfo)
      && !('raw' in seanceOuInfo)
  );
  const info = dejaInfo ? seanceOuInfo : infoSalle(seanceOuInfo);
  if (!info) return null;

  const parties = [];
  if (info.nom) parties.push(info.nom);
  if (info.batiment) {
    const prefixe = textes.batiment || '';
    parties.push(prefixe ? prefixe + ' ' + info.batiment : info.batiment);
  }
  if (info.etage != null && !Number.isNaN(info.etage)) {
    if (textes.etageN) parties.push(textes.etageN.replace('{{n}}', String(info.etage)));
    else if (textes.etage) parties.push(textes.etage + ' ' + info.etage);
    else parties.push(String(info.etage));
  }
  return parties.length ? parties.join(' · ') : null;
};
