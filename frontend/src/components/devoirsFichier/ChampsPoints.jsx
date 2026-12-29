/**
 * Saisie des points à vérifier d'un devoir (COU-17) : cinq textes courts au plus, chacun se retire.
 * `ajout` : faux après la publication. `aide` : ce que l'étudiant en fera, ou ce qui est encore permis.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, IconButton, TextField, Typography } from '@mui/material';
import { Add, Close } from '@mui/icons-material';
import { POINTS_MAX, POINT_LONGUEUR_MAX } from '../../../../shared/devoirs/pointsAVerifier.js';

export default function ChampsPoints({ lignes, aide, ajout = true, refus = '', fige = false, changer }) {
  const { t } = useTranslation();
  const zone = useRef(null);
  const viser = useRef(null); // champ à rejoindre après un ajout ou un retrait, sinon le clavier perd sa place

  useEffect(() => {
    if (viser.current === null) return;
    const champs = zone.current?.querySelectorAll('input') ?? [];
    (champs[Math.min(viser.current, champs.length - 1)] ?? zone.current)?.focus();
    viser.current = null;
  }, [lignes.length]);

  const ajouter = () => { viser.current = lignes.length; changer([...lignes, '']); };
  const retirer = (i) => { viser.current = i; changer(lignes.filter((_, j) => j !== i)); };

  return (
    <Box ref={zone} tabIndex={-1} component="fieldset" sx={{ display: 'grid', gap: 1.5, border: 0, p: 0, m: 0, minWidth: 0 }}>
      <Typography component="legend" variant="subtitle1" sx={{ p: 0 }}>{t('pointsAVerifier.titre')}</Typography>
      <Typography variant="body2" color="text.secondary">{aide}</Typography>
      {lignes.map((ligne, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <TextField
            fullWidth
            label={t('pointsAVerifier.point', { numero: i + 1 })}
            value={ligne}
            disabled={fige}
            onChange={(e) => changer(lignes.map((l, j) => (j === i ? e.target.value : l)))}
            helperText={`${ligne.length}/${POINT_LONGUEUR_MAX}`}
            inputProps={{ maxLength: POINT_LONGUEUR_MAX, dir: 'auto' }}
          />
          <IconButton disabled={fige} onClick={() => retirer(i)} aria-label={t('pointsAVerifier.retirer', { numero: i + 1 })} sx={{ width: 44, height: 44, marginBlockStart: 0.75 }}>
            <Close />
          </IconButton>
        </Box>
      ))}
      {ajout && lignes.length < POINTS_MAX && (
        <Button variant="outlined" startIcon={<Add />} disabled={fige} onClick={ajouter} sx={{ minHeight: 44, justifySelf: 'start' }}>
          {t('pointsAVerifier.ajouter')}
        </Button>
      )}
      {refus && <Typography role="alert" color="error">{refus}</Typography>}
    </Box>
  );
}
