// Saisie et réordonnancement au clavier des modules d'un semestre.
import { Button, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Champ, GroupeChamps } from './ChampsEvaluation';
import { deplacerUnite, nouvelleUnite } from './unitesMaquette.js';

export default function UnitesMaquette({ unites, matieres, changer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  return <GroupeChamps titre={t('titreUnites')}>
    {unites.map((unite, rang) => {
      const champ = (cle) => ({
        value: unite[cle],
        onChange: (e) => changer(unites.map((ligne) => ligne === unite ? { ...ligne, [cle]: e.target.value } : ligne)),
      });
      const occupe = matieres.some((matiere) => matiere.unite === unite.cle);
      const titre = t('uniteNumero', { numero: rang + 1 });
      return <GroupeChamps key={unite.cle} titre={titre}>
        <Champ cle="libelleUnite" {...champ('libelle')} required slotProps={{ htmlInput: { maxLength: 255 } }} />
        <Champ cle="credits" {...champ('credits')} required />
        <Champ cle="coefficient" {...champ('coefficient')} required />
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
          {[[-1, 'monterUnite'], [1, 'descendreUnite']].map(([decalage, cle]) => <Button key={cle}
            aria-label={t(cle, { module: unite.libelle || titre })} sx={{ minBlockSize: 44 }}
            aria-disabled={!unites[rang + decalage]}
            onClick={() => changer(deplacerUnite(unites, rang, decalage))}>{t(cle, { module: unite.libelle || titre })}</Button>)}
          <Button disabled={occupe} onClick={() => changer(unites.filter((ligne) => ligne !== unite))}
            sx={{ minBlockSize: 44 }}>{t('retirerUnite')}</Button>
        </Stack>
        {occupe && <small>{t('reaffecterMatieres')}</small>}
      </GroupeChamps>;
    })}
    <Button onClick={() => changer([...unites, nouvelleUnite()])}
      sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t('ajouterUnite')}</Button>
  </GroupeChamps>;
}
