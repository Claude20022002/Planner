/**
 * Champ « Chercher dans les problèmes » de l'onglet (EDT-09 P2) : un champ de recherche avec son libellé visible ;
 * le filtre lui-même est pur (`filtre.js`).
 */
import { TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function RechercheProblemes({ valeur, onChange }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.problemes' });
  return (
    <TextField
      type="search" size="small" fullWidth label={t('recherche.libelle')} value={valeur}
      onChange={(e) => onChange(e.target.value)}
      sx={{ maxInlineSize: '32rem', marginBlock: 1 }}
    />
  );
}
