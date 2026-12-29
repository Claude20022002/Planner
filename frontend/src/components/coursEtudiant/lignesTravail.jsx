/** Les lignes d'un devoir et d'un support, les mêmes dans le Flux, dans « Travaux et devoirs » et dans « À faire » (COU-16). */
import { useTranslation } from 'react-i18next';
import { AssignmentOutlined } from '@mui/icons-material';
import { poidsLisible } from '../devoirsFichier/phrases';
import { domaineDe, familleDuSupport } from '../espaceCours/iconeSupport';
import { adresseDevoir } from './donneesCours';
import LigneCours, { Rond } from './LigneCours';
import { direDevoir } from './phrases';

/** `tete` : la pastille du cours dans « À faire » ; `details` : le nom du cours ; `nouveau` : le mot à écrire, dans le Flux */
export function LigneDevoir({ devoir, tete = <Rond Icone={AssignmentOutlined} fort />, details, nouveau, etatADroite }) {
  const { t, i18n } = useTranslation();
  return <LigneCours tete={tete} titre={devoir.titre} details={details} etat={direDevoir(devoir, t, i18n.language)} etatADroite={etatADroite} nouveau={nouveau} vers={adresseDevoir(devoir)} />;
}

/** « PDF, 420 Ko » : le poids reste écrit avant tout téléchargement (N3, R10) ; pour un lien, son site */
export function LigneSupport({ support, date, nouveau, onOuvrir }) {
  const { t } = useTranslation();
  const { Icone, libelle } = familleDuSupport(support);
  const lien = support.type === 'lien';
  const poids = !lien && support.taille ? poidsLisible(support.taille, { ko: t('coursEtudiant.unites.ko'), mo: t('coursEtudiant.unites.mo') }) : null;
  const detail = [t(`coursEtudiant.familles.${libelle}`), lien ? domaineDe(support.url) : poids].filter(Boolean).join(', ');
  return <LigneCours tete={<Rond Icone={Icone} />} titre={support.titre} details={[detail]} etat={{ ton: null, texte: date }} etatADroite nouveau={nouveau} chevron={false} onOuvrir={() => onOuvrir(support)} />;
}
