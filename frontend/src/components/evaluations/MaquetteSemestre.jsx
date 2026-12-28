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
import UnitesMaquette from './UnitesMaquette.jsx';
import { dateCivileLocale } from './notesEtudiant';
import { formaterUnites, metadonneesEpreuve, nouvelleUnite } from './unitesMaquette.js';
import { nouveauModule } from './modele';
import { decimalMaquette, formaterNombreEvaluation } from './nombres';
import RetourAction from './RetourAction';
import useActionEvaluation from './useActionEvaluation';

function FormulaireMaquette({ initiale, cours, chemin, contexte, types, surModifie, relire, annuler }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const saisie = (valeur) => formaterNombreEvaluation(valeur, i18n.language, { saisie: true });
  const [regles, changer] = useState(() => ({
    echelle: saisie(initiale?.echelle), seuil_module: saisie(initiale?.regles.seuil_module),
    seuil_unite: saisie(initiale?.regles.seuil_unite),
    active: initiale?.regles.compensation?.active ?? false,
    seuil: saisie(initiale?.regles.compensation?.seuil), plancher: saisie(initiale?.regles.compensation?.plancher),
  }));
  const [modeUnites, choisirMode] = useState(Boolean(initiale?.mode_unites));
  const [unites, changerUnites] = useState(() => initiale?.unites?.map((unite) => ({
    ...unite, cle: String(unite.id_unite), credits: saisie(unite.credits), coefficient: saisie(unite.coefficient),
  })) ?? [nouvelleUnite()]);
  const [erreurUnites, signalerUnites] = useState(false);
  const [modules, changerModules] = useState(() => initiale?.modules.map((module) => ({
    ...module, cle: String(module.id_module), exclu: initiale.regles.compensation?.exclusions?.includes(module.id_cours),
    unite: module.id_unite == null ? '' : String(module.id_unite),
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
    const structure = modeUnites ? formaterUnites(unites, modules) : null;
    signalerUnites(modeUnites && !structure);
    if (modeUnites && !structure) return;
    const { echelle, seuil_module, seuil_unite, active, seuil, plancher } = regles;
    const resultat = await action.executer(() => ecrireEvaluation(chemin + '/maquette', {
      ...(structure && { mode_unites: true, unites: structure.unites }),
      revision: contexte.revision, echelle: decimalMaquette(echelle), regles: {
        seuil_module: decimalMaquette(seuil_module),
        ...(structure && { seuil_unite: decimalMaquette(seuil_unite) }),
        compensation: { active, ...(active && {
          seuil: decimalMaquette(seuil), plancher: decimalMaquette(plancher),
          exclusions: modules.filter(({ exclu }) => exclu).map(({ id_cours }) => id_cours),
        }) },
      }, modules: modules.map(({ id_cours, coefficient, credits, unite, epreuves }) => ({
        id_cours, coefficient: decimalMaquette(coefficient),
        ...(structure ? { ref_unite: structure.references.get(unite) } : { credits: decimalMaquette(credits) }),
        epreuves: epreuves.map((epreuve) => {
          const { libelle, bareme, coefficient: poids, obligatoire, regle_rattrapage } = epreuve;
          return {
            libelle, bareme: decimalMaquette(bareme), coefficient: decimalMaquette(poids), obligatoire,
            ...(structure && metadonneesEpreuve(epreuve)),
            regle_rattrapage: regle_rattrapage?.type === 'plafond'
              ? { ...regle_rattrapage, plafond: decimalMaquette(regle_rattrapage.plafond) }
              : regle_rattrapage,
          };
        }),
      })),
    }));
    if (resultat) surModifie();
  };
  if (!cours.length) return <Alert severity="info">{t('aucunCours')}</Alert>;
  return <Stack component="form" onSubmit={soumettre} spacing={2}>
    <FormControlLabel label={t('modeUnites')} control={<Checkbox
      checked={modeUnites} disabled={Boolean(initiale?.mode_unites)}
      onChange={(e) => { choisirMode(e.target.checked); signalerUnites(false); }} />} />
    <GroupeChamps titre={t('reglesMaquette')}>
      <Champ cle="echelle" {...champ('echelle')} required />
      <Champ cle={modeUnites ? 'seuilMatiere' : 'seuilModule'} {...champ('seuil_module')} required />
      {modeUnites && <Champ cle="seuilUnite" {...champ('seuil_unite')} required />}
      <FormControlLabel control={<Checkbox checked={regles.active} onChange={(e) => changer({ ...regles, active: e.target.checked })} />}
        label={t('activerCompensation')} />
      {regles.active && <>
        <Champ cle="seuilCompensation" {...champ('seuil')} required />
        <Champ cle="plancher" {...champ('plancher')} required />
      </>}
    </GroupeChamps>
    {modeUnites && <>
      {!types.length && <Alert severity="info">{t('typesNecessaires')}</Alert>}
      {erreurUnites && !formaterUnites(unites, modules) && <Alert severity="error">{t('unitesSansMatieres')}</Alert>}
      <UnitesMaquette unites={unites} matieres={modules} changer={changerUnites} />
    </>}
    <ModulesMaquette modules={modules} cours={cours} changer={changerModules} compensation={regles.active}
      unites={modeUnites ? unites : null} types={types} />
    <Valider cle="enregistrerMaquette" disabled={action.bloquee} />
    {annuler && <Button sx={{ alignSelf: 'start', minBlockSize: 44 }} onClick={annuler}>{t('annulerEdition')}</Button>}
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
    if (!brouillon) return { maquette, cours: [], types: [] };
    const [cours, { types }] = await Promise.all([
      coursAPI.getTous({ id_filiere, niveau, semestre: semestre_cursus }, signal),
      lireEvaluation(chemin + '/types-epreuve', signal),
    ]);
    return { maquette, cours, types };
  }, [chemin, brouillon, id_filiere, niveau, semestre_cursus]);
  const lecture = useLecture(charger);
  if (!lecture.donnees) return <EtatLecture lecture={lecture} />;
  const { maquette, cours, types } = lecture.donnees;
  return <Stack spacing={2}>
    {enregistre && <Typography role="status">{t('maquetteEnregistree')}</Typography>}
    {maquette && <GroupeChamps titre={t('versionMaquette', { version: maquette.version })}>
      {maquette.unites?.map((unite) => <Stack key={unite.id_unite}>
        <Typography variant="subtitle1"><bdi>{unite.libelle}</bdi></Typography>
        <Typography>{t('resumeModule', {
          coefficient: formaterNombreEvaluation(unite.coefficient, i18n.language),
          credits: formaterNombreEvaluation(unite.credits, i18n.language),
        })}</Typography>
      </Stack>)}
      {maquette.modules.map((module) => <Stack key={module.id_module} spacing={0.5}>
        <Typography component="h3" variant="subtitle1"><bdi>{module.libelle}</bdi></Typography>
        {maquette.mode_unites && <Typography><bdi>{maquette.unites.find(({ id_unite }) => id_unite === module.id_unite)?.libelle}</bdi></Typography>}
        <Typography>{t(maquette.mode_unites ? 'resumeMatiere' : 'resumeModule', {
          coefficient: formaterNombreEvaluation(module.coefficient, i18n.language),
          credits: formaterNombreEvaluation(module.credits, i18n.language),
        })}</Typography>
        {maquette.regles.compensation?.exclusions?.includes(module.id_cours) && <Typography>{t('exclu')}</Typography>}
        {module.epreuves.map((epreuve) => <Typography key={epreuve.id_epreuve}>
          <bdi>{epreuve.libelle}</bdi>{' · '}{t('baremeValeur', { bareme: formaterNombreEvaluation(epreuve.bareme, i18n.language) })}
          {epreuve.libelle_type && <> {' · '}<bdi>{epreuve.libelle_type}</bdi>{' · '}{t('dateExamen', {
            date: dateCivileLocale(epreuve.date_epreuve, i18n.language),
          })}</>}
        </Typography>)}
      </Stack>)}
    </GroupeChamps>}
    {brouillon && !edition && maquette && <Button onClick={() => changerEdition(true)} sx={{ alignSelf: 'start' }}>{t('modifierMaquette')}</Button>}
    {brouillon && (!maquette || edition) && <FormulaireMaquette initiale={maquette} cours={cours} chemin={chemin} contexte={contexte}
      types={types} annuler={edition ? () => changerEdition(false) : null}
      relire={relireContexte} surModifie={() => {
        changerEnregistre(true);
        changerEdition(false);
        lecture.relire();
        surModifie();
      }} />}
  </Stack>;
}
