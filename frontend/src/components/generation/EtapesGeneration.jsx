import { useTranslation } from 'react-i18next';
import { Box, LinearProgress, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { ds } from '../../design-system/tokens';
import PastilleEtape from './PastilleEtape';
import { etatsDesEtapes } from './attente';

const courbe = `cubic-bezier(${ds.motion.ease.join(', ')})`;
const sansPreference = '@media (prefers-reduced-motion: no-preference)';
// Les étapes passent en ligne à partir de 700 px (RI-39)
const large = '@media (min-width: 700px)';

/** Trait entre deux étapes, rempli quand l'étape qui le précède est terminée. */
function Trait({ rempli }) {
    return (
        <Box component="span" aria-hidden="true" sx={{ display: 'none', [large]: { display: 'block' }, flex: 1, minInlineSize: 16, blockSize: 2, bgcolor: 'divider', overflow: 'hidden' }}>
            <Box
                component="span"
                sx={{
                    display: 'block',
                    blockSize: '100%',
                    bgcolor: 'text.secondary',
                    transform: `scaleX(${rempli ? 1 : 0})`,
                    transformOrigin: 'left',
                    '[dir="rtl"] &': { transformOrigin: 'right' },
                    [sansPreference]: { transition: `transform ${ds.motion.slow}s ${courbe}` },
                }}
            />
        </Box>
    );
}

/**
 * Les trois étapes d'une génération en liste ordonnée (EDT-11) : chacune avec sa pastille, son nom
 * et son état écrit ; sous la liste, ce que fait l'étape en cours (`phrase`) et, quand son avancée
 * est connue (`avancee`, 0 à 1), sa barre. La phrase n'est pas annoncée ici : la région d'état de
 * LancementGeneration s'en charge.
 */
export default function EtapesGeneration({ etape, avancee, phrase }) {
    const { t } = useTranslation();
    const etapes = etatsDesEtapes(etape);

    return (
        <Box>
            <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25, [large]: { display: 'flex', alignItems: 'center', gap: 1.5 } }}>
                {etapes.map(({ cle, etat }, i) => (
                    <Box component="li" key={cle} aria-current={etat === 'current' ? 'step' : undefined} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, [large]: { flex: i < etapes.length - 1 ? 1 : '0 0 auto' } }}>
                        <Box sx={{ display: 'flex', color: etat === 'todo' ? 'text.secondary' : 'text.primary' }}>
                            <PastilleEtape etat={etat} avancee={etat === 'current' ? avancee : null} />
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: etat === 'current' ? 600 : 400, color: etat === 'todo' ? 'text.secondary' : 'text.primary', whiteSpace: { md: 'nowrap' } }}>
                            {t(`attenteGeneration.steps.${cle}`)}
                            <Box component="span" sx={visuallyHidden}>
                                {`, ${t(`attenteGeneration.stepState.${etat}`)}`}
                            </Box>
                        </Typography>
                        {i < etapes.length - 1 && <Trait rempli={etat === 'done'} />}
                    </Box>
                ))}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                {phrase}
            </Typography>
            {avancee !== null && (
                <LinearProgress
                    variant="determinate"
                    value={Math.round(avancee * 100)}
                    aria-label={t('attenteGeneration.progress', { etape: t(`attenteGeneration.steps.${etape}`) })}
                    sx={{
                        mt: 1,
                        blockSize: 4,
                        borderRadius: 2,
                        bgcolor: 'divider',
                        '& .MuiLinearProgress-bar': { transition: 'none', [sansPreference]: { transition: `transform ${ds.motion.normal}s ${courbe}` } },
                    }}
                />
            )}
        </Box>
    );
}
