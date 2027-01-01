/**
 * Nature du travail d'un devoir publié, côté enseignant (COU-19) : les formats d'une copie, puis « Accepter tous les formats ».
 * On ne revient pas en arrière, donc l'action se confirme. Un devoir sans nature ne montre rien.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@mui/material';
import { NATURE_AUTRE } from '../../../../shared/devoirs/natures.js';
import { useConfirmation } from '../../contexts/ConfirmationContext';
import { useToast } from '../../contexts/ToastContext';
import { devoirsFichierAPI } from '../../services/devoirsFichier';

export default function NaturePubliee({ idDevoir, nature, onFait }) {
  const { t } = useTranslation();
  const toast = useToast();
  const confirmer = useConfirmation();
  const [envoi, setEnvoi] = useState(false);
  if (!nature) return null;

  const accepter = async () => {
    const oui = await confirmer({
      titre: t('natureDevoir.confirmer'),
      message: t('natureDevoir.effet', { formats: t(`natureDevoir.formats.${NATURE_AUTRE}`), nature: t(`natureDevoir.natures.${nature}`) }),
      libelle: t('natureDevoir.accepter'),
    });
    if (!oui) return;
    setEnvoi(true);
    try {
      await devoirsFichierAPI.accepterTousFormats(idDevoir);
      toast.success(t('natureDevoir.ouverts'));
      onFait();
    } catch {
      toast.error(t('natureDevoir.nonConfirme'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <>
      <Typography variant="h6" component="h2">{t('natureDevoir.titre')}</Typography>
      <Typography>{t(`natureDevoir.natures.${nature}`)}</Typography>
      <Typography variant="body2">{t('natureDevoir.formatsAcceptes', { formats: t(`natureDevoir.formats.${nature}`) })}</Typography>
      <Button variant="outlined" sx={{ minHeight: 44, justifySelf: 'start' }} disabled={envoi} onClick={accepter}>{t('natureDevoir.accepter')}</Button>
    </>
  );
}
