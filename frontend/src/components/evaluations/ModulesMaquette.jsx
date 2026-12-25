// Édition des modules et de leurs épreuves, crédits et règles de rattrapage.
import { Button, Checkbox, FormControlLabel, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Champ, GroupeChamps } from './ChampsEvaluation';
import { nouvelleEpreuve, nouveauModule } from './modele';
import { formaterNombreEvaluation } from './nombres';

function Epreuve({ ligne, rang, changer, retirer, types }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const champ = (cle) => ({
    value: ligne[cle] ?? '',
    onChange: (e) => changer({ ...ligne, [cle]: e.target.value }),
  });
  const rattrapage = ligne.regle_rattrapage;
  const ancienType = ligne.libelle_type && !types?.some(({ id_type_epreuve }) =>
    String(id_type_epreuve) === String(ligne.id_type_epreuve));
  return <GroupeChamps titre={t('epreuveNumero', { numero: rang + 1 })}>
    <Champ cle="libelleEpreuve" {...champ('libelle')} required />
    {types && <>
      <Champ cle="typeEpreuve" select required {...champ('id_type_epreuve')}
        onChange={(e) => changer({ ...ligne, id_type_epreuve: e.target.value, libelle_type: null })}>
        <option value="" disabled>{t('choisir')}</option>
        {ancienType && <option value={ligne.id_type_epreuve}>{ligne.libelle_type}</option>}
        {types.map(({ id_type_epreuve, libelle }) => <option key={id_type_epreuve} value={id_type_epreuve}>{libelle}</option>)}
      </Champ>
      <Champ cle="dateNormale" type="date" required {...champ('date_epreuve')}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: '1000-01-01', max: '9999-12-31' } }} />
    </>}
    <Champ cle="bareme" {...champ('bareme')} required />
    <Champ cle="coefficient" {...champ('coefficient')} required />
    <FormControlLabel control={<Checkbox checked={ligne.obligatoire}
      onChange={(e) => changer({ ...ligne, obligatoire: e.target.checked })} />} label={t('obligatoire')} />
    <Champ cle="rattrapage" select value={rattrapage?.type ?? ''}
      onChange={(e) => {
        const type = e.target.value;
        changer({ ...ligne, date_rattrapage: type ? ligne.date_rattrapage : '',
          regle_rattrapage: type ? { type, ...(type === 'plafond' && { plafond: '' }) } : null });
      }}>
      <option value="">{t('sansRattrapage')}</option>
      {['remplacement', 'meilleure_note', 'plafond'].map((type) => <option key={type} value={type}>{t(type)}</option>)}
    </Champ>
    {rattrapage?.type === 'plafond' && <Champ cle="plafond" required value={rattrapage.plafond}
      onChange={(e) => changer({ ...ligne, regle_rattrapage: { ...rattrapage, plafond: e.target.value } })} />}
    {types && rattrapage && <Champ cle="dateSeconde" type="date" {...champ('date_rattrapage')}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: ligne.date_epreuve || '1000-01-01', max: '9999-12-31' } }} />}
    <Button onClick={retirer} disabled={!retirer} sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t('retirerEpreuve')}</Button>
  </GroupeChamps>;
}

export default function ModulesMaquette({ modules, cours, changer, compensation, unites, types }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const mettreAJour = (cle, ligne) => changer(modules.map((module) => module.cle === cle ? ligne : module));
  return <Stack spacing={2}>
    {modules.map((module, rang) => {
      const pris = new Set(modules.filter(({ cle }) => cle !== module.cle).map(({ id_cours }) => String(id_cours)));
      const champ = (cle) => ({
        value: module[cle],
        onChange: (e) => mettreAJour(module.cle, { ...module, [cle]: e.target.value }),
      });
      const changerEpreuves = (epreuves) => mettreAJour(module.cle, { ...module, epreuves });
      return <GroupeChamps key={module.cle} titre={t(unites ? 'matiereNumero' : 'moduleNumero', { numero: rang + 1 })}>
        {unites && <Champ cle="affecterUnite" select required value={module.unite ?? ''}
          onChange={(e) => mettreAJour(module.cle, { ...module, unite: e.target.value })}>
          <option value="" disabled>{t('choisir')}</option>
          {unites.map(({ cle, libelle }, index) => <option key={cle} value={cle}>
            {libelle || t('uniteNumero', { numero: index + 1 })}
          </option>)}
        </Champ>}
        <Champ cle="cours" select required value={String(module.id_cours)}
          onChange={(e) => {
            const choisi = cours.find(({ id_cours }) => String(id_cours) === e.target.value);
            mettreAJour(module.cle, {
              ...module, id_cours: e.target.value,
              epreuves: module.epreuves.map((epreuve) => ({
                ...epreuve, id_epreuve: undefined, libelle_type: null, id_type_epreuve: types?.some((type) =>
                  String(type.id_type_epreuve) === String(epreuve.id_type_epreuve)) ? epreuve.id_type_epreuve : '',
              })),
              coefficient: formaterNombreEvaluation(choisi?.coefficient, i18n.language, { saisie: true }),
              credits: formaterNombreEvaluation(choisi?.ects, i18n.language, { saisie: true }),
            });
          }}>
          <option value="">{t('choisir')}</option>
          {cours.filter(({ id_cours }) => !pris.has(String(id_cours))).map(({ id_cours, nom_cours }) =>
            <option key={id_cours} value={id_cours}>{nom_cours}</option>)}
        </Champ>
        <Champ cle="coefficient" {...champ('coefficient')} required />
        {!unites && <Champ cle="credits" {...champ('credits')} required />}
        {compensation && <FormControlLabel control={<Checkbox checked={Boolean(module.exclu)}
          onChange={(e) => mettreAJour(module.cle, { ...module, exclu: e.target.checked })} />} label={t('exclure')} />}
        {module.epreuves.map((epreuve, index) => <Epreuve key={epreuve.cle} ligne={epreuve} rang={index}
          types={unites ? types : null}
          changer={(ligne) => changerEpreuves(module.epreuves.map((item) => item.cle === epreuve.cle ? ligne : item))}
          retirer={module.epreuves.length > 1 ? () => changerEpreuves(module.epreuves.filter(({ cle }) => cle !== epreuve.cle)) : null} />)}
        <Button onClick={() => changerEpreuves([...module.epreuves, nouvelleEpreuve()])}
          sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t('ajouterEpreuve')}</Button>
        <Button onClick={() => changer(modules.filter(({ cle }) => cle !== module.cle))}
          disabled={modules.length < 2} sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t(unites ? 'retirerMatiere' : 'retirerModule')}</Button>
      </GroupeChamps>;
    })}
    <Button onClick={() => changer([...modules, nouveauModule()])} disabled={modules.length >= cours.length}
      sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t(unites ? 'ajouterMatiere' : 'ajouterModule')}</Button>
  </Stack>;
}
