// Édition des jalons du brouillon, en dates civiles de l'année choisie.
import { useRef, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ChampProjet } from './ChampsProjet';

export default function JalonsProjet({ jalons, annee, changer, erreurs, soumission }) {
  const { t } = useTranslation();
  const numero = useRef(0);
  const [touches, setTouches] = useState({});
  const modifier = (cle, champ, valeur) => changer(jalons.map((j) => j.cle === cle ? { ...j, [champ]: valeur } : j));
  const ajouter = () => {
    numero.current += 1;
    changer([...jalons, { cle: `nouveau-${numero.current}`, titre: '', description: '', date_jalon: '' }]);
  };
  const champ = (jalon, nom, cle) => ({
    nom,
    value: jalon[cle] ?? '',
    message: (soumission || touches[`${jalon.cle}-${cle}`]) && erreurs[jalon.cle]?.[cle],
    onChange: (e) => modifier(jalon.cle, cle, e.target.value),
    onBlur: () => setTouches((avant) => ({ ...avant, [`${jalon.cle}-${cle}`]: true })),
  });

  return <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0, minInlineSize: 0 }}>
    <Typography component="legend" variant="h6">{t('projetsFiliere.jalons')}</Typography>
    {jalons.map((jalon, index) => <Stack key={jalon.cle} component="fieldset" spacing={2}
      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 2, m: 0, minInlineSize: 0 }}>
      <Typography component="legend">{t('projetsFiliere.jalonNumero', { numero: index + 1 })}</Typography>
      <ChampProjet {...champ(jalon, 'titreJalon', 'titre')} bornes={{ maxLength: 255 }} required />
      <ChampProjet {...champ(jalon, 'consigne', 'description')} multiline minRows={2} />
      <ChampProjet {...champ(jalon, 'dateJalon', 'date_jalon')} type="date"
        bornes={{ min: annee?.date_debut, max: annee?.date_fin }} required />
      <Box><Button type="button" sx={{ minBlockSize: 44 }} onClick={() => changer(jalons.filter((j) => j.cle !== jalon.cle))}>
        {t('projetsFiliere.retirerJalon', { numero: index + 1 })}
      </Button></Box>
    </Stack>)}
    <Box><Button type="button" variant="outlined" sx={{ minBlockSize: 44 }} onClick={ajouter}>{t('projetsFiliere.ajouterJalon')}</Button></Box>
  </Stack>;
}
