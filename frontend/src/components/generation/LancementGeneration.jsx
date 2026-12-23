import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { CalendarViewMonth, PlayArrow } from '@mui/icons-material';
import EmptyState from '../../design-system/components/EmptyState';
import StateChip from '../../design-system/components/StateChip';
import { TableSkeleton } from '../../design-system/components/PremiumSkeleton';
import AttenteGeneration from './AttenteGeneration';
import ExplorerEmplois from './ExplorerEmplois';
import RapportGeneration from './RapportGeneration';
import useSuiviGeneration from './useSuiviGeneration';
import { etapeDe } from './attente';

const TON_STATUT = { completed: 'success', failed: 'danger' };

const libellePeriode = (p) => (p ? `${p.libelle_annee} · ${p.code}` : '');

/**
 * Onglet « Générer » (R-4) : la période et les filières, rien d'autre à régler ; pendant le calcul,
 * l'écran d'attente seul, qui dit lui-même la période et les filières (EDT-11) ; à la fin, le
 * rapport puis « Explorer les emplois du temps ».
 * Une seule région d'état annonce l'étape, l'arrêt demandé et la fin : elle reste en place quand
 * l'attente laisse la place au rapport.
 * `dateHeure` : Intl.DateTimeFormat de la date de la génération.
 */
export default function LancementGeneration({ dateHeure }) {
    const { t } = useTranslation();
    const { chargement, periodes, filieres, idPeriode, setIdPeriode, choisies, setChoisies, session, envoi, lancer, arreter, arretDemande, erreurArret, termine } =
        useSuiviGeneration();
    // L'exploration se charge à la demande : la version d'un semestre compte des milliers de séances
    const [explorer, setExplorer] = useState(null);
    const enCours = session?.status === 'running';
    const rapport = session?.status === 'completed' ? session.config?.rapport : null;

    if (chargement) return <TableSkeleton rows={6} />;

    const etape = enCours ? etapeDe(session) : null;
    const annonce = enCours
        ? t(arretDemande && etape !== 'preparation' ? 'attenteGeneration.stopped' : `attenteGeneration.now.${etape}`)
        : termine
          ? t('attenteGeneration.done')
          : '';
    const region = (
        <Box role="status" sx={visuallyHidden}>
            {annonce}
        </Box>
    );

    if (enCours) {
        const ids = session.config?.id_filieres ?? [];
        const codes = filieres.filter((f) => ids.includes(f.id_filiere)).map((f) => f.code_filiere);
        const portee = t('attenteGeneration.scope', {
            periode: libellePeriode(periodes.find((p) => p.id_periode === session.config?.id_periode)),
            filieres: codes.length ? codes.join(', ') : t('ref.curriculum.allPrograms'),
        });
        return (
            <>
                {region}
                <AttenteGeneration session={session} portee={portee} arretDemande={arretDemande} erreurArret={erreurArret} onArreter={arreter} />
            </>
        );
    }

    return (
        <>
            {region}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 820 }}>
                {t('gen.intro')}
            </Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2 }} alignItems={{ md: 'flex-start' }}>
                <TextField select size="small" label={t('ref.teaching.period')} value={idPeriode} onChange={(e) => setIdPeriode(e.target.value)} sx={{ minWidth: 200 }}>
                    {periodes.map((p) => (
                        <MenuItem key={p.id_periode} value={p.id_periode}>
                            {libellePeriode(p)}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField
                    select
                    size="small"
                    label={t('gen.programs')}
                    value={choisies}
                    onChange={(e) => setChoisies(e.target.value)}
                    sx={{ minWidth: 260, maxWidth: { md: 420 } }}
                    helperText={t('gen.programsHelp')}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{
                        multiple: true,
                        displayEmpty: true,
                        renderValue: (ids) => (ids.length ? filieres.filter((f) => ids.includes(f.id_filiere)).map((f) => f.code_filiere).join(', ') : t('ref.curriculum.allPrograms')),
                    }}
                >
                    {filieres.map((f) => (
                        <MenuItem key={f.id_filiere} value={f.id_filiere}>
                            {f.code_filiere} · {f.nom_filiere}
                        </MenuItem>
                    ))}
                </TextField>
                <Button
                    variant="contained"
                    startIcon={<PlayArrow />}
                    onClick={() => {
                        setExplorer(null);
                        lancer();
                    }}
                    disabled={!idPeriode || envoi}
                >
                    {t('gen.start')}
                </Button>
            </Stack>

            {!session ? (
                <EmptyState title={t('gen.emptyTitle')} description={t('gen.emptyBody')} />
            ) : (
                <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                        <Typography variant="subtitle2">{t('gen.lastRun', { date: dateHeure.format(new Date(session.createdAt)) })}</Typography>
                        <StateChip tone={TON_STATUT[session.status]}>{t(`gen.status.${session.status}`)}</StateChip>
                    </Stack>
                    {/* Une génération réussie se lit dans le résumé ; un échec garde le message du serveur */}
                    {session.status === 'failed' && (
                        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                            {session.last_message}
                        </Typography>
                    )}
                    {rapport && <RapportGeneration rapport={rapport} />}
                    {rapport?.id_snapshot && (
                        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                            {explorer === rapport.id_snapshot ? (
                                <ExplorerEmplois idSnapshot={rapport.id_snapshot} />
                            ) : (
                                <Button variant="contained" startIcon={<CalendarViewMonth />} onClick={() => setExplorer(rapport.id_snapshot)}>
                                    {t('gen.explore.open')}
                                </Button>
                            )}
                        </Box>
                    )}
                </Box>
            )}
        </>
    );
}
