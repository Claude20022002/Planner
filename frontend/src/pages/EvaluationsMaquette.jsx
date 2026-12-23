// Écran du responsable pédagogique pour la maquette, les mandats et l'état de la saisie.
import { useState } from 'react';
import { Button, Stack } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { aDroit } from '../utils/droits';
import { ecrireEvaluation, semestre } from '../services/evaluations';
import CreationSemestre from '../components/evaluations/CreationSemestre';
import DetailSemestre from '../components/evaluations/DetailSemestre';
import EcranEvaluations from '../components/evaluations/EcranEvaluations';
import ListeSemestres from '../components/evaluations/ListeSemestres';
import MaquetteSemestre from '../components/evaluations/MaquetteSemestre';
import MandatsSemestre from '../components/evaluations/MandatsSemestre';
import RetourAction from '../components/evaluations/RetourAction';
import useActionEvaluation from '../components/evaluations/useActionEvaluation';

const RACINE = '/evaluations/maquette';

function GestionMaquette({ contexte, relire }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { user } = useAuth();
  const [version, changer] = useState(0);
  const action = useActionEvaluation();
  const chemin = semestre(contexte.id_contexte);
  const changerEtat = async (commande) => {
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/' + commande, { revision: contexte.revision }));
    if (resultat) relire();
  };
  return <Stack spacing={3}>
    <MaquetteSemestre chemin={chemin} contexte={contexte} surModifie={() => changer((v) => v + 1)} relireContexte={relire} />
    <MandatsSemestre key={version} chemin={chemin} contexte={contexte} gerer={aDroit(user, 'notes.mandats.gerer')} relireContexte={relire} />
    {contexte.etat === 'brouillon' && aDroit(user, 'notes.saisie.ouvrir') && <Button variant="contained"
      onClick={() => changerEtat('ouvrir')} disabled={action.bloquee} sx={{ alignSelf: 'start' }}>{t('ouvrirSaisie')}</Button>}
    {contexte.etat === 'saisie_ouverte' && aDroit(user, 'notes.saisie.verrouiller') && <Button variant="contained"
      onClick={() => changerEtat('verrouiller')} disabled={action.bloquee} sx={{ alignSelf: 'start' }}>{t('verrouillerSaisie')}</Button>}
    <RetourAction action={action} relire={relire} />
  </Stack>;
}

export default function EvaluationsMaquette() {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { id } = useParams();
  const ouvrir = useNavigate();
  const [creer, changer] = useState(false);
  const [revisionListe, changerRevision] = useState(0);
  return <EcranEvaluations titre="titreMaquette" retour={id ? RACINE : null}>
    {id ? <DetailSemestre key={id} id={id} rendre={(contexte, relire) => <GestionMaquette contexte={contexte} relire={relire} />} /> : <>
      <Button variant="contained" sx={{ alignSelf: 'start' }} onClick={() => changer(!creer)} aria-expanded={creer}>{t(creer ? 'fermerCreation' : 'creerSemestre')}</Button>
      {creer && <CreationSemestre ouvrir={(numero) => ouvrir(RACINE + '/' + numero)} relire={() => {
        changer(false);
        changerRevision((v) => v + 1);
      }} />}
      <ListeSemestres racine={RACINE} key={revisionListe} />
    </>}
  </EcranEvaluations>;
}
