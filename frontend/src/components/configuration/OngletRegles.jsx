/**
 * L'onglet « Règles de génération » (ADM-02c, MOT-13c), premier et par défaut : le profil de l'école,
 * affiché sans pouvoir le changer (réponse 11) ; la liste « Déjà pris en compte » ; les contraintes de
 * l'école et l'assistant qui en ajoute. Tout changement va au brouillon d'ADM-02b.
 */
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { TableSkeleton } from '../../design-system/components/PremiumSkeleton';
import AssistantContrainte from './AssistantContrainte';
import ListeContraintes from './ListeContraintes';
import ListeDuProfil from './ListeDuProfil';
import { composerPhrase } from './phrases';

export default function OngletRegles({ regles, configuration, cibles, brouillon, assistant, periode, onOuvrirReglages }) {
    const { t, i18n } = useTranslation();
    if (regles.erreur || configuration.erreur) {
        const recharger = () => Promise.all([regles.recharger(), configuration.recharger()]);
        return (
            <Alert
                severity="error"
                action={
                    <Button color="inherit" size="small" onClick={recharger}>
                        {t('common.retry')}
                    </Button>
                }
            >
                {t('common.errorLoad')}
            </Alert>
        );
    }
    if (regles.chargement || configuration.chargement) {
        return (
            <Box sx={{ p: 2 }} role="status" aria-label={t('configuration.onglets.regles')}>
                <TableSkeleton rows={6} />
            </Box>
        );
    }
    const { profil, contraintes } = regles.donnees;
    const code = profil.profil;
    const phrasesParId = new Map(contraintes.map((c) => [c.id_contrainte, composerPhrase(c, { noms: cibles.noms, t, langue: i18n.language })]));
    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h6" component="h2">
                    {t('configuration.regles.profil.titre', { profil: code ? t(`configuration.regles.profils.${code}`, { defaultValue: code }) : '—' })}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('configuration.regles.profil.aide')}
                </Typography>
            </Box>
            <ListeDuProfil
                regles={profil.regles}
                reglables={configuration.donnees.regles}
                reglages={configuration.donnees.reglages}
                choixBrouillon={brouillon.brouillon.regles}
                onChoisir={brouillon.choisir}
                onOuvrirReglages={onOuvrirReglages}
            />
            <ListeContraintes enVigueur={contraintes} brouillon={brouillon} noms={cibles.noms} onAjouter={assistant.ouvrir} />
            <AssistantContrainte modele={assistant} listes={cibles.listes} noms={cibles.noms} periode={periode} phrasesParId={phrasesParId} />
        </Stack>
    );
}
