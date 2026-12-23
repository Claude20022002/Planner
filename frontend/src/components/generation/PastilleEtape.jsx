import { Box } from '@mui/material';
import { keyframes } from '@mui/system';
import { ds } from '../../design-system/tokens';

/**
 * Pastille d'une étape de la génération (EDT-11), décorative : l'état est écrit à côté.
 * Terminée : une coche qui se trace. En cours : un arc qui tourne ; l'avancée chiffrée est portée par
 * la barre de l'étape, pas par la pastille. À venir : un cercle vide.
 * Rien ne bouge sous le mouvement réduit : chaque animation n'est déclarée que sans cette préférence,
 * et l'arc reste alors fixe.
 */
const RAYON = 12;
const TOUR = 2 * Math.PI * RAYON;
const COCHE = 'M9 14.5 12.5 18 19 10.5';
const LONGUEUR_COCHE = 16;

const tourner = keyframes`from { rotate: -90deg; } to { rotate: 270deg; }`;
const tracer = keyframes`from { stroke-dashoffset: ${LONGUEUR_COCHE}; }`;
const courbe = `cubic-bezier(${ds.motion.ease.join(', ')})`;
const sansPreference = '@media (prefers-reduced-motion: no-preference)';

export default function PastilleEtape({ etat }) {
    return (
        <Box component="svg" viewBox="0 0 28 28" aria-hidden="true" focusable="false" sx={{ inlineSize: 28, blockSize: 28, flexShrink: 0, overflow: 'visible' }}>
            <circle cx="14" cy="14" r={RAYON} fill="none" strokeWidth="2.5" stroke="currentColor" opacity={etat === 'todo' ? 0.35 : 0.2} />
            {etat === 'current' && (
                <Box
                    component="circle"
                    cx="14"
                    cy="14"
                    r={RAYON}
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={TOUR}
                    strokeDashoffset={TOUR * 0.75}
                    sx={{
                        stroke: (theme) => theme.palette.primary.main,
                        transformOrigin: 'center',
                        rotate: '-90deg',
                        [sansPreference]: { animation: `${tourner} 1.6s linear infinite` },
                    }}
                />
            )}
            {etat === 'done' && (
                <Box
                    component="path"
                    d={COCHE}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={LONGUEUR_COCHE}
                    sx={{ [sansPreference]: { animation: `${tracer} ${ds.motion.slow}s ${courbe} both` } }}
                />
            )}
        </Box>
    );
}
