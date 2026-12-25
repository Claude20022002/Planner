// Édite une tentative sans stockage persistant et ne confirme qu'après la réponse du serveur.
import { useState } from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ecrireEvaluation } from '../../services/evaluations';
import { Champ, GroupeChamps, Valider } from './ChampsEvaluation';
import { corpsNote, ETATS_NOTE, notePourTentative } from './modele';
import { formaterNombreEvaluation } from './nombres';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';

function Tentative({ contexte, chemin, ligne, tentative, editable, relire, signalerReprise, surAccuse, surEnCours, surBrouillon }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const bareme = formaterNombreEvaluation(contexte.bareme, i18n.language);
  const origine = notePourTentative(ligne.notes, tentative);
  const [champs, changer] = useState(origine);
  const [brouillon, changerBrouillon] = useState(false);
  const [invalide, valider] = useState(false);
  const action = useActionEvaluation();
  const champ = (cle) => ({ value: champs[cle], onChange: (e) => {
    changer({ ...champs, [cle]: e.target.value });
    changerBrouillon(true);
    surBrouillon(ligne.id_inscription_module, tentative, true);
    valider(false);
  } });
  const soumettre = async (e) => {
    e.preventDefault();
    const body = corpsNote(champs, contexte.revision, tentative, contexte.bareme);
    if (!body) {
      valider(true);
      return;
    }
    surEnCours(1);
    try {
      const note = await action.executer(() => ecrireEvaluation(chemin + '/notes/' + ligne.id_inscription_module, body, 'PUT')
        .catch((erreur) => {
          signalerReprise(erreur);
          throw erreur;
        }));
      if (note) {
        surAccuse(note);
        changer(notePourTentative([note], tentative));
        changerBrouillon(false);
        surBrouillon(ligne.id_inscription_module, tentative, false);
      }
    } finally {
      surEnCours(-1);
    }
  };
  const annuler = () => {
    changer(origine);
    valider(false);
    changerBrouillon(false);
    surBrouillon(ligne.id_inscription_module, tentative, false);
  };
  const bloque = !editable || action.bloquee;
  return <Stack component="form" autoComplete="off" onSubmit={soumettre} spacing={2}>
    <GroupeChamps titre={t(tentative === 1 ? 'premiereTentative' : 'secondeTentative')}>
      <Champ cle="etatNote" select {...champ('etat')} disabled={bloque}>
        {ETATS_NOTE.map((etat) => <option key={etat} value={etat}>{t('etat.' + etat)}</option>)}
      </Champ>
      {champs.etat === 'note' && <Champ cle="valeurNote" {...champ('valeur')} error={invalide}
        helperText={t(invalide ? 'noteInvalide' : 'baremeValeur', { bareme })}
        disabled={bloque} required slotProps={{ htmlInput: { inputMode: 'decimal' } }} />}
      {champs.etat === 'absent' && <Champ cle="motifAbsence" {...champ('motif_absence')} disabled={bloque}
        slotProps={{ htmlInput: { maxLength: 80 } }} />}
      {brouillon && <Typography role="status">{t('noteNonEnregistree')}</Typography>}
      {editable && <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Valider cle="enregistrerNote" disabled={bloque || !brouillon} />
        {brouillon && <Button disabled={bloque} onClick={annuler}>{t('annulerSaisie')}</Button>}
      </Stack>}
      <RetourAction action={{ ...action, fait: action.fait && !brouillon }} relire={relire} confirmation="noteEnregistree" />
    </GroupeChamps>
  </Stack>;
}

export default function SaisieEtudiant({ ligne, ...props }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [notes, changerNotes] = useState(ligne.notes);
  const [seconde, changerSeconde] = useState(() => ligne.notes.some(({ tentative }) => tentative === 2));
  const surAccuse = (note) => changerNotes((anciennes) => [...anciennes.filter(({ tentative }) => tentative !== note.tentative), note]);
  return <Stack component="article" spacing={2}>
    <Typography component="h3" variant="h6"><bdi>{ligne.prenom} {ligne.nom}</bdi></Typography>
    <Tentative {...props} ligne={{ ...ligne, notes }} tentative={1} surAccuse={surAccuse} />
    {seconde ? <Tentative {...props} ligne={{ ...ligne, notes }} tentative={2} surAccuse={surAccuse} /> :
      props.editable && notes.some(({ tentative, etat }) => tentative === 1 && ['note', 'absent'].includes(etat)) &&
        <Button onClick={() => changerSeconde(true)} sx={{ alignSelf: 'start' }}>{t('ouvrirRattrapage')}</Button>}
  </Stack>;
}
