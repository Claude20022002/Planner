/** Aperçu de la fiche telle que l'étudiant la lit : champs remplis, photo ou initiales. */
import { Avatar, Box, Link, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { photoAffichable } from '../../utils/reduirePhoto';
import { champsApercu } from './ficheEnseignant.js';

const nomComplet = (titre, prenom, nom) => [titre, prenom, nom].filter(Boolean).join(' ');

export default function ApercuFiche({ valeurs, prenom, nom, avatar }) {
  const { t } = useTranslation();
  const champs = champsApercu(valeurs);
  const montrerPhoto = valeurs?.photo_visible === true && photoAffichable(avatar);
  const initiales = [prenom, nom].filter(Boolean).map((p) => p[0]).join('').toLocaleUpperCase();
  const lignes = [
    ['email_contact', champs.email_contact],
    ['lien_linkedin', champs.lien_linkedin],
    ['lien_site', champs.lien_site],
    ['presentation', champs.presentation],
    ['bureau', champs.bureau],
    ['horaires_reception', champs.horaires_reception],
  ].filter(([, valeur]) => valeur);

  return (
    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }} dir="auto">
      <Typography variant="subtitle2" gutterBottom>{t('ficheEnseignant.apercu')}</Typography>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        <Avatar src={montrerPhoto ? avatar : undefined} alt="">{initiales}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight="bold">{nomComplet(valeurs?.titre, prenom, nom)}</Typography>
          {lignes.length === 0 ? (
            <Typography variant="body2" color="text.secondary">{t('ficheEnseignant.apercuVide')}</Typography>
          ) : lignes.map(([cle, valeur]) => (
            cle.startsWith('lien_') || cle === 'email_contact' ? (
              <Typography key={cle} variant="body2">
                <Link href={cle === 'email_contact' ? `mailto:${valeur}` : valeur} target="_blank" rel="noopener noreferrer">{valeur}</Link>
              </Typography>
            ) : (
              <Typography key={cle} variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{valeur}</Typography>
            )
          ))}
        </Box>
      </Box>
    </Box>
  );
}
