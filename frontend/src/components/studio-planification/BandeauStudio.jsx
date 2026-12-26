/**
 * Bandeau du studio (EDT-09 E2, E3b) : la vue, la semaine, Annuler et Refaire si le compte écrit. Les indicateurs
 * sont dans leur rangée. Les flèches suivent le sens de lecture : en arabe, « précédente » pointe à droite (RI-42).
 * Mémorisé : choisir une séance ou bouger dans la grille ne le rend pas à nouveau.
 */
import { memo } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { NavigateBefore, NavigateNext } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import SelecteurVue from './SelecteurVue.jsx';
import { formaterDate } from './formats.js';

const sensDeLecture = { '&:dir(rtl) svg': { transform: 'scaleX(-1)' } };

function BandeauStudio({
  idTitre, type, id, semaine, libelles, groupes, onChoisir, onSemaine,
  peutEcrire, peutAnnuler, peutRefaire, onAnnuler, onRefaire,
}) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  return (
    <Stack spacing={1.5} data-zone-studio="bandeau">
      <Typography id={idTitre} component="h2" variant="h6">
        {t('semaine.du', { date: formaterDate(semaine, i18n.language) })}
      </Typography>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ justifyContent: 'space-between' }}>
        <SelecteurVue type={type} id={id} libelles={libelles} groupes={groupes} onChoisir={onChoisir} />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button variant="outlined" startIcon={<NavigateBefore />} onClick={() => onSemaine(-7)} sx={sensDeLecture} aria-keyshortcuts="PageUp">
            {t('semaine.precedente')}
          </Button>
          <Button variant="outlined" endIcon={<NavigateNext />} onClick={() => onSemaine(7)} sx={sensDeLecture} aria-keyshortcuts="PageDown">
            {t('semaine.suivante')}
          </Button>
          {peutEcrire && (
            <>
              <Button variant="outlined" onClick={onAnnuler} disabled={!peutAnnuler} sx={{ minBlockSize: 44 }}
                aria-keyshortcuts="Control+Z">{t('commandes.annuler')}</Button>
              <Button variant="outlined" onClick={onRefaire} disabled={!peutRefaire} sx={{ minBlockSize: 44 }}
                aria-keyshortcuts="Control+Shift+Z">{t('commandes.refaire')}</Button>
            </>
          )}
        </Box>
      </Stack>
    </Stack>
  );
}

export default memo(BandeauStudio);
