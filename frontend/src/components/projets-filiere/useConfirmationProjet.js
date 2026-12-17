// Fournit au dialogue commun les libellés traduits et la couleur de l'action du projet.
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function useConfirmationProjet() {
  const { t } = useTranslation();
  const [demande, setDemande] = useState(null);
  const reponse = useRef(null);
  const fermer = (choix) => {
    reponse.current?.(choix);
    reponse.current = null;
    setDemande(null);
  };
  const confirmer = (options) => new Promise((resoudre) => {
    reponse.current?.(false);
    reponse.current = resoudre;
    setDemande(options);
  });
  return [confirmer, {
    open: Boolean(demande), title: demande?.titre, message: demande?.message,
    confirmLabel: demande?.libelle, confirmColor: demande?.destructif ? 'error' : 'primary',
    cancelLabel: t('projetsFiliere.annuler'), onCancel: () => fermer(false), onConfirm: () => fermer(true),
  }];
}
