// Vérifie les capacités du membre, gère les désignations et publie la révision délibérée.
import { useCallback, useState } from 'react';
import { Alert, Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { aDroit } from '../../utils/droits';
import { ecrireEvaluation, listerEvaluations } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import { GroupeChamps, Valider } from './ChampsEvaluation';
import DeliberationSemestre from './DeliberationSemestre';
import EtatLecture from './EtatLecture';
import MotifRevision from './MotifRevision';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';
import ChoixCandidat from './ChoixCandidat';
import { nomPersonne } from './modele';

async function lireMembres(chemin, signal) {
  const membres = [];
  let page = 1;
  let donnees;
  do {
    donnees = await listerEvaluations(chemin + '/jury', page, signal);
    membres.push(...donnees.membres);
    page += 1;
  } while (donnees.page * donnees.limite < donnees.total);
  return membres;
}

function Designations({ membres, chemin, revision, relire, relireContexte }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [champs, changer] = useState({ peut_deliberer: false, peut_publier: false });
  const [personne, choisir] = useState(null);
  const action = useActionEvaluation();
  const appliquer = async (suffixe, body) => {
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/jury' + suffixe, { revision, ...body }));
    if (resultat) relire();
  };
  return <GroupeChamps titre={t('membresJury')}>
    {!membres.length && <Typography>{t('aucunMembre')}</Typography>}
    {membres.map((membre) => <Stack key={membre.id_membre} alignItems="start">
      <Typography><bdi>{nomPersonne(membre) || t('nomIndisponible')}</bdi></Typography>
      {membre.peut_deliberer && <Typography variant="body2">{t('peutDeliberer')}</Typography>}
      {membre.peut_publier && <Typography variant="body2">{t('peutPublier')}</Typography>}
      <Button disabled={action.bloquee} onClick={() => appliquer('/' + membre.id_membre + '/retrait', {})}>{t('retirerMembre')}</Button>
    </Stack>)}
    <Stack component="form" spacing={2} onSubmit={(e) => {
      e.preventDefault();
      if (personne) appliquer('', { ...champs, id_user: personne.id_user });
    }}>
      <ChoixCandidat chemin={chemin} usage="jury" valeur={personne} changer={choisir} disabled={action.bloquee} />
      <FormControlLabel label={t('peutDeliberer')} control={<Checkbox checked={champs.peut_deliberer}
        onChange={(e) => changer({ ...champs, peut_deliberer: e.target.checked })} />} />
      <FormControlLabel label={t('peutPublier')} control={<Checkbox checked={champs.peut_publier}
        onChange={(e) => changer({ ...champs, peut_publier: e.target.checked })} />} />
      <Valider cle="designerMembre" disabled={action.bloquee || !personne || (!champs.peut_deliberer && !champs.peut_publier)} />
    </Stack>
    <RetourAction action={action} relire={relireContexte} />
  </GroupeChamps>;
}

function Publication({ chemin, revision, relire: relireContexte }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [confirmation, changer] = useState(false);
  const action = useActionEvaluation();
  const publier = async () => {
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/publication', { revision }));
    if (resultat) relireContexte();
  };
  return <GroupeChamps titre={t('publication')}>
    <FormControlLabel control={<Checkbox checked={confirmation} onChange={(e) => changer(e.target.checked)} />}
      label={t('confirmerPublication')} />
    <Button variant="contained" disabled={!confirmation || action.bloquee} onClick={publier}
      sx={{ alignSelf: 'start' }}>{t('publierSemestre')}</Button>
    <RetourAction action={action} relire={relireContexte} />
  </GroupeChamps>;
}

export default function JurySemestre({ chemin, contexte, compte, relire }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const charger = useCallback((signal) => lireMembres(chemin, signal), [chemin]);
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  const maintenant = Date.now();
  const membres = lecture.donnees.filter(({ commence_le, termine_le }) =>
    Date.parse(commence_le) <= maintenant && (!termine_le || Date.parse(termine_le) > maintenant));
  const membre = membres.find(({ id_user }) => String(id_user) === String(compte.id_user));
  const designer = aDroit(compte, 'notes.jury.designer');
  const deliberer = membre?.peut_deliberer && aDroit(compte, 'notes.jury.deliberer');
  const publier = membre?.peut_publier && aDroit(compte, 'notes.jury.publier');
  const etapeJury = ['remis', 'delibere'].includes(contexte.etat);
  return <Stack spacing={3}>
    {!membre && <Alert severity="info">{t('jurySansMandat')}</Alert>}
    {designer && <Designations membres={membres} chemin={chemin} revision={contexte.revision} relire={lecture.relire} relireContexte={relire} />}
    {etapeJury && deliberer && <>
      <DeliberationSemestre chemin={chemin} relire={relire} />
      <MotifRevision chemin={chemin} commande="reouverture" titre="rouvrirSaisie" revision={contexte.revision} relire={relire} />
    </>}
    {contexte.etat === 'delibere' && publier && <Publication chemin={chemin} revision={contexte.revision} relire={relire} />}
    {contexte.etat === 'publie' && <Typography role="status">{t('semestrePublie')}</Typography>}
    {membre && !etapeJury && contexte.etat !== 'publie' && <Typography>{t('juryAttente')}</Typography>}
  </Stack>;
}
