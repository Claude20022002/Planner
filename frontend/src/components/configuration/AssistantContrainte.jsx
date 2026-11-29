/**
 * L'assistant « Ajouter une contrainte » (ADM-02c, MOT-13c) : un seul formulaire, de haut en bas :
 * modèle (six cartes), qui, quand ou combien, nature et insistance, la phrase composée en direct, la période
 * du contrôle de place, « Vérifier » (refus sous leur champ ; avertissements, contradictions, place), puis
 * « Ajouter au brouillon », permis seulement après une vérification sans refus (question 5).
 */
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormLabel, Paper, Radio, RadioGroup, Stack, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ChampsDuModele from './ChampsDuModele';
import ChoixCibles from './ChoixCibles';
import ChoixPeriode from './ChoixPeriode';
import ResultatVerification from './ResultatVerification';
import { naturesPossibles, refusParChamp } from './contraintes';
import { composerPhrase } from './phrases';
import { texteDuRefus } from './refus';

const titreId = 'titre-assistant-contrainte';
const M = 'configuration.regles';

function Section({ titre, children }) {
    return (
        <Box component="section">
            <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
                {titre}
            </Typography>
            {children}
        </Box>
    );
}

export default function AssistantContrainte({ modele: a, listes, noms, periode, phrasesParId }) {
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const plein = useMediaQuery(theme.breakpoints.down('sm'));
    const { contrainte: c, gabarit: g } = a;
    const verification = a.resultat;
    const refus = refusParChamp(verification?.contraintes?.[0]?.violations ?? [], g?.champs ?? []);
    const texteRefus = (cle) => (refus.get(cle) ?? []).map((v) => texteDuRefus(v, t, { champ: g?.champs.find((x) => x.cle === v.champ) })).join(' ') || null;
    const phrase = a.complete ? composerPhrase(c, { noms, t, langue: i18n.language }) : null;
    const natures = g ? naturesPossibles(g, c.parametres) : [];

    return (
        <Dialog open={a.ouvert} onClose={a.fermer} fullScreen={plein} maxWidth="md" fullWidth aria-labelledby={titreId}>
            <DialogTitle id={titreId}>{t(`${M}.assistant.titre`)}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={3}>
                    <Section titre={t(`${M}.assistant.modele`)}>
                        <RadioGroup aria-label={t(`${M}.assistant.modele`)} value={c?.gabarit ?? ''} onChange={(e) => a.choisirModele(e.target.value)} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                            {a.gabarits.map((m) => (
                                <Paper key={m.code} variant="outlined" sx={{ p: 1, borderColor: c?.gabarit === m.code ? 'primary.main' : 'divider' }}>
                                    <FormControlLabel
                                        value={m.code}
                                        control={<Radio size="small" />}
                                        sx={{ alignItems: 'flex-start', m: 0, width: '100%' }}
                                        label={
                                            <Box sx={{ pt: 0.75 }}>
                                                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                                    {t(`${M}.modeles.${m.code}.nom`, { defaultValue: m.nom })}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {t(`${M}.modeles.${m.code}.description`, { defaultValue: m.description })}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                    {t(`${M}.modeles.${m.code}.exemple`, { defaultValue: '' })}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                </Paper>
                            ))}
                        </RadioGroup>
                    </Section>
                    {g && (
                        <>
                            <Section titre={t(`${M}.assistant.qui`)}>
                                <ChoixCibles gabarit={g} contrainte={c} listes={listes} onChange={a.changer} texteRefus={texteRefus('cibles')} />
                            </Section>
                            <Section titre={t(`${M}.assistant.quand`)}>
                                <Stack spacing={1.5}>
                                    <ChampsDuModele gabarit={g} contrainte={c} listes={listes} onChange={a.changer} texteRefus={texteRefus} />
                                </Stack>
                            </Section>
                            {(g.natures.length > 1 || c.nature === 'souhait') && (
                                <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                                    {g.natures.length > 1 && (
                                        <FormControl>
                                            <FormLabel id="nature-contrainte">{t(`${M}.assistant.nature`)}</FormLabel>
                                            <RadioGroup aria-labelledby="nature-contrainte" value={c.nature} onChange={(e) => a.changer((x) => ({ ...x, nature: e.target.value, insistance: e.target.value === 'souhait' ? 'normal' : null }))}>
                                                {g.natures.map((n) => (
                                                    <FormControlLabel key={n} value={n} disabled={!natures.includes(n)} control={<Radio size="small" />} label={t(`${M}.natures.${n}`)} />
                                                ))}
                                            </RadioGroup>
                                        </FormControl>
                                    )}
                                    {c.nature === 'souhait' && (
                                        <FormControl>
                                            <FormLabel id="insistance-contrainte">{t(`${M}.assistant.insistance`)}</FormLabel>
                                            <RadioGroup row aria-labelledby="insistance-contrainte" value={c.insistance ?? 'normal'} onChange={(e) => a.changer((x) => ({ ...x, insistance: e.target.value }))}>
                                                {g.insistances.map((n) => (
                                                    <FormControlLabel key={n} value={n} control={<Radio size="small" />} label={t(`${M}.insistances.${n}`)} />
                                                ))}
                                            </RadioGroup>
                                        </FormControl>
                                    )}
                                </Stack>
                            )}
                            <Section titre={t(`${M}.assistant.phrase`)}>
                                <Typography variant="body1" role="status" sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                                    {phrase ?? t(`${M}.assistant.incomplete`)}
                                </Typography>
                            </Section>
                            <ChoixPeriode annees={listes?.annees} valeur={periode.id} onChange={periode.changer} />
                            {a.erreur && <Alert severity="error">{texteDuRefus(a.erreur, t)}</Alert>}
                            {texteRefus('general') && <Alert severity="error">{texteRefus('general')}</Alert>}
                            {verification && !refus.size && <Alert severity="success">{t(`${M}.assistant.verifie`)}</Alert>}
                            <ResultatVerification verification={verification} avecPeriode={verification?.avecPeriode} phrasesEnPlus={phrase ? [phrase] : []} phrasesParId={phrasesParId} noms={noms} />
                        </>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
                {g && !a.peutAjouter && a.complete && (
                    <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
                        {t(`${M}.assistant.aVerifier`)}
                    </Typography>
                )}
                <Button onClick={a.fermer}>{t(`${M}.assistant.fermer`)}</Button>
                <Button onClick={a.verifier} disabled={!a.complete || a.etat !== 'repos'} startIcon={a.etat === 'calcul' ? <CircularProgress size={16} aria-hidden="true" /> : null}>
                    {t(`${M}.assistant.verifier`)}
                </Button>
                <Button variant="contained" onClick={a.ajouter} disabled={!a.peutAjouter}>
                    {t(`${M}.assistant.ajouter`)}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
