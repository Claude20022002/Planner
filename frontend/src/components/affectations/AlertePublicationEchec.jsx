import { Alert, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/** Alerte qui reste si le mois publié n'a pas pu être mis à jour après la création d'une séance. */
export default function AlertePublicationEchec({ adresse, onFermer }) {
    const { t } = useTranslation();
    if (!adresse) return null;
    return (
        <Alert
            severity="warning"
            role="alert"
            aria-live="assertive"
            onClose={onFermer}
            closeText={t('publicationSeance.fermer')}
            sx={{ marginBlockEnd: 2 }}
            action={(
                <Button component={RouterLink} to={adresse} color="inherit" sx={{ minHeight: 44 }}>
                    {t('publicationSeance.publierChangements')}
                </Button>
            )}
        >
            {t('publicationSeance.echec')}
        </Alert>
    );
}
