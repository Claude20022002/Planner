/**
 * Points à vérifier d'un devoir publié, côté enseignant (COU-17) : les lire, puis corriger les mots d'un point
 * ou le retirer, jamais en ajouter. Un refus ou une réponse perdue garde la saisie.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';
import { pointsSaisis } from '../../../../shared/devoirs/pointsAVerifier.js';
import { POINTS_A_VERIFIER_ACTIFS } from '../../../../shared/fonctions.js';
import { useToast } from '../../contexts/ToastContext';
import { devoirsFichierAPI } from '../../services/devoirsFichier';
import ChampsPoints from './ChampsPoints';
import { cleRefusPoints } from './points';

const cible = { minHeight: 44 };

export default function PointsPublies({ idDevoir, points, onFait }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [lignes, setLignes] = useState(null); // null : lecture
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [revenu, setRevenu] = useState(false); // la saisie s'est fermée : « Modifier les points » reprend le focus
  if (!points.length && !lignes) return null;

  const fermer = () => { setRefus(''); setLignes(null); setRevenu(true); };
  const enregistrer = async () => {
    setRefus('');
    setEnvoi(true);
    try {
      await devoirsFichierAPI.changerPoints(idDevoir, pointsSaisis(lignes));
      toast.success(t('pointsAVerifier.enregistres'));
      fermer();
      onFait();
    } catch (e) {
      setRefus(cleRefusPoints(e));
    } finally {
      setEnvoi(false);
    }
  };

  if (lignes) {
    return (
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        <ChampsPoints
          lignes={lignes}
          ajout={false}
          focusInitial
          fige={envoi}
          aide={t('pointsAVerifier.apresPublication')}
          refus={refus && t(`pointsAVerifier.${refus}`)}
          changer={(suite) => { setRefus(''); setLignes(suite); }}
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" sx={cible} disabled={envoi} onClick={enregistrer}>{t(envoi ? 'pointsAVerifier.enregistrement' : 'pointsAVerifier.enregistrer')}</Button>
          <Button sx={cible} disabled={envoi} onClick={fermer}>{t('pointsAVerifier.annuler')}</Button>
        </Box>
      </Box>
    );
  }
  return (
    <>
      <Typography variant="h6" component="h2">{t('pointsAVerifier.titre')}</Typography>
      <Box component="ol" sx={{ m: 0, paddingInlineStart: 3 }}>
        {points.map((point, i) => <Typography key={i} component="li" sx={{ overflowWrap: 'anywhere' }}><bdi>{point}</bdi></Typography>)}
      </Box>
      {POINTS_A_VERIFIER_ACTIFS && (
        <Button autoFocus={revenu} variant="outlined" sx={{ ...cible, justifySelf: 'start' }} onClick={() => setLignes(points)}>{t('pointsAVerifier.modifier')}</Button>
      )}
    </>
  );
}
