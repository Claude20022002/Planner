/**
 * États de l'onglet « Problèmes » (EDT-09 P2, plan § 4.4) : chargement (squelette de trois sections, la région
 * est `aria-busy` : la barre d'état du studio reste la seule zone `role="status"`), erreur et « Réessayer », vide,
 * recherche sans résultat ; et la ligne d'état du calcul (heure, changements non appliqués, « Actualiser »).
 */
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

const BOUTON = { minBlockSize: 44 };

export function EtatsProblemes({ etat, vide, recherche, onReessayer, onEffacer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.problemes' });
  if (etat === 'chargement') {
    return (
      <Box>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('etats.chargement')}</Typography>
        {[0, 1, 2].map((i) => (
          <Box key={i} sx={{ marginBlock: 2 }} aria-hidden="true">
            <Skeleton variant="text" width="40%" height={32} />
            <Skeleton variant="rectangular" height={56} />
          </Box>
        ))}
      </Box>
    );
  }
  if (etat === 'erreur') {
    return (
      <Stack spacing={1} sx={{ alignItems: 'flex-start', paddingBlock: 2 }}>
        <Typography>{t('etats.erreur')}</Typography>
        <Button variant="outlined" onClick={onReessayer} sx={BOUTON}>{t('etats.reessayer')}</Button>
      </Stack>
    );
  }
  if (vide && recherche) {
    return (
      <Stack spacing={1} sx={{ alignItems: 'flex-start', paddingBlock: 2 }}>
        <Typography>{t('recherche.aucun', { texte: recherche })}</Typography>
        <Button variant="text" onClick={onEffacer} sx={BOUTON}>{t('recherche.effacer')}</Button>
      </Stack>
    );
  }
  if (vide) return <Typography sx={{ paddingBlock: 2 }}>{t('etats.vide')}</Typography>;
  return null;
}

export function LigneCalcul({ calculeLe, changementsEnAttente = 0, enCours, onActualiser }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.problemes' });
  const heure = calculeLe
    ? new Intl.DateTimeFormat(i18n.language, { hour: '2-digit', minute: '2-digit' }).format(new Date(calculeLe))
    : null;
  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', color: 'text.secondary' }}>
      {heure && <Typography variant="body2">{t('etats.calcule', { heure })}</Typography>}
      {changementsEnAttente > 0 && <Typography variant="body2">{t('etats.enAttente', { count: changementsEnAttente })}</Typography>}
      <Button variant="text" onClick={onActualiser} disabled={enCours} sx={BOUTON}>{t('etats.actualiser')}</Button>
    </Stack>
  );
}
