/**
 * Carte d'une séance dans la grille du studio (EDT-09 E2, E3b) : module, groupe, salle et enseignant, statut
 * (icône et mot, RI-20). Focus de la grille ; clic, Entrée ou Espace la choisit. Si le compte écrit, le pointeur
 * peut la saisir (curseur, RI-06) : le glisser est dans `useGlisser`, chargé à part.
 */
import { forwardRef } from 'react';
import { Box, Typography } from '@mui/material';
import { Block, CheckCircleOutline, EventAvailable, EventRepeat, Schedule, TaskAlt } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { nomDe } from './formats.js';

const ICONES = {
  planifie: EventAvailable, confirme: CheckCircleOutline, realise: TaskAlt, annule: Block, reporte: EventRepeat, a_reprogrammer: Schedule,
};

const CarteSeance = forwardRef(function CarteSeance({
  seance, libelles, vue, actif, choisie, saisie, peutEcrire, onFocus, onClick, onPointerDown,
}, ref) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.seance' });
  const cours = libelles?.cours?.[seance.id_cours];
  const details = [
    vue.type !== 'groupe' && nomDe(libelles, 'groupe', seance.id_groupe),
    vue.type !== 'salle' && (seance.id_salle ? nomDe(libelles, 'salle', seance.id_salle) : t('sansSalle')),
    vue.type !== 'enseignant' && nomDe(libelles, 'enseignant', seance.id_user_enseignant),
  ].filter(Boolean);
  const Icone = ICONES[seance.statut] ?? EventAvailable;
  return (
    <Box
      ref={ref}
      role="button"
      aria-pressed={choisie}
      tabIndex={actif ? 0 : -1}
      onFocus={onFocus}
      onClick={onClick}
      onPointerDown={peutEcrire ? onPointerDown : undefined}
      data-seance={seance.id_affectation}
      sx={{
        display: 'grid', gap: 0.25, padding: 1, borderRadius: 1, border: 1, borderColor: 'divider',
        borderInlineStartWidth: 4, borderInlineStartColor: 'primary.main', backgroundColor: 'background.paper',
        minBlockSize: 44, cursor: peutEcrire ? 'grab' : 'pointer', textAlign: 'start',
        touchAction: peutEcrire ? 'none' : undefined, userSelect: peutEcrire ? 'none' : undefined,
        ...(choisie && { outline: '2px dashed', outlineColor: 'primary.main', outlineOffset: 1 }),
        ...(saisie && { outline: '3px solid', outlineColor: 'primary.main', cursor: 'grabbing' }),
        '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {[cours?.code, cours?.nom].filter(Boolean).join(' · ')}
      </Typography>
      {details.length > 0 && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{details.join(' · ')}</Typography>
      )}
      <Typography variant="caption" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
        <Icone fontSize="inherit" aria-hidden="true" />
        {t(`statut.${seance.statut}`)}
        {saisie ? ` · ${t('saisie')}` : choisie ? ` · ${t('choisie')}` : ''}
      </Typography>
    </Box>
  );
});

export default CarteSeance;
