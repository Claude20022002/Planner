/**
 * Lecture du fichier d'un justificatif par la scolarité (VSC-03a, lot 3). Le fichier est lu par une requête
 * authentifiée, jamais par un lien public : une image s'affiche dans la page (blob), un PDF se télécharge.
 * L'adresse temporaire est libérée dès que l'aperçu se ferme ou que l'écran change. La lecture est journalisée
 * par le serveur. Ni le nom ni le contenu ne sont écrits ailleurs.
 */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Typography } from '@mui/material';
import { lireFichier } from '../../services/justificatifs';
import { cleErreur } from './regles';

export default function ApercuFichier({ id }) {
  const { t } = useTranslation();
  const [etat, setEtat] = useState({ statut: 'ferme' });
  const adresse = useRef(null);

  const liberer = () => {
    if (adresse.current) URL.revokeObjectURL(adresse.current);
    adresse.current = null;
  };
  // Libère l'adresse quand l'écran se ferme ou qu'on passe à un autre dépôt
  useEffect(() => () => liberer(), [id]);

  const ouvrir = async () => {
    liberer();
    setEtat({ statut: 'charge' });
    try {
      const { blob, type } = await lireFichier(id);
      adresse.current = URL.createObjectURL(blob);
      setEtat({ statut: 'pret', url: adresse.current, image: type.startsWith('image/') });
    } catch (e) {
      setEtat({ statut: 'erreur', cle: cleErreur(e) === 'echec' ? null : cleErreur(e) });
    }
  };
  const fermer = () => {
    liberer();
    setEtat({ statut: 'ferme' });
  };

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      {etat.statut === 'pret' ? (
        <>
          {etat.image ? (
            <Box component="img" src={etat.url} alt={t('justificatifs.scolarite.fichier')} sx={{ maxWidth: '100%', maxHeight: 420, objectFit: 'contain', border: 1, borderColor: 'divider' }} />
          ) : (
            <Box>
              <Typography variant="body2" sx={{ mb: 1 }}>{t('justificatifs.scolarite.pdfAide')}</Typography>
              <Button variant="contained" component="a" href={etat.url} download={`justificatif-${id}.pdf`} sx={{ minHeight: 44 }}>
                {t('justificatifs.scolarite.telecharger')}
              </Button>
            </Box>
          )}
          <Box><Button sx={{ minHeight: 44 }} onClick={fermer}>{t('justificatifs.fermer')}</Button></Box>
        </>
      ) : (
        <Box>
          <Button variant="outlined" sx={{ minHeight: 44 }} onClick={ouvrir} disabled={etat.statut === 'charge'}>
            {etat.statut === 'charge' ? t('justificatifs.chargement') : t('justificatifs.scolarite.voirFichier')}
          </Button>
        </Box>
      )}
      {etat.statut === 'erreur' && <Typography role="alert" color="error">{t(etat.cle ? `justificatifs.erreurs.${etat.cle}` : 'justificatifs.scolarite.fichierErreur')}</Typography>}
    </Box>
  );
}
