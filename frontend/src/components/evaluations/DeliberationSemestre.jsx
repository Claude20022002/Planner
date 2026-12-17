// Présente les dossiers du jury et recueille une décision explicite par inscription.
import { useCallback, useState } from 'react';
import { Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ecrireEvaluation, lireEvaluation } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import { Champ, GroupeChamps, Valider } from './ChampsEvaluation';
import EtatLecture from './EtatLecture';
import LignesResultat from './LignesResultat';
import RetourAction from './RetourAction';
import { DECISIONS, decisionsCompletes, nomPersonne } from './modele';
import useActionEvaluation from './useActionEvaluation';

function Dossiers({ donnees, chemin, relire }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [choix, changer] = useState(() => Object.fromEntries(donnees.decisions.map(({ id_inscription, decision }) => [id_inscription, decision])));
  const action = useActionEvaluation();
  const decisions = decisionsCompletes(donnees.dossiers, choix);
  const modifiable = donnees.etat === 'remis';
  const soumettre = async (e) => {
    e.preventDefault();
    if (!decisions) return;
    const resultat = await action.executer(() => ecrireEvaluation(chemin, { revision: donnees.revision, decisions }));
    if (resultat) relire();
  };
  return <Stack component="form" spacing={2} onSubmit={soumettre}>
    <Typography component="h2" variant="h5">{t('deliberation')}</Typography>
    <Typography role="status">{t('dossiersIncomplets', { count: donnees.nombre_incomplets })}</Typography>
    {donnees.dossiers.map((dossier) => {
      const id = dossier.id_inscription;
      return <GroupeChamps key={id} titre={<bdi>{nomPersonne(dossier) || t('nomIndisponible')}</bdi>}>
        <LignesResultat resultat={dossier} alertes={dossier.alertes_seuil} />
        {modifiable ? <Champ cle="decision" select required value={choix[id] ?? ''} disabled={action.bloquee}
          onChange={(e) => changer({ ...choix, [id]: e.target.value })}>
          <option value="">{t('choisir')}</option>
          {DECISIONS.filter((decision) => dossier.etat !== 'incomplet' || decision === 'ajourne').map((decision) =>
            <option key={decision} value={decision}>{t('etat.' + decision)}</option>)}
        </Champ> : <Typography>{t('decisionValeur', { decision: t('etat.' + choix[id]) })}</Typography>}
      </GroupeChamps>;
    })}
    {modifiable && <Valider cle="validerDecisions" disabled={action.bloquee || !decisions} />}
    <RetourAction action={action} relire={relire} />
  </Stack>;
}

export default function DeliberationSemestre({ chemin, relire }) {
  const charger = useCallback((signal) => lireEvaluation(chemin + '/deliberation', signal), [chemin]);
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  return <Dossiers donnees={lecture.donnees} chemin={chemin + '/deliberation'} relire={relire} />;
}
