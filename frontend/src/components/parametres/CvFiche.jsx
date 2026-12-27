/** Rubrique CV de la fiche enseignant : dépôt, remplacement, retrait, date du dernier dépôt (MOB-22). */
import { useRef, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { deposerMonCv, lireMaFiche, retirerMonCv } from '../../services/ficheEnseignantApi';
import { cleErreurCv, dateDepotCv, deposerCvApresAvis, retirerCvPuisRelire } from './cvFiche.js';

export default function CvFiche({ cv, onCv }) {
  const { t, i18n } = useTranslation();
  const champ = useRef(null);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const depose = Boolean(cv?.depose_le);
  const date = dateDepotCv(cv?.depose_le, i18n.language);

  const choisir = () => champ.current?.click();

  const deposer = async (evenement) => {
    const fichier = evenement.target.files?.[0];
    evenement.target.value = '';
    if (!fichier) return;
    setEnvoi(true);
    setErreur('');
    setSucces('');
    try {
      const resultat = await deposerCvApresAvis(fichier, deposerMonCv);
      if (!resultat.ok) {
        setErreur(t(`ficheEnseignant.erreurs.${resultat.avis}`));
        return;
      }
      onCv(resultat.cv);
      setSucces(t('ficheEnseignant.cvSucces'));
    } catch (e) {
      setErreur(t(`ficheEnseignant.erreurs.${cleErreurCv(e)}`));
    } finally {
      setEnvoi(false);
    }
  };

  const retirer = async () => {
    setEnvoi(true);
    setErreur('');
    setSucces('');
    try {
      const fiche = await retirerCvPuisRelire(retirerMonCv, lireMaFiche);
      onCv(fiche?.cv ?? null);
      setSucces(t('ficheEnseignant.cvRetire'));
    } catch (e) {
      setErreur(t(`ficheEnseignant.erreurs.${cleErreurCv(e)}`));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
      <Typography variant="subtitle1">{t('ficheEnseignant.cv')}</Typography>
      <Typography variant="body2" color="text.secondary">{t('ficheEnseignant.cvAide')}</Typography>
      <Typography variant="body2">{depose ? t('ficheEnseignant.cvDeposeLe', { date }) : t('ficheEnseignant.cvAucun')}</Typography>
      {erreur ? <Alert severity="error">{erreur}</Alert> : null}
      {succes ? <Alert severity="success">{succes}</Alert> : null}
      <input ref={champ} type="file" accept="application/pdf,.pdf" hidden onChange={deposer} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button type="button" variant="outlined" onClick={choisir} disabled={envoi} sx={{ minHeight: 44 }}>
          {depose ? t('ficheEnseignant.cvRemplacer') : t('ficheEnseignant.cvDeposer')}
        </Button>
        {depose ? (
          <Button type="button" color="error" onClick={retirer} disabled={envoi} sx={{ minHeight: 44 }}>
            {t('ficheEnseignant.cvRetirer')}
          </Button>
        ) : null}
      </Box>
    </Box>
  );
}
