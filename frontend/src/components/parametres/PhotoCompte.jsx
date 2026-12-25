/** Photo de profil du compte : choix du fichier, réduction à 256 px et 40 Ko, aperçu. */
import { Avatar, Box, IconButton, Typography } from '@mui/material';
import { PhotoCamera } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { PhotoRefusee, photoAffichable, reduirePhoto } from '../../utils/reduirePhoto';

const MESSAGES = {
  type: 'Le fichier doit être une image',
  illisible: 'Erreur lors du chargement de l\'image',
  tropLourde: 'La photo reste trop lourde après réduction. Choisissez une image plus simple.',
};

export default function PhotoCompte({ apercu, prenom, fichierRef, onPhoto, onErreur }) {
  const { t } = useTranslation();
  const source = photoAffichable(apercu) ? apercu : undefined;

  const choisir = async (evenement) => {
    const fichier = evenement.target.files?.[0];
    evenement.target.value = '';
    if (!fichier) return;
    try {
      const photo = await reduirePhoto(fichier);
      onPhoto(photo.dataUrl);
    } catch (erreur) {
      const raison = erreur instanceof PhotoRefusee ? erreur.raison : 'illisible';
      onErreur(MESSAGES[raison] ?? MESSAGES.illisible);
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
      <Avatar src={source} sx={{ width: 100, height: 100 }}>
        {prenom?.[0]?.toUpperCase()}
      </Avatar>
      <Box>
        <input
          accept="image/*"
          style={{ display: 'none' }}
          id="avatar-upload"
          type="file"
          ref={fichierRef}
          onChange={choisir}
        />
        <IconButton color="primary" onClick={() => fichierRef.current?.click()} aria-label={t('common.changerPhoto')}>
          <PhotoCamera />
        </IconButton>
        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
          Cliquez pour changer votre photo de profil
        </Typography>
      </Box>
    </Box>
  );
}
