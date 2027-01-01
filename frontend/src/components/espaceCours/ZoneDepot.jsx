import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, ButtonBase, Typography } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { etatOuverture } from '../../utils/ouverture';
import { localeEcran } from '../../utils/dates';

// Mêmes types que la Bibliothèque accepte pour un document de classe (StoreClassDocumentRequest)
const ACCEPTES = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.odp,.ods,.txt,.csv,.zip,.png,.jpg,.jpeg,.webp';

/**
 * Zone de dépôt d'une section, ou de la classe vide : destination et mode avant le choix,
 * glisser-déposer ou clavier. « Garder en brouillon » reste un choix secondaire.
 */
export default function ZoneDepot({ section, titreVide, desactive, onDeposer }) {
  const { t, i18n } = useTranslation();
  const champ = useRef(null);
  const [survol, setSurvol] = useState(false);
  const [brouillon, setBrouillon] = useState(false);
  const titre = section?.titre ?? titreVide;
  const ouverture = section ? etatOuverture(section) : { etat: 'libre' };
  const jour = ouverture.date
    ? new Date(`${ouverture.date}T12:00:00`).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'long' })
    : null;

  const lancer = (liste) => {
    const fichiers = [...liste];
    if (!fichiers.length || desactive) return;
    onDeposer?.(fichiers, { brouillon, idSection: section?.id_section ?? null, titreSection: titre });
  };

  return (
    <Box sx={{ mt: 1 }}>
      <Typography variant="body2">{section ? t('depotSupports.destination', { section: titre }) : t('depotSupports.destinationVide')}</Typography>
      <Typography variant="body2" color="text.secondary">
        {brouillon ? t('depotSupports.brouillons') : t('depotSupports.publies')}
      </Typography>
      {section && !section.visible && <Typography variant="body2">{t('depotSupports.sectionMasquee')}</Typography>}
      {ouverture.etat === 'ferme' && <Typography variant="body2">{t('depotSupports.sectionFermee')}</Typography>}
      {ouverture.etat === 'programme' && <Typography variant="body2">{t('depotSupports.sectionProgrammee', { date: jour })}</Typography>}
      <ButtonBase
        disabled={desactive}
        onClick={() => champ.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!desactive) setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          lancer(e.dataTransfer?.files ?? []);
        }}
        aria-label={t('depotSupports.choisir')}
        sx={{
          width: '100%',
          mt: 1,
          py: 1.5,
          px: 2,
          gap: 1.5,
          minHeight: 44,
          justifyContent: 'flex-start',
          border: '1px dashed',
          borderColor: survol ? 'primary.main' : 'divider',
          bgcolor: survol ? 'action.hover' : 'transparent',
          borderRadius: 1,
          color: 'text.secondary',
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
        }}
      >
        <CloudUpload aria-hidden="true" />
        <Typography variant="body2">{t('depotSupports.consigne')}</Typography>
      </ButtonBase>
      <input
        ref={champ}
        type="file"
        multiple
        accept={ACCEPTES}
        hidden
        disabled={desactive}
        onChange={(e) => {
          lancer(e.target.files ?? []);
          e.target.value = '';
        }}
      />
      <Button
        type="button"
        disabled={desactive}
        onClick={() => setBrouillon((v) => !v)}
        sx={{ mt: 0.5, textTransform: 'none', minHeight: 44 }}
      >
        {brouillon ? t('depotSupports.publier') : t('depotSupports.garderBrouillon')}
      </Button>
    </Box>
  );
}
