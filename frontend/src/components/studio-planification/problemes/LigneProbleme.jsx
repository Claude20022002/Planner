/**
 * Une ligne de problème (EDT-09 P2, avenant 2, § 8.2) : gravité par un mot et une icône, titre en gras, phrase
 * grise, un lien d'action (la première correction qui a un geste), « Détails › » (`aria-expanded`) et « Ignorer ».
 * Une ligne ignorée est grisée, avec « Ignoré par vous · Ne plus ignorer ». Le focus revient sur la bascule
 * après « Ignorer » : la ligne change de place dans sa section.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Box, Button, Link, Stack, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useTranslation } from 'react-i18next';
import { premiereCorrection } from './filtre.js';
import { phraseDe, titreDe } from './phrases.js';
import DetailProbleme from './DetailProbleme.jsx';

const BOUTON = { minBlockSize: 44 };

export default function LigneProbleme({ probleme, ctx, actions, onIgnorer, aFocaliser }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.problemes' });
  const [ouvert, setOuvert] = useState(false);
  const idDetail = useId();
  const bascule = useRef(null);
  const lien = premiereCorrection(probleme, actions);
  const Icone = probleme.gravite === 'bloquant' ? ErrorOutlineIcon : InfoOutlinedIcon;

  useEffect(() => {
    if (aFocaliser === probleme.id) bascule.current?.focus();
  }, [aFocaliser, probleme.id, probleme.ignore]);

  return (
    <Box component="li" sx={{ listStyle: 'none', paddingBlock: 1, borderBlockEnd: 1, borderColor: 'divider', opacity: probleme.ignore ? 0.6 : 1 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} useFlexGap sx={{ alignItems: { sm: 'flex-start' } }}>
        <Box sx={{ flex: 1, minInlineSize: 0 }}>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: probleme.gravite === 'bloquant' ? 'error.main' : 'text.secondary' }}>
            <Icone fontSize="small" aria-hidden="true" />
            <Typography variant="caption">{t(`gravite.${probleme.gravite}`)}</Typography>
          </Stack>
          <Typography sx={{ fontWeight: 600 }}>{titreDe(probleme, ctx)}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{phraseDe(probleme, ctx)}</Typography>
          {probleme.ignore && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t('ignorer.ignore')}</Typography>}
        </Box>
        <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          {lien && (
            <Link component="button" type="button" onClick={() => actions[lien.action](lien.cible, probleme)} sx={{ ...BOUTON, typography: 'body2' }}>
              {t(`actions.${lien.action}`)}
            </Link>
          )}
          <Button variant="text" aria-expanded={ouvert} aria-controls={idDetail} onClick={() => setOuvert((o) => !o)} sx={BOUTON}>
            {t('detail.bouton')} ›
          </Button>
          <Button variant="text" ref={bascule} onClick={() => onIgnorer(probleme.id)} sx={BOUTON}>
            {probleme.ignore ? t('ignorer.neplus') : t('ignorer.ignorer')}
          </Button>
        </Stack>
      </Stack>
      {ouvert && <DetailProbleme id={idDetail} probleme={probleme} ctx={ctx} actions={actions} />}
    </Box>
  );
}
