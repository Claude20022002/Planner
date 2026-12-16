// Charge et enregistre une version complète de la maquette avant l'ouverture de la saisie.
import { useCallback, useState } from 'react';
import { Alert, Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { coursAPI } from '../../services/api';
import { ecrireEvaluation, lireEvaluation } from '../../services/evaluations';
import useLecture from '../projets-filiere/useLecture';
import { Champ, GroupeChamps, Valider } from './ChampsEvaluation';
import EtatLecture from './EtatLecture';
import ModulesMaquette from './ModulesMaquette';
import { nouveauModule } from './modele';
import { decimalMaquette, formaterNombreEvaluation } from './nombres';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';

function FormulaireMaquette({ initiale, cours, chemin, contexte, surModifie, relire }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const saisie = (valeur) => formaterNombreEvaluation(valeur, i18n.language, { saisie: true });
  const [regles, changer] = useState(() => ({
    echelle: saisie(initiale?.echelle), seuil_module: saisie(initiale?.regles.seuil_module),
    active: initiale?.regles.compensation?.active ?? false,
    seuil: saisie(initiale?.regles.compensation?.seuil), plancher: saisie(initiale?.regles.compensation?.plancher),
  }));
  const [modules, changerModules] = useState(() => initiale?.modules.map((module) => ({
    ...module, cle: String(module.id_module), exclu: initiale.regles.compensation?.exclusions?.includes(module.id_cours),
    coefficient: saisie(module.coefficient), credits: saisie(module.credits),
    epreuves: module.epreuves.map((epreuve) => {
      const rattrapage = epreuve.regle_rattrapage;
      return {
        ...epreuve, cle: String(epreuve.id_epreuve), coefficient: saisie(epreuve.coefficient), bareme: saisie(epreuve.bareme),
        regle_rattrapage: rattrapage?.type === 'plafond' ? { ...rattrapage, plafond: saisie(rattrapage.plafond) } : rattrapage,
      };
    }),
  })) ?? [nouveauModule()]);
  const action = useActionEvaluation();
  const champ = (cle) => ({ value: regles[cle], onChange: (e) => changer({ ...regles, [cle]: e.target.value }) });
  const soumettre = async (e) => {
    e.preventDefault();
    const { echelle, seuil_module, active, seuil, plancher } = regles;
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/maquette', {
      revision: contexte.revision, echelle: decimalMaquette(echelle), regles: {
        seuil_module: decimalMaquette(seuil_module),
        compensation: { active, ...(active && {
          seuil: decimalMaquette(seuil), plancher: decimalMaquette(plancher),
          exclusions: modules.filter(({ exclu }) => exclu).map(({ id_cours }) => id_cours),
        }) },
      }, modules: modules.map(({ id_cours, coefficient, credits, epreuves }) => ({
        id_cours, coefficient: decimalMaquette(coefficient), credits: decimalMaquette(credits),
        epreuves: epreuves.map(({ libelle, bareme, coefficient: poids, obligatoire, regle_rattrapage }) => ({
          libelle, bareme: decimalMaquette(bareme), coefficient: decimalMaquette(poids), obligatoire,
          regle_rattrapage: regle_rattrapage?.type === 'plafond'
            ? { ...regle_rattrapage, plafond: decimalMaquette(regle_rattrapage.plafond) }
            : regle_rattrapage,
        })),
      })),
    }));
    if (resultat) surModifie();
  };
  if (!cours.length) return <Alert severity="info">{t('aucunCours')}</Alert>;
  return <Stack component="form" onSubmit={soumettre} spacing={2}>
    <GroupeChamps titre={t('reglesMaquette')}>
      <Champ cle="echelle" {...champ('echelle')} required />
      <Champ cle="seuilModule" {...champ('seuil_module')} required />
      <FormControlLabel control={<Checkbox checked={regles.active} onChange={(e) => changer({ ...regles, active: e.target.checked })} />}
        label={t('activerCompensation')} />
      {regles.active && <>
        <Champ cle="seuilCompensation" {...champ('seuil')} required />
        <Champ cle="plancher" {...champ('plancher')} required />
      </>}
    </GroupeChamps>
    <ModulesMaquette modules={modules} cours={cours} changer={changerModules} compensation={regles.active} />
    <Valider cle="enregistrerMaquette" disabled={action.bloquee} />
    <RetourAction action={action} relire={relire} />
  </Stack>;
}

export default function MaquetteSemestre({ chemin, contexte, surModifie, relireContexte }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const [edition, changerEdition] = useState(false);
  const [enregistre, changerEnregistre] = useState(false);
  const brouillon = contexte.etat === 'brouillon';
  const { id_filiere, niveau, semestre_cursus } = contexte;
  const charger = useCallback(async (signal) => {
    const maquette = await lireEvaluation(chemin + '/maquette', signal).catch((erreur) => {
      if (brouillon && erreur.status === 404) return null;
      throw erreur;
    });
    return { maquette, cours: brouillon ? await coursAPI.getTous({ id_filiere, niveau, semestre: semestre_cursus }, signal) : [] };
  }, [chemin, brouillon, id_filiere, niveau, semestre_cursus]);
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  const { maquette, cours } = lecture.donnees;
  return <Stack spacing={2}>
    {enregistre && <Typography role="status">{t('maquetteEnregistree')}</Typography>}
    {maquette && <GroupeChamps titre={t('versionMaquette', { version: maquette.version })}>
      {maquette.modules.map((module) => <Stack key={module.id_module} spacing={0.5}>
        <Typography component="h3" variant="subtitle1"><bdi>{module.libelle}</bdi></Typography>
        <Typography>{t('resumeModule', {
          coefficient: formaterNombreEvaluation(module.coefficient, i18n.language),
          credits: formaterNombreEvaluation(module.credits, i18n.language),
        })}</Typography>
        {maquette.regles.compensation?.exclusions?.includes(module.id_cours) && <Typography>{t('exclu')}</Typography>}
        {module.epreuves.map((epreuve) => <Typography key={epreuve.id_epreuve}>
          <bdi>{epreuve.libelle}</bdi>{' · '}{t('baremeValeur', { bareme: formaterNombreEvaluation(epreuve.bareme, i18n.language) })}
        </Typography>)}
      </Stack>)}
    </GroupeChamps>}
    {brouillon && !edition && maquette && <Button onClick={() => changerEdition(true)} sx={{ alignSelf: 'start' }}>{t('modifierMaquette')}</Button>}
    {brouillon && (!maquette || edition) && <FormulaireMaquette initiale={maquette} cours={cours} chemin={chemin} contexte={contexte}
      relire={relireContexte} surModifie={() => {
        changerEnregistre(true);
        changerEdition(false);
        lecture.relire();
        surModifie();
      }} />}
  </Stack>;
}
