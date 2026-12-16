// Paramètres de direction pour initialiser et tenir le catalogue des types d'épreuve de l'école.
import { useState } from 'react';
import { Alert, Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ecrireEvaluation, lireEvaluation } from '../services/evaluations';
import useLecture from '../components/projets-filiere/useLecture';
import { Champ, GroupeChamps, Valider } from '../components/evaluations/ChampsEvaluation';
import EcranEvaluations from '../components/evaluations/EcranEvaluations';
import EtatLecture from '../components/evaluations/EtatLecture';
import { CODES_INITIAUX, nouveauCodeType } from '../components/evaluations/catalogue';

const chemin = '/types-epreuve';
const charger = (signal) => lireEvaluation(chemin, signal);

function ChampsType({ type, changer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  return <>
    <Champ cle="libelleType" value={type.libelle} required
      slotProps={{ htmlInput: { maxLength: 255 } }}
      onChange={(e) => changer({ ...type, libelle: e.target.value })} />
    <Champ cle="ordreType" type="number" value={type.ordre} required
      slotProps={{ htmlInput: { min: 0, max: 4294967295, step: 1 } }}
      onChange={(e) => changer({ ...type, ordre: e.target.value })} />
    <FormControlLabel label={t('typeActif')} control={<Checkbox checked={type.actif}
      onChange={(e) => changer({ ...type, actif: e.target.checked })} />} />
  </>;
}

function Catalogue({ initial }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [types, changerTypes] = useState(initial);
  const [proposition, changerProposition] = useState(() => CODES_INITIAUX.map((code, ordre) => ({
    code, ordre, actif: true, libelle: t('typesInitiaux.' + code),
  })));
  const [edition, changerEdition] = useState(null);
  const [etat, changerEtat] = useState('');
  const debut = (type) => { changerEdition(type); changerEtat(''); };
  const corps = (type) => ({ ...type, libelle: type.libelle.trim(), ordre: Number(type.ordre) });
  const enregistrer = async (e) => {
    e.preventDefault();
    changerEtat('enregistrement');
    try {
      if (!types.length) {
        const catalogue = await ecrireEvaluation(chemin + '/initialisation', { types: proposition.map(corps) });
        changerTypes(catalogue.types);
      } else {
        const { id_type_epreuve: id, ...type } = corps(edition);
        const code = type.code ?? nouveauCodeType(type.libelle, types);
        const enregistre = await ecrireEvaluation(id ? chemin + '/' + id : chemin, { ...type, code }, id ? 'PUT' : 'POST');
        const suivants = [...types.filter((courant) => courant.id_type_epreuve !== id), enregistre];
        changerTypes(suivants.sort((a, b) => a.ordre - b.ordre || a.id_type_epreuve - b.id_type_epreuve));
      }
      changerEdition(null);
      changerEtat('catalogueEnregistre');
    } catch (erreur) {
      changerEtat(erreur.status === 409 ? 'typeEnConflit' : erreur.status === 400 ? 'typeACorriger' : 'echecEcriture');
    }
  };
  const attente = etat === 'enregistrement';
  return <Stack spacing={2}>
    {!types.length ? <Stack component="form" spacing={2} onSubmit={enregistrer}>
      <Typography>{t('typesAConfirmer')}</Typography>
      {proposition.map((type, rang) => <GroupeChamps key={type.code} titre={t('typeNumero', { numero: rang + 1 })}>
        <ChampsType type={type} changer={(suivant) => changerProposition(proposition.map((ligne) =>
          ligne.code === type.code ? suivant : ligne))} />
      </GroupeChamps>)}
      <Valider cle="confirmerCatalogue" disabled={attente} />
    </Stack> : <>
      <Stack component="ul" spacing={1} sx={{ margin: 0, paddingInlineStart: 2 }}>
        {types.map((type) => <li key={type.id_type_epreuve}>
          <Typography component="span"><bdi>{type.libelle}</bdi>{' · '}{t(type.actif ? 'typeActif' : 'typeInactif')}</Typography>
          <Button onClick={() => debut(type)} disabled={Boolean(edition)}
            aria-label={t('modifierCeType', { type: type.libelle })} sx={{ minBlockSize: 44 }}>{t('modifierType')}</Button>
        </li>)}
      </Stack>
      {edition ? <Stack component="form" spacing={2} onSubmit={enregistrer}>
        <GroupeChamps titre={t(edition.id_type_epreuve ? 'modifierType' : 'ajouterType')}>
          <ChampsType type={edition} changer={changerEdition} />
        </GroupeChamps>
        <Stack direction="row" spacing={1}>
          <Valider cle="enregistrerType" disabled={attente} />
          <Button disabled={attente} onClick={() => debut(null)} sx={{ minBlockSize: 44 }}>{t('annulerEdition')}</Button>
        </Stack>
      </Stack> : <Button onClick={() => debut({ libelle: '', ordre: types.at(-1).ordre + 1, actif: true })}
        sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t('ajouterType')}</Button>}
    </>}
    {etat && (attente || etat === 'catalogueEnregistre'
      ? <Typography role="status">{t(etat)}</Typography> : <Alert severity="error">{t(etat)}</Alert>)}
  </Stack>;
}

export default function EvaluationsParametres() {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const lecture = useLecture(charger);
  return <EcranEvaluations>
    <Typography component="h1" variant="h5">{t('titreParametres')}</Typography>
    <Typography component="h2" variant="h6">{t('titreCatalogue')}</Typography>
    {lecture.donnees ? <Catalogue initial={lecture.donnees.types} /> : <EtatLecture lecture={lecture} />}
  </EcranEvaluations>;
}
