/**
 * La liste « Déjà pris en compte » (ADM-02c, MOT-13 § 4.3) : chaque règle du profil que le calcul tient,
 * avec son nom, sa phrase, son état (et pourquoi elle est sans effet), et ce que l'école peut en faire :
 * rien (fixée), un des quatre choix, « Se règle dans Réglages » (plafonds), « Réglée par chaque enseignant » (vœux).
 */
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Paper, Stack, Typography } from '@mui/material';
import StateChip from '../../design-system/components/StateChip';
import ChoixRegle from './ChoixRegle';
import { nomDeRegle, phraseDeRegle, raisonDe, sorteDeRegle, TEINTE_ETAT } from './regles';

function LigneRegle({ regle, sorte, reglable, choixBrouillon, onChoisir, onOuvrirReglages }) {
    const { t } = useTranslation();
    const nom = nomDeRegle(regle, t);
    const raison = raisonDe(regle, t);
    return (
        <Box
            component="li"
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(260px, 1fr) minmax(280px, 1fr)' },
                gap: { xs: 1, md: 3 },
                alignItems: 'start',
                px: { xs: 1.5, md: 2 },
                py: 1.5,
                borderTop: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <Typography variant="subtitle1" component="h4" sx={{ fontWeight: 600 }}>
                        {nom}
                    </Typography>
                    <StateChip tone={TEINTE_ETAT[regle.etat]}>{t(`configuration.regles.etat.${regle.etat}`)}</StateChip>
                    {choixBrouillon && <StateChip tone="warning">{t('configuration.dansBrouillon')}</StateChip>}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {phraseDeRegle(regle, t)}
                </Typography>
                {raison && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {raison}
                    </Typography>
                )}
            </Box>
            <Box>
                {sorte === 'reglable' && <ChoixRegle regle={reglable} nom={nom} choixBrouillon={choixBrouillon} onChoisir={onChoisir} />}
                {sorte === 'fixee' && <StateChip tone="neutral">{t('configuration.regles.sorte.fixee')}</StateChip>}
                {sorte === 'valeur' && (
                    <Link component="button" type="button" variant="body2" onClick={onOuvrirReglages}>
                        {t('configuration.regles.sorte.valeur')}
                    </Link>
                )}
                {sorte === 'enseignant' && (
                    <Typography variant="body2">
                        {t('configuration.regles.sorte.enseignant')} ·{' '}
                        <Link component={RouterLink} to="/gestion/enseignants">
                            {t('configuration.regles.sorte.voirEnseignants')}
                        </Link>
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default function ListeDuProfil({ regles, reglables = [], reglages = [], choixBrouillon = {}, onChoisir, onOuvrirReglages }) {
    const { t } = useTranslation();
    const parId = new Map(reglables.map((r) => [r.id, r]));
    const listes = { idsReglables: new Set(parId.keys()), idsReglages: new Set(reglages.map((r) => r.id)) };
    return (
        <Box component="section" aria-labelledby="titre-deja-pris">
            <Typography variant="h6" component="h3" id="titre-deja-pris">
                {t('configuration.regles.liste.titre')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {t('configuration.regles.liste.intro')}
            </Typography>
            <Paper component="ul" sx={{ m: 0, p: 0, listStyle: 'none', border: '1px solid', borderColor: 'divider', '& > :first-of-type': { borderTop: 0 } }}>
                {regles.map((r) => (
                    <LigneRegle
                        key={r.id}
                        regle={r}
                        sorte={sorteDeRegle(r, listes)}
                        reglable={parId.get(r.id)}
                        choixBrouillon={choixBrouillon[r.id]}
                        onChoisir={onChoisir}
                        onOuvrirReglages={onOuvrirReglages}
                    />
                ))}
            </Paper>
        </Box>
    );
}
