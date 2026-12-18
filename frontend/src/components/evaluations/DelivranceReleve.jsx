// Délivre le relevé du semestre publié pour la ligne d'effectif et permet son impression.
import { useState } from 'react';
import { Alert, Button, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { delivrerReleveAcademique } from '../../services/evaluations';
import { imprimerDocument } from '../../pages/DocumentsPdf';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';

export default function DelivranceReleve({ contexte, etudiant, relire }) {
  const { t, i18n } = useTranslation();
  const [document, garder] = useState(null);
  const [impression, imprimerEtat] = useState('repos');
  const action = useActionEvaluation();
  const delivrer = async () => {
    const resultat = await action.executer(() => delivrerReleveAcademique({
      id_etudiant: etudiant,
      id_contexte: contexte.id_contexte,
      id_publication: contexte.id_publication_active,
    }));
    if (resultat) garder(resultat);
  };
  const imprimer = async () => {
    imprimerEtat('attente');
    try {
      const labels = ['module', 'moduleMatiere', 'moyenne', 'credits', 'total', 'decision', 'valide', 'non_valide', 'ajourne', 'semestre'];
      await imprimerDocument(document, {
        code: t('documents.impression.code'),
        delivreLe: t('documents.impression.delivreLe'),
        signature: t('documents.impression.signature'),
        langue: i18n.language,
        direction: i18n.dir(),
        releve: Object.fromEntries(labels.map((cle) => [cle, t('evaluations.releve.' + cle)])),
      });
      imprimerEtat('repos');
    } catch {
      imprimerEtat('erreur');
    }
  };
  return <Stack spacing={1} sx={{ alignItems: 'start', paddingBlock: 1 }}>
    {document ?
      <Button variant="outlined" onClick={imprimer} disabled={impression === 'attente'}>{t('evaluations.releve.imprimer')}</Button> :
      <Button variant="outlined" onClick={delivrer} disabled={action.bloquee}>{t('evaluations.releve.delivrer')}</Button>}
    <RetourAction action={action} relire={relire} confirmation="releve.delivre" />
    {impression === 'erreur' && <Alert severity="warning">{t('documents.delivrance.fenetreBloquee')}</Alert>}
  </Stack>;
}
