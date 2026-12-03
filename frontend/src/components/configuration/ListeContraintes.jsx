/**
 * Les contraintes de l'école (ADM-02c) : celles en vigueur aujourd'hui, avec leur phrase composée dans la
 * langue de la personne, « Retirer » (au brouillon) et « Garder » ; puis celles ajoutées au brouillon.
 * Une contrainte d'une version à venir n'est pas ici : l'historique la montre (limite écrite dans le module).
 */
import { useTranslation } from 'react-i18next';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { Add } from '@mui/icons-material';
import EmptyState from '../../design-system/components/EmptyState';
import StateChip from '../../design-system/components/StateChip';
import { composerPhrase } from './phrases';

function Ligne({ phrase, contrainte, pastilles, action }) {
    const { t } = useTranslation();
    const nature = contrainte.nature === 'impossible' ? t('configuration.regles.contraintes.obligatoire') : t('configuration.regles.contraintes.souhait', { insistance: t(`configuration.regles.insistances.${contrainte.insistance}`) });
    return (
        <Box component="li" sx={{ px: { xs: 1.5, md: 2 }, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body1">{phrase}</Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
                <StateChip tone={contrainte.nature === 'impossible' ? 'danger' : 'info'}>{nature}</StateChip>
                {pastilles}
                <Box sx={{ flex: 1 }} />
                {action}
            </Stack>
        </Box>
    );
}

export default function ListeContraintes({ enVigueur = [], brouillon, noms, onAjouter }) {
    const { t, i18n } = useTranslation();
    const phrase = (c) => composerPhrase(c, { noms, t, langue: i18n.language });
    const { contraintes: ajoutees, retirer } = brouillon.brouillon;
    const vide = !enVigueur.length && !ajoutees.length;
    return (
        <Box component="section" aria-labelledby="titre-contraintes-ecole">
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 1 }}>
                <Box>
                    <Typography variant="h6" component="h3" id="titre-contraintes-ecole">
                        {t('configuration.regles.contraintes.titre')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {t('configuration.regles.contraintes.intro')}
                    </Typography>
                </Box>
                <Button variant="outlined" startIcon={<Add />} onClick={onAjouter} sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}>
                    {t('configuration.regles.contraintes.ajouter')}
                </Button>
            </Stack>
            {vide ? (
                <EmptyState title={t('configuration.regles.contraintes.vide.titre')} description={t('configuration.regles.contraintes.vide.description')} />
            ) : (
                <Paper component="ul" sx={{ m: 0, p: 0, listStyle: 'none', border: '1px solid', borderColor: 'divider', '& > :first-of-type': { borderTop: 0 } }}>
                    {enVigueur.map((c) => {
                        const retiree = retirer.includes(c.id_contrainte);
                        return (
                            <Ligne
                                key={`v${c.id_contrainte}`}
                                phrase={phrase(c)}
                                contrainte={c}
                                pastilles={
                                    <>
                                        {retiree && <StateChip tone="warning">{t('configuration.regles.contraintes.retireeBrouillon')}</StateChip>}
                                        {c.tenue_par_le_calcul === false && <StateChip tone="neutral">{t('configuration.regles.contraintes.pasTenue')}</StateChip>}
                                        {(c.avertissements ?? []).map((a) => (
                                            <StateChip key={a.code} tone="info">
                                                {t(`configuration.regles.verification.${a.code}`, { defaultValue: a.message })}
                                            </StateChip>
                                        ))}
                                    </>
                                }
                                action={
                                    <Button size="small" color={retiree ? 'primary' : 'warning'} onClick={() => (retiree ? brouillon.garderEnVigueur(c.id_contrainte) : brouillon.retirerEnVigueur(c.id_contrainte))}>
                                        {t(retiree ? 'configuration.regles.contraintes.garder' : 'configuration.regles.contraintes.retirer')}
                                    </Button>
                                }
                            />
                        );
                    })}
                    {ajoutees.map((c) => (
                        <Ligne
                            key={`a${c.cle}`}
                            phrase={phrase(c)}
                            contrainte={c}
                            pastilles={<StateChip tone="warning">{t('configuration.regles.contraintes.ajouteeBrouillon')}</StateChip>}
                            action={
                                <Button size="small" onClick={() => brouillon.enleverContrainte(c.cle)}>
                                    {t('configuration.regles.contraintes.retirerDuBrouillon')}
                                </Button>
                            }
                        />
                    ))}
                </Paper>
            )}
        </Box>
    );
}
