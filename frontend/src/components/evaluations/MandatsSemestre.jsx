// Consultation, attribution et retrait des mandats du semestre.
import { useCallback, useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ecrireEvaluation, lireEvaluation } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import { Champ, GroupeChamps, Valider } from './ChampsEvaluation';
import EtatLecture from './EtatLecture';
import ListeEvaluations from './ListeEvaluations';
import RetourAction from './RetourAction';
import { dateLocale, nomPersonne } from './modele';
import ChoixCandidat from './ChoixCandidat';
import useActionEvaluation from './useActionEvaluation';

function FormulaireMandat({ chemin, contexte, groupes, surModifie, relireContexte }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [valeurs, changer] = useState({ id_groupe: '', id_epreuve: '', termine_le: '' });
  const [correcteur, choisirCorrecteur] = useState(null);
  const charger = useCallback((signal) => lireEvaluation(chemin + '/maquette', signal), [chemin]);
  const lecture = useLecture(groupes.length ? charger : null);
  const action = useActionEvaluation();
  if (!groupes.length) return <Alert severity="info">{t('aucunGroupeMandatable')}</Alert>;
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  const maquette = lecture.donnees;
  const groupeChoisi = groupes.find(({ id_groupe }) => String(id_groupe) === valeurs.id_groupe);
  const epreuvesPermises = new Set(groupeChoisi?.id_epreuves ?? []);
  const champ = (cle) => ({ value: valeurs[cle], onChange: (e) => changer({ ...valeurs, [cle]: e.target.value }) });
  const soumettre = async (e) => {
    e.preventDefault();
    if (!correcteur || !epreuvesPermises.has(Number(valeurs.id_epreuve))) return;
    const { termine_le, ...ids } = valeurs;
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/mandats', {
      ...ids, id_user: correcteur.id_user, termine_le: new Date(termine_le).toISOString(), revision: contexte.revision,
    }));
    if (resultat) surModifie();
  };
  return <Stack component="form" onSubmit={soumettre} spacing={2}>
    <GroupeChamps titre={t('attribuerMandat')}>
      <ChoixCandidat chemin={chemin} usage="mandat" valeur={correcteur} changer={choisirCorrecteur} disabled={action.bloquee} />
      <Champ cle="groupe" select value={valeurs.id_groupe} required
        onChange={(e) => changer({ ...valeurs, id_groupe: e.target.value, id_epreuve: '' })}>
        <option value="">{t('choisir')}</option>
        {groupes.map(({ id_groupe, nom_groupe }) => <option key={id_groupe} value={id_groupe}>{nom_groupe}</option>)}
      </Champ>
      <Champ cle="epreuve" select {...champ('id_epreuve')} disabled={!groupeChoisi} required>
        <option value="">{t('choisir')}</option>
        {maquette.modules.map((module) => {
          const epreuves = module.epreuves.filter(({ id_epreuve }) => epreuvesPermises.has(id_epreuve));
          return epreuves.length > 0 && <optgroup key={module.id_module} label={module.libelle}>
            {epreuves.map((epreuve) => <option key={epreuve.id_epreuve} value={epreuve.id_epreuve}>{epreuve.libelle}</option>)}
          </optgroup>;
        })}
      </Champ>
      <Champ cle="finMandat" type="datetime-local" {...champ('termine_le')} required slotProps={{ inputLabel: { shrink: true } }} />
      <Valider cle="attribuerMandat" disabled={action.bloquee || !correcteur || !valeurs.id_epreuve} />
      <RetourAction action={action} relire={relireContexte} />
    </GroupeChamps>
  </Stack>;
}

export default function MandatsSemestre({ chemin, contexte, gerer, relireContexte }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [version, changer] = useState(0);
  const action = useActionEvaluation();
  const relire = () => changer((v) => v + 1);
  const retirer = async (id) => {
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/mandats/' + id + '/retrait', { revision: contexte.revision }));
    if (resultat) relire();
  };
  return <Stack spacing={2}>
    <Typography component="h2" variant="h5">{t('mandats')}</Typography>
    <ListeEvaluations key={version} chemin={chemin + '/mandats'} champ="mandats" vide="aucunMandat" rendre={(ligne, donnees) =>
      <Box component="li" key={ligne.id_mandat}>
        <Typography><bdi>{nomPersonne(ligne) || t('nomIndisponible')}</bdi>{' · '}<bdi>{ligne.epreuve?.libelle}</bdi>{' · '}
          <bdi>{ligne.nom_groupe ?? t('groupeNumero', { numero: ligne.id_groupe })}</bdi>
        </Typography>
        <Typography variant="body2">{t('finMandatDate', { date: dateLocale(ligne.termine_le, i18n.language) })}</Typography>
        {gerer && donnees.groupes_mandatables && Date.parse(ligne.termine_le) > Date.now() && <Button disabled={action.bloquee}
          onClick={() => retirer(ligne.id_mandat)}>{t('retirerMandat')}</Button>}
      </Box>} suite={({ groupes_mandatables }) => gerer && groupes_mandatables &&
        <FormulaireMandat chemin={chemin} contexte={contexte} groupes={groupes_mandatables} surModifie={relire} relireContexte={relireContexte} />} />
    <RetourAction action={action} relire={relireContexte} />
  </Stack>;
}
