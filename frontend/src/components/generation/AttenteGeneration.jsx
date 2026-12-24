import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Stop } from '@mui/icons-material';
import EtapesGeneration from './EtapesGeneration';
import SolutionEnCours from './SolutionEnCours';
import { avanceeEtape, duree, etapeDe, resteCalcul, solutionDe } from './attente';

/**
 * Écran d'attente d'une génération (EDT-11) : une seule zone, en trois groupes. Où on en est (la
 * période, les trois étapes, ce que fait l'étape en cours) ; ce que le calcul a trouvé ; le temps et
 * l'action. « Arrêter et garder cette solution » n'existe que pendant le calcul et ne demande pas de
 * confirmation (RI-07) : le moteur garde sa meilleure solution, qui est ensuite placée.
 * `portee` : la période et les filières ; `arretDemande` et `erreurArret` viennent de
 * useSuiviGeneration. Les annonces au lecteur d'écran sont dans LancementGeneration.
 */
export default function AttenteGeneration({ session, portee, arretDemande, erreurArret, onArreter }) {
    const { t } = useTranslation();
    const idTitre = useId();
    const [maintenant, setMaintenant] = useState(() => Date.now());
    const etape = etapeDe(session);
    const reste = etape === 'calcul' ? resteCalcul(session) : null;

    useEffect(() => {
        const id = setInterval(() => setMaintenant(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    const phrase = arretDemande && etape !== 'preparation' ? t('attenteGeneration.stopped') : t(`attenteGeneration.now.${etape}`);

    return (
        <Box component="section" aria-labelledby={idTitre} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: { xs: 2, md: 3 } }}>
            <Typography id={idTitre} component="h2" variant="h6" sx={{ fontWeight: 600 }}>
                {t('attenteGeneration.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                {portee}
            </Typography>

            <EtapesGeneration etape={etape} avancee={avanceeEtape(session, etape)} phrase={phrase} />

            <Box sx={{ mt: 3 }}>
                <SolutionEnCours etape={etape} solution={solutionDe(session)} />
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'flex-end' }} justifyContent="space-between" sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    <Typography variant="body2">{t('attenteGeneration.since', { duree: duree((maintenant - new Date(session.createdAt).getTime()) / 1000, t) })}</Typography>
                    {reste !== null && !arretDemande && (
                        <Typography variant="body2" color="text.secondary">
                            {t('attenteGeneration.limit', { duree: duree(reste, t) })}
                        </Typography>
                    )}
                </Box>
                {etape === 'calcul' && (
                    <Box sx={{ flexShrink: 0 }}>
                        <Button variant="outlined" color="inherit" startIcon={<Stop />} onClick={onArreter} disabled={arretDemande} sx={{ minBlockSize: 44 }}>
                            {t(arretDemande ? 'attenteGeneration.stopping' : 'attenteGeneration.stop')}
                        </Button>
                        {erreurArret && (
                            <Typography variant="body2" color="error" sx={{ mt: 0.75 }}>
                                {erreurArret}
                            </Typography>
                        )}
                    </Box>
                )}
                {etape === 'placement' && (
                    <Typography variant="body2" color="text.secondary">
                        {t('attenteGeneration.almostDone')}
                    </Typography>
                )}
            </Stack>

            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
                {t('attenteGeneration.help')}
            </Typography>
        </Box>
    );
}
