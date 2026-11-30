/**
 * Les contraintes dans l'aperçu (ADM-02c) : la période du contrôle de place (modifiable, réponse 14), les
 * contraintes ajoutées avec leur phrase et leurs refus sous la ligne, les retirées, puis avertissements,
 * contradictions et manques de place. Rien ici n'empêche « Appliquer » : seul `peut_appliquer` le fait.
 */
import { useTranslation } from 'react-i18next';
import { Box, Stack, Typography } from '@mui/material';
import ChoixPeriode from './ChoixPeriode';
import ResultatVerification from './ResultatVerification';
import { composerPhrase } from './phrases';
import { texteDuRefus } from './refus';

export default function ApercuContraintes({ resultat, ajoutees = [], retirer = [], enVigueur = [], noms, annees, periode }) {
    const { t, i18n } = useTranslation();
    if (!ajoutees.length && !retirer.length) return null;
    const phrase = (c) => composerPhrase(c, { noms, t, langue: i18n.language });
    const phrasesEnPlus = ajoutees.map(phrase);
    const parId = new Map(enVigueur.map((c) => [c.id_contrainte, c]));
    const phrasesParId = new Map(enVigueur.map((c) => [c.id_contrainte, phrase(c)]));
    const violations = resultat?.violations ?? [];
    const refusDe = (i) => violations.filter((v) => v.contrainte === i);
    return (
        <Stack spacing={1.5} sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1.5 }}>
            {ajoutees.length > 0 && <ChoixPeriode annees={annees} valeur={periode.id} onChange={periode.changer} />}
            {phrasesEnPlus.map((p, i) => (
                <Box key={`a${i}`}>
                    <Typography variant="body2">{t('configuration.apercu.ajoutee', { phrase: p })}</Typography>
                    {refusDe(i).map((v, j) => (
                        <Typography key={j} variant="caption" color="error" sx={{ display: 'block' }}>
                            {texteDuRefus(v, t)}
                        </Typography>
                    ))}
                </Box>
            ))}
            {retirer.map((id) => (
                <Box key={`r${id}`}>
                    <Typography variant="body2">{t('configuration.apercu.retiree', { phrase: parId.has(id) ? phrasesParId.get(id) : (resultat?.retirees ?? []).find((r) => r.id_contrainte === id)?.phrase ?? `#${id}` })}</Typography>
                    {violations
                        .filter((v) => v.retrait === id)
                        .map((v, j) => (
                            <Typography key={j} variant="caption" color="error" sx={{ display: 'block' }}>
                                {texteDuRefus(v, t)}
                            </Typography>
                        ))}
                </Box>
            ))}
            <ResultatVerification verification={resultat?.contraintes} avecPeriode={Boolean(periode.id)} phrasesEnPlus={phrasesEnPlus} phrasesParId={phrasesParId} noms={noms} />
        </Stack>
    );
}
