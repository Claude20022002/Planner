// Relit les notes du seul mandat actif, puis gère la remise et la reprise de la saisie.
import { useCallback, useState } from 'react';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { aDroit } from '../../utils/droits';
import { ecrireEvaluation, listerEvaluations, mandat } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import EtatLecture from './EtatLecture';
import PaginationEvaluations from './PaginationEvaluations';
import RetourAction from './RetourAction';
import SaisieEtudiant from './SaisieEtudiant';
import { estInterruption } from './modele';
import { formaterNombreEvaluation } from './nombres';
import useActionEvaluation from './useActionEvaluation';

function Grille({ donnees, chemin, changerPage, relire, rendu, surRemis }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { user } = useAuth();
  const [suspension, signaler] = useState(false);
  const [enCours, changerEnCours] = useState(0);
  const [brouillons, changerBrouillons] = useState(() => new Set());
  const action = useActionEvaluation();
  const ouvert = donnees.etat === 'saisie_ouverte' && !rendu && !action.fait;
  const editable = ouvert && !suspension && !action.bloquee;
  const signalerBrouillon = (inscription, tentative, ouvert) => changerBrouillons((courants) => {
    const cle = inscription + ':' + tentative;
    const resultat = new Set(courants);
    if (ouvert) resultat.add(cle);
    else resultat.delete(cle);
    return resultat;
  });
  const remise = async () => {
    const confirmee = await action.executer(() => ecrireEvaluation(chemin + '/remise', { revision: donnees.revision }));
    if (confirmee) surRemis(donnees.revision);
  };
  return <Stack spacing={3}>
    <Typography component="h2" variant="h5"><bdi>{donnees.epreuve}</bdi></Typography>
    <Typography>{t('baremeValeur', { bareme: formaterNombreEvaluation(donnees.bareme, i18n.language) })}</Typography>
    {!donnees.inscriptions.length && <Typography role="status">{t('aucuneInscription')}</Typography>}
    {rendu && <Alert severity="info">{t('mandatRemis')}</Alert>}
    {donnees.inscriptions.map((ligne) => <SaisieEtudiant key={ligne.id_inscription_module} contexte={donnees} chemin={chemin}
      ligne={ligne} editable={editable} relire={relire}
      surBrouillon={signalerBrouillon} surEnCours={(delta) => changerEnCours((n) => n + delta)}
      signalerReprise={(erreur) => { if (estInterruption(erreur)) signaler(true); }} />)}
    <PaginationEvaluations donnees={donnees} changer={changerPage} bloquee={enCours > 0 || brouillons.size > 0} />
    {ouvert && aDroit(user, 'notes.remettre') && <Button variant="contained" disabled={!editable || enCours > 0 || brouillons.size > 0}
      onClick={remise} sx={{ alignSelf: 'start' }}>{t('remettreNotes')}</Button>}
    <RetourAction action={{ ...action, fait: action.fait && !rendu }} relire={relire} confirmation="mandatRemis" />
  </Stack>;
}

export default function SaisieMandat({ contexte, id }) {
  const [page, changerPage] = useState(1);
  const [remise, changerRemise] = useState(null);
  const chemin = mandat(contexte, id);
  const charger = useCallback((signal) => listerEvaluations(chemin + '/notes', page, signal), [chemin, page]);
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  return <Grille donnees={lecture.donnees} chemin={chemin} changerPage={changerPage} relire={lecture.relire}
    rendu={remise === lecture.donnees.revision} surRemis={changerRemise} />;
}
