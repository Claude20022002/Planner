/** Fiche d'un prof du cours, dans une fenêtre (COU-16, lot 3) : ce qu'il a choisi de montrer à ses étudiants ; un champ vide ne s'affiche pas, une fiche vide le dit. */
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { Description, Language, Link as IconeLien, MailOutline } from '@mui/icons-material';
import { coursEtudiantAPI } from '../../services/coursEtudiant';
import { aUneFiche, initialesDe, lienCourriel, lienHttps, nomDe, photoDe } from './donneesCours';

/** Sa photo, sinon ses initiales ; décorative, son nom est écrit à côté */
export function PhotoProf({ prof, taille = 44 }) {
  return <Avatar aria-hidden="true" alt="" src={photoDe(prof) ?? undefined} sx={{ inlineSize: taille, blockSize: taille, flexShrink: 0, fontSize: taille / 2.6, bgcolor: 'action.selected', color: 'text.primary' }}>{initialesDe(prof)}</Avatar>;
}

function Champ({ titre, texte }) {
  if (!texte) return null;
  return (
    <Box>
      <Typography component="h3" variant="body2" color="text.secondary">{titre}</Typography>
      <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{texte}</Typography>
    </Box>
  );
}

const bouton = { minBlockSize: 44 };
const dehors = { component: 'a', target: '_blank', rel: 'noopener noreferrer' };

export default function FicheProf({ prof, ouverte, idCours, onFermer }) {
  const { t } = useTranslation();
  const id = useId();
  const [cv, setCv] = useState({ enCours: false, erreur: null });
  const dire = (cle) => t(`coursEtudiant.prof.${cle}`);

  const telechargerCv = async () => {
    setCv({ enCours: true, erreur: null });
    try {
      await coursEtudiantAPI.telechargerCv(idCours, prof.id_user);
      setCv({ enCours: false, erreur: null });
    } catch (e) {
      setCv({ enCours: false, erreur: e?.status === 404 ? 'cvAbsent' : 'cvEchec' });
    }
  };
  const fermer = () => {
    setCv({ enCours: false, erreur: null });
    onFermer();
  };

  const courriel = lienCourriel(prof.email_contact);
  const linkedin = lienHttps(prof.lien_linkedin);
  const site = lienHttps(prof.lien_site);
  return (
    <Dialog open={ouverte} onClose={fermer} fullWidth maxWidth="sm" aria-labelledby={id}>
      <DialogTitle id={id} sx={{ display: 'flex', alignItems: 'center', gap: 2, overflowWrap: 'anywhere' }}>
        <PhotoProf prof={prof} taille={72} />
        {nomDe(prof)}
      </DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        {(courriel || linkedin || site || prof.cv === true) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {courriel && <Button component="a" href={courriel} variant="outlined" startIcon={<MailOutline />} sx={bouton}>{dire('ecrire')}</Button>}
            {linkedin && <Button {...dehors} href={linkedin} variant="outlined" startIcon={<IconeLien />} sx={bouton}>{dire('linkedin')}</Button>}
            {site && <Button {...dehors} href={site} variant="outlined" startIcon={<Language />} sx={bouton}>{dire('site')}</Button>}
            {prof.cv === true && <Button onClick={telechargerCv} disabled={cv.enCours} variant="outlined" startIcon={<Description />} sx={bouton}>{dire('cv')}</Button>}
          </Box>
        )}
        {cv.erreur && <Typography role="alert" color="error">{dire(cv.erreur)}</Typography>}
        {!aUneFiche(prof) && <Typography>{t('coursEtudiant.prof.sansFiche', { nom: nomDe(prof) })}</Typography>}
        <Champ titre={dire('biographie')} texte={prof.presentation} />
        <Champ titre={dire('bureau')} texte={prof.bureau} />
        <Champ titre={dire('horaires')} texte={prof.horaires_reception} />
      </DialogContent>
      <DialogActions>
        <Button onClick={fermer} sx={bouton}>{dire('fermer')}</Button>
      </DialogActions>
    </Dialog>
  );
}
