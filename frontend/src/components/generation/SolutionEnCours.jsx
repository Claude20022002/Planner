import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@mui/material';
import useChiffreAnime from './useChiffreAnime';

/**
 * La meilleure solution que le moteur tient (EDT-11) : pendant le calcul, « 382 séances placées sur
 * 412 », dont le nombre défile à chaque relève ; avant la première solution, la recherche ; pendant
 * le placement, la solution retenue. `solution` : { placees, total } ou null.
 * Hors de la région annoncée : le nombre change toutes les deux secondes.
 */
export default function SolutionEnCours({ etape, solution }) {
    const { t } = useTranslation();
    const placees = useChiffreAnime(solution?.placees ?? null);

    if (etape === 'placement') {
        return solution ? (
            <Typography variant="body2">{t('attenteGeneration.kept', { placees: solution.placees, total: solution.total })}</Typography>
        ) : null;
    }
    if (etape !== 'calcul') return null;

    return (
        <Box>
            <Typography variant="caption" color="text.secondary" component="p">
                {t('attenteGeneration.best')}
            </Typography>
            <Typography variant="subtitle1" component="p" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {solution ? t('attenteGeneration.placed', { count: placees ?? solution.placees, total: solution.total }) : t('attenteGeneration.searching')}
            </Typography>
        </Box>
    );
}
