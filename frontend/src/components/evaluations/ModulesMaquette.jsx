// Édition des modules et de leurs épreuves, crédits et règles de rattrapage.
import { Button, Checkbox, FormControlLabel, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Champ, GroupeChamps } from './ChampsEvaluation';
import { nouvelleEpreuve, nouveauModule } from './modele';
import { formaterNombreEvaluation } from './nombres';

function Epreuve({ ligne, rang, changer, retirer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const champ = (cle) => ({
    value: ligne[cle],
    onChange: (e) => changer({ ...ligne, [cle]: e.target.value }),
  });
  const rattrapage = ligne.regle_rattrapage;
  return <GroupeChamps titre={t('epreuveNumero', { numero: rang + 1 })}>
    <Champ cle="libelleEpreuve" {...champ('libelle')} required />
    <Champ cle="bareme" {...champ('bareme')} required />
    <Champ cle="coefficient" {...champ('coefficient')} required />
    <FormControlLabel control={<Checkbox checked={ligne.obligatoire}
      onChange={(e) => changer({ ...ligne, obligatoire: e.target.checked })} />} label={t('obligatoire')} />
    <Champ cle="rattrapage" select value={rattrapage?.type ?? ''}
      onChange={(e) => {
        const type = e.target.value;
        changer({ ...ligne, regle_rattrapage: type ? { type, ...(type === 'plafond' && { plafond: '' }) } : null });
      }}>
      <option value="">{t('sansRattrapage')}</option>
      {['remplacement', 'meilleure_note', 'plafond'].map((type) => <option key={type} value={type}>{t(type)}</option>)}
    </Champ>
    {rattrapage?.type === 'plafond' && <Champ cle="plafond" required value={rattrapage.plafond}
      onChange={(e) => changer({ ...ligne, regle_rattrapage: { ...rattrapage, plafond: e.target.value } })} />}
    <Button onClick={retirer} disabled={!retirer} sx={{ alignSelf: 'start' }}>{t('retirerEpreuve')}</Button>
  </GroupeChamps>;
}

export default function ModulesMaquette({ modules, cours, changer, compensation }) {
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
      return <GroupeChamps key={module.cle} titre={t('moduleNumero', { numero: rang + 1 })}>
        <Champ cle="cours" select required value={String(module.id_cours)}
          onChange={(e) => {
            const choisi = cours.find(({ id_cours }) => String(id_cours) === e.target.value);
            mettreAJour(module.cle, {
              ...module, id_cours: e.target.value,
              coefficient: formaterNombreEvaluation(choisi?.coefficient, i18n.language, { saisie: true }),
              credits: formaterNombreEvaluation(choisi?.ects, i18n.language, { saisie: true }),
            });
          }}>
          <option value="">{t('choisir')}</option>
          {cours.filter(({ id_cours }) => !pris.has(String(id_cours))).map(({ id_cours, nom_cours }) =>
            <option key={id_cours} value={id_cours}>{nom_cours}</option>)}
        </Champ>
        <Champ cle="coefficient" {...champ('coefficient')} required />
        <Champ cle="credits" {...champ('credits')} required />
        {compensation && <FormControlLabel control={<Checkbox checked={Boolean(module.exclu)}
          onChange={(e) => mettreAJour(module.cle, { ...module, exclu: e.target.checked })} />} label={t('exclure')} />}
        {module.epreuves.map((epreuve, index) => <Epreuve key={epreuve.cle} ligne={epreuve} rang={index}
          changer={(ligne) => changerEpreuves(module.epreuves.map((item) => item.cle === epreuve.cle ? ligne : item))}
          retirer={module.epreuves.length > 1 ? () => changerEpreuves(module.epreuves.filter(({ cle }) => cle !== epreuve.cle)) : null} />)}
        <Button onClick={() => changerEpreuves([...module.epreuves, nouvelleEpreuve()])} sx={{ alignSelf: 'start' }}>{t('ajouterEpreuve')}</Button>
        <Button onClick={() => changer(modules.filter(({ cle }) => cle !== module.cle))}
          disabled={modules.length < 2} sx={{ alignSelf: 'start' }}>{t('retirerModule')}</Button>
      </GroupeChamps>;
    })}
    <Button onClick={() => changer([...modules, nouveauModule()])} disabled={modules.length >= cours.length}
      sx={{ alignSelf: 'start' }}>{t('ajouterModule')}</Button>
  </Stack>;
}
