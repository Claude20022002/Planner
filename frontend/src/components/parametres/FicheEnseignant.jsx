/** Carte Paramètres : l'enseignant remplit la fiche que ses étudiants lisent (MOB-22). */
import { useEffect, useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { TITRES_ENSEIGNANT } from '../../../../shared/titresEnseignant.js';
import { ecrireMaFiche, lireMaFiche } from '../../services/ficheEnseignantApi';
import ApercuFiche from './ApercuFiche';
import CvFiche from './CvFiche.jsx';
import { LIMITES, cleErreurFiche, corpsEnvoi, depuisServeur, ficheVide } from './ficheEnseignant.js';

const champSx = { minHeight: 44 };

export default function FicheEnseignant({ user }) {
  const { t } = useTranslation();
  const [valeurs, setValeurs] = useState(ficheVide);
  const [cv, setCv] = useState(null);
  const [etat, setEtat] = useState('chargement');
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const charger = () => {
    setEtat('chargement');
    setErreur('');
    lireMaFiche().then(
      (fiche) => { setValeurs(depuisServeur(fiche)); setCv(fiche?.cv ?? null); setEtat('pret'); },
      () => { setEtat('echec'); setErreur(t('ficheEnseignant.erreurs.lecture')); },
    );
  };

  useEffect(() => {
    let vivant = true;
    lireMaFiche().then(
      (fiche) => { if (vivant) { setValeurs(depuisServeur(fiche)); setCv(fiche?.cv ?? null); setEtat('pret'); } },
      () => { if (vivant) { setEtat('echec'); setErreur(t('ficheEnseignant.erreurs.lecture')); } },
    );
    return () => { vivant = false; };
  }, [t]);

  const changer = (champ) => (evenement) => {
    const valeur = champ === 'photo_visible' ? evenement.target.checked : evenement.target.value;
    setValeurs((courant) => ({ ...courant, [champ]: valeur }));
    setSucces('');
  };

  const enregistrer = async (evenement) => {
    evenement.preventDefault();
    setEnvoi(true);
    setErreur('');
    setSucces('');
    try {
      const fiche = await ecrireMaFiche(corpsEnvoi(valeurs));
      setValeurs(depuisServeur(fiche));
      setCv(fiche?.cv ?? null);
      setSucces(t('ficheEnseignant.succes'));
    } catch (e) {
      setErreur(t(`ficheEnseignant.erreurs.${cleErreurFiche(e)}`));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      <Typography variant="h6">{t('ficheEnseignant.titre')}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('ficheEnseignant.intro')}</Typography>
      {etat === 'chargement' ? <Typography>{t('ficheEnseignant.chargement')}</Typography> : null}
      {etat === 'echec' ? (
        <Box>
          <Alert severity="error" sx={{ mb: 2 }}>{erreur}</Alert>
          <Button onClick={charger}>{t('ficheEnseignant.reessayer')}</Button>
        </Box>
      ) : null}
      {etat === 'pret' ? (
        <Box component="form" onSubmit={enregistrer} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {erreur ? <Alert severity="error">{erreur}</Alert> : null}
          {succes ? <Alert severity="success">{succes}</Alert> : null}
          <TextField select label={t('ficheEnseignant.titreNom')} value={valeurs.titre} onChange={changer('titre')} helperText={t('ficheEnseignant.titreNomAide')} slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }} sx={champSx}>
            <MenuItem value="">{t('ficheEnseignant.titreAucun')}</MenuItem>
            {TITRES_ENSEIGNANT.map((titre) => <MenuItem key={titre} value={titre}>{titre}</MenuItem>)}
          </TextField>
          <TextField label={t('ficheEnseignant.email')} value={valeurs.email_contact} onChange={changer('email_contact')} inputProps={{ maxLength: LIMITES.email_contact }} sx={champSx} />
          <TextField label={t('ficheEnseignant.linkedin')} value={valeurs.lien_linkedin} onChange={changer('lien_linkedin')} inputProps={{ maxLength: LIMITES.lien_linkedin }} sx={champSx} />
          <TextField label={t('ficheEnseignant.site')} value={valeurs.lien_site} onChange={changer('lien_site')} inputProps={{ maxLength: LIMITES.lien_site }} sx={champSx} />
          <TextField label={t('ficheEnseignant.presentation')} value={valeurs.presentation} onChange={changer('presentation')} multiline minRows={3} inputProps={{ maxLength: LIMITES.presentation }} helperText={t('ficheEnseignant.presentationAide')} />
          <TextField label={t('ficheEnseignant.bureau')} value={valeurs.bureau} onChange={changer('bureau')} inputProps={{ maxLength: LIMITES.bureau }} sx={champSx} />
          <TextField label={t('ficheEnseignant.horaires')} value={valeurs.horaires_reception} onChange={changer('horaires_reception')} inputProps={{ maxLength: LIMITES.horaires_reception }} sx={champSx} />
          <FormControlLabel control={<Checkbox checked={valeurs.photo_visible} onChange={changer('photo_visible')} />} label={t('ficheEnseignant.photo')} />
          <CvFiche cv={cv} onCv={setCv} />
          <ApercuFiche valeurs={valeurs} prenom={user?.prenom} nom={user?.nom} avatar={user?.avatar_url} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" variant="contained" disabled={envoi}>{t('ficheEnseignant.enregistrer')}</Button>
          </Box>
        </Box>
      ) : null}
    </Paper>
  );
}
