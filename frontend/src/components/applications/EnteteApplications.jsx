/** Salue la personne connectée à l’ouverture du lanceur. */
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function EnteteApplications({ prenom }) {
  const { t } = useTranslation();
  const nom = prenom?.trim();
  return (
    <Typography
      component="h2"
      sx={{
        fontWeight: 600,
        fontSize: { xs: '1.125rem', md: '1.375rem' },
        lineHeight: 1.3,
        marginBlockEnd: 2,
        overflowWrap: 'anywhere',
      }}
    >
      {nom ? t('applications.salutation', { prenom: nom }) : t('applications.salutationGenerique')}
    </Typography>
  );
}
