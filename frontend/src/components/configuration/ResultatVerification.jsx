/**
 * Ce qu'une vérification de contraintes rend, sauf les refus (montrés sous leur champ ou leur ligne) :
 * avertissements, contradictions et contrôle de place, tous en avertissement, jamais en refus (réponse 14).
 * Partagé par l'assistant et l'aperçu. `verification` : la réponse de POST /contraintes/verifier.
 */
import { useTranslation } from 'react-i18next';
import { Alert, AlertTitle, Box, Stack } from '@mui/material';
import { texteDeLaContradiction, texteDuManque } from './contraintes';

export default function ResultatVerification({ verification, avecPeriode, phrasesEnPlus = [], phrasesParId = new Map(), noms }) {
    const { t, i18n } = useTranslation();
    if (!verification) return null;
    const avertissements = (verification.contraintes ?? []).flatMap((c) => c.avertissements ?? []);
    const contradictions = verification.contradictions ?? [];
    const place = verification.place;
    const o = { noms, phrasesEnPlus, phrasesParId, t, langue: i18n.language };
    return (
        <Stack spacing={1}>
            {avertissements.map((a, i) => (
                <Alert key={`a${i}`} severity="info">
                    {t(`configuration.regles.verification.${a.code}`, { defaultValue: a.message })}
                </Alert>
            ))}
            {contradictions.map((x, i) => (
                <Alert key={`c${i}`} severity="warning">
                    {texteDeLaContradiction(x, o)}
                </Alert>
            ))}
            {avecPeriode && Array.isArray(place) && place.length === 0 && <Alert severity="success">{t('configuration.regles.place.ok')}</Alert>}
            {Array.isArray(place) && place.length > 0 && (
                <Alert severity="warning">
                    <AlertTitle>{t('configuration.regles.place.titre')}</AlertTitle>
                    {place.map((m, i) => (
                        <Box key={i} sx={{ mb: 0.5 }}>
                            {texteDuManque(m, o)}
                        </Box>
                    ))}
                    <Box sx={{ mt: 0.5 }}>{t('configuration.regles.place.aide')}</Box>
                </Alert>
            )}
        </Stack>
    );
}
