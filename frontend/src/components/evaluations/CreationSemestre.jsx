// Création du contexte avec l'année, la période et la filière du référentiel.
import { useCallback, useState } from 'react';
import { Alert, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { calendrierAPI, filiereAPI } from '../../services/api';
import { ecrireEvaluation } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import { Champ, GroupeChamps, Valider } from './ChampsEvaluation';
import EtatLecture from './EtatLecture';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';

export default function CreationSemestre({ ouvrir, relire }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [champs, changer] = useState({ id_annee: '', id_periode: '', id_filiere: '', niveau: '', semestre_cursus: '' });
  const charger = useCallback(async (signal) => {
    const [annees, filieres] = await Promise.all([calendrierAPI.getAnnees(signal), filiereAPI.getTous({}, signal)]);
    return { annees, filieres };
  }, []);
  const lecture = useLecture(charger);
  const action = useActionEvaluation();
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  const { annees, filieres } = lecture.donnees;
  const periodes = annees.find(({ id_annee }) => String(id_annee) === champs.id_annee)?.periodes ?? [];
  const champ = (nom) => ({
    value: champs[nom],
    onChange: (e) => changer({ ...champs, [nom]: e.target.value, ...(nom === 'id_annee' && { id_periode: '' }) }),
  });
  const soumettre = async (e) => {
    e.preventDefault();
    const resultat = await action.executer(() => ecrireEvaluation('/contextes', champs));
    if (resultat) ouvrir(resultat.id_contexte);
  };
  return <Stack component="form" onSubmit={soumettre} spacing={2}>
    <GroupeChamps titre={t('creerSemestre')}>
      <Champ cle="annee" select {...champ('id_annee')} required>
        <option value="">{t('choisir')}</option>
        {annees.map(({ id_annee, libelle }) => <option key={id_annee} value={id_annee}>{libelle}</option>)}
      </Champ>
      <Champ cle="periode" select {...champ('id_periode')} required disabled={!champs.id_annee}>
        <option value="">{t('choisir')}</option>
        {periodes.map(({ id_periode, code, libelle }) => <option key={id_periode} value={id_periode}>{libelle || code}</option>)}
      </Champ>
      {champs.id_annee && !periodes.length && <Alert severity="info">{t('aucunePeriode')}</Alert>}
      <Champ cle="filiere" select {...champ('id_filiere')} required>
        <option value="">{t('choisir')}</option>
        {filieres.map(({ id_filiere, nom_filiere }) => <option key={id_filiere} value={id_filiere}>{nom_filiere}</option>)}
      </Champ>
      <Champ cle="niveau" {...champ('niveau')} required />
      <Champ cle="semestre" {...champ('semestre_cursus')} required />
      <Valider cle="creerSemestre" disabled={action.bloquee} />
    </GroupeChamps>
    <RetourAction action={action} relire={relire} />
  </Stack>;
}
