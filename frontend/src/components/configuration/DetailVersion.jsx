/**
 * Le détail d'une version, déplié dans l'historique : ses réglages (nom traduit pour les cinq de
 * l'école, sinon celui du catalogue) et ses contraintes ajoutées ou retirées. ADM-02c : la phrase est
 * composée dans la langue de la personne ; une règle se dit par son nom et son choix (`choix`, réponse 4).
 */
import { useTranslation } from 'react-i18next';
import { Box, CircularProgress, Typography } from '@mui/material';
import { cleTexte, valeurLisible } from './reglages';
import { composerPhrase } from './phrases';
import { nomDeRegle } from './regles';

export default function DetailVersion({ detail, reglages = [], noms }) {
    const { t, i18n } = useTranslation();
    const phrase = (c) => composerPhrase(c, { noms, t, langue: i18n.language });
    if (detail === 'chargement') return <CircularProgress size={18} aria-label={t('configuration.historique.voirDetail')} />;
    const parId = new Map(reglages.map((r) => [r.id, r]));
    const valeur = (l) => {
        if (l.choix) return t(`configuration.choix.${l.choix}`);
        if (l.retiree) return t('configuration.historique.valeurDepart');
        if (parId.has(l.cle)) return valeurLisible(parId.get(l.cle), l.valeur, t);
        return typeof l.valeur === 'object' ? JSON.stringify(l.valeur) : String(l.valeur);
    };
    return (
        <Box component="ul" sx={{ m: 0, mt: 1, paddingInlineStart: 2.5 }}>
            {detail.reglages.map((l, i) => (
                <Typography component="li" variant="body2" key={`r${i}`}>
                    {l.choix ? nomDeRegle({ id: l.cle, nom: l.nom }, t) : t(`configuration.reglages.${cleTexte(l.cle)}.nom`, { defaultValue: l.nom })} : {valeur(l)}
                </Typography>
            ))}
            {detail.contraintes.map((c) => (
                <Typography component="li" variant="body2" key={`a${c.id_contrainte}`}>
                    {t('configuration.historique.ajoutee', { phrase: phrase(c) })}
                </Typography>
            ))}
            {detail.retraits.map((c) => (
                <Typography component="li" variant="body2" key={`d${c.id_contrainte}`}>
                    {t('configuration.historique.retiree', { phrase: phrase(c) })}
                </Typography>
            ))}
        </Box>
    );
}
