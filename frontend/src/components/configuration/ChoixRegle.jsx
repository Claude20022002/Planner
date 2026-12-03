/**
 * Les quatre choix d'une règle réglable (réponse 12) : Coupée, Peu, Normal, Beaucoup, sans chiffre.
 * Seuls les choix que le serveur propose (`choix_possibles`) ; « Réglage particulier » se montre, sans se choisir.
 */
import { useTranslation } from 'react-i18next';
import { Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import StateChip from '../../design-system/components/StateChip';

export default function ChoixRegle({ regle, nom, choixBrouillon, onChoisir }) {
    const { t } = useTranslation();
    const valeur = choixBrouillon ?? regle.choix;
    return (
        <Stack spacing={0.75} sx={{ alignItems: 'flex-start' }}>
            {regle.choix === 'particulier' && !choixBrouillon && <StateChip tone="info">{t('configuration.choix.particulier')}</StateChip>}
            <ToggleButtonGroup
                exclusive
                size="small"
                value={valeur}
                onChange={(_, choix) => choix && onChoisir(regle.id, choix, regle.choix)}
                aria-label={`${t('configuration.choix.libelle')} · ${nom}`}
                sx={{ flexWrap: 'wrap' }}
            >
                {regle.choix_possibles.map((c) => (
                    <ToggleButton key={c} value={c} sx={{ textTransform: 'none', px: 1.5 }}>
                        {t(`configuration.choix.${c}`)}
                    </ToggleButton>
                ))}
            </ToggleButtonGroup>
        </Stack>
    );
}
