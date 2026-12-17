// Demande un motif avant d'ouvrir une révision de correction ou de saisie.
import { useState } from 'react';
import { Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ecrireEvaluation } from '../../services/evaluations';
import { Champ, GroupeChamps, Valider } from './ChampsEvaluation';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';

export default function MotifRevision({ chemin, commande, titre, revision, relire }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [motif, changer] = useState('');
  const action = useActionEvaluation();
  const soumettre = async (e) => {
    e.preventDefault();
    if (!motif.trim()) return;
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/' + commande, { revision, motif: motif.trim() }));
    if (resultat) relire();
  };
  return <Stack component="form" onSubmit={soumettre} spacing={2}>
    <GroupeChamps titre={t(titre)}>
      <Champ cle="motifRevision" required multiline minRows={2} value={motif} onChange={(e) => changer(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 2000 } }} />
      <Valider cle={titre} disabled={action.bloquee || !motif.trim()} />
      <RetourAction action={action} relire={relire} />
    </GroupeChamps>
  </Stack>;
}
