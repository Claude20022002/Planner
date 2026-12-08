import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { Print } from '@mui/icons-material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import EmptyState from '../design-system/components/EmptyState';
import { TableSkeleton } from '../design-system/components/PremiumSkeleton';
import { examenAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ds } from '../design-system/tokens';
import { aujourdhui } from '../../../shared/dates.js';
import { localeEcran } from '../utils/dates';
import ImpressionsEpreuve from '../components/examens/ImpressionsEpreuve';
import { ouvrirImpression } from '../components/examens/impression';
import { langueImpression, pageConvocations } from '../utils/imprimerConvocations';

const hhmm = (h) => String(h || '').slice(0, 5);

/**
 * Épreuves publiées qui me concernent : mes surveillances (personnel de l'administration, avec la
 * salle où je surveille) ou mes examens (étudiant, épreuves de mon groupe et des groupes qui le
 * contiennent). Les enseignants ne surveillent pas. L'étudiant y lit sa convocation (sa salle, sa place, son
 * heure) et l'imprime ; le surveillant y imprime les listes de l'épreuve (EDT-06).
 */
export default function MesExamens() {
    const { t, i18n } = useTranslation();
    const toast = useToast();
    const { user } = useAuth();
    // Personnel de l'administration : ses surveillances ; étudiant : ses examens
    const surveillant = user?.role === 'admin';
    const [examens, setExamens] = useState([]);
    const [loading, setLoading] = useState(true);

    const formatDate = useMemo(() => new Intl.DateTimeFormat(localeEcran(i18n.language), { weekday: 'long', day: 'numeric', month: 'long' }), [i18n.language]);

    useEffect(() => {
        (surveillant ? examenAPI.getMesSurveillances() : examenAPI.getMesExamens())
            .then(setExamens)
            .catch(() => toast.error(t('common.errorLoad')))
            .finally(() => setLoading(false));
    }, [surveillant, t, toast]);

    const aVenir = examens.filter((e) => e.date >= aujourdhui());

    // Ma convocation, dans la langue de l'écran (EDT-06, question 11)
    const imprimerMa = async (e) => {
        const examen = { titre: e.titre, cours: e.cours ? { code: e.cours.code_cours, nom: e.cours.nom_cours } : null, date: e.date, heure_debut: hhmm(e.heure_debut), heure_fin: hhmm(e.heure_fin), heure_convocation: e.convocation.heure_convocation };
        const ouverte = await ouvrirImpression((identite) => pageConvocations({ examen, convocations: [e.convocation], ...identite, langue: langueImpression(i18n.language) }));
        if (!ouverte) toast.error(t('convocations.ecran.fenetre'));
    };

    return (
        <DashboardLayout>
            <Paper sx={{ p: { xs: 1.5, md: 2 }, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 720 }}>
                    {surveillant ? t('exams.mineStaff') : t('exams.mineStudent')}
                </Typography>
                {loading ? (
                    <TableSkeleton rows={4} />
                ) : aVenir.length === 0 ? (
                    <EmptyState title={t('exams.noneTitle')} description={surveillant ? t('exams.noneStaff') : t('exams.noneStudent')} />
                ) : (
                    <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
                        {aVenir.map((e) => {
                            const mesSalles = surveillant ? e.surveillances.filter((s) => s.id_user === user.id_user).map((s) => s.salle?.nom_salle ?? e.salles.find((x) => x.id_salle === s.id_salle)?.salle?.nom_salle) : e.salles.map((s) => s.salle?.nom_salle);
                            return (
                                <Stack key={e.id_session} direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} sx={{ py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Box sx={{ minWidth: 220 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                                            {formatDate.format(new Date(`${e.date}T12:00:00`))}
                                        </Typography>
                                        <Typography sx={{ fontFamily: ds.font.board, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                                            {hhmm(e.heure_debut)}–{hhmm(e.heure_fin)}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {e.titre}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {e.cours?.code_cours} · {e.groupes.map((g) => g.nom_groupe).join(', ')}
                                        </Typography>
                                    </Box>
                                    {e.convocation ? (
                                        <Stack spacing={0.5} sx={{ alignItems: { sm: 'flex-end' } }}>
                                            <Typography variant="body2" sx={{ fontFamily: ds.font.board, fontWeight: 600 }}>
                                                {t('convocations.ecran.maConvocation', { salle: e.convocation.salle, place: e.convocation.place, heure: e.convocation.heure_convocation })}
                                            </Typography>
                                            <Button size="small" variant="outlined" startIcon={<Print fontSize="small" />} onClick={() => imprimerMa(e)} sx={{ minHeight: 44 }}>
                                                {t('convocations.ecran.imprimerMa')}
                                            </Button>
                                        </Stack>
                                    ) : (
                                        <Typography variant="body2" sx={{ fontFamily: ds.font.board, fontWeight: 600 }}>
                                            {mesSalles.filter(Boolean).join(' · ')}
                                        </Typography>
                                    )}
                                    {surveillant && <ImpressionsEpreuve examen={e} />}
                                </Stack>
                            );
                        })}
                    </Box>
                )}
            </Paper>
        </DashboardLayout>
    );
}
