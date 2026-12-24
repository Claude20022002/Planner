// Rôle : présenter le texte, la signature publiée et la pièce jointe d’une annonce.
import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { AttachFile } from '@mui/icons-material';
import { tailleFichier as taille } from './tailleFichier';

/** Affiche la copie de la signature qui accompagnait l'annonce à sa publication. */
export default function DetailAnnonce({ detail, fermer, meta, telecharger }) {
  const { t } = useTranslation();
  return (
    <Dialog open={Boolean(detail)} onClose={fermer} maxWidth="sm" fullWidth aria-labelledby="annonce-titre">
      {detail && (
        <>
          <DialogTitle id="annonce-titre">{detail.titre}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{meta(detail)}</Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{detail.corps}</Typography>
            {detail.signature && (
              <Typography dir="auto" variant="body2" sx={{ mt: 2, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: 'text.secondary' }}>
                {detail.signature}
              </Typography>
            )}
            {detail.piece_jointe && (
              <Button startIcon={<AttachFile />} variant="outlined" sx={{ mt: 2 }} onClick={() => telecharger(detail)}>
                {detail.piece_jointe.nom} · {taille(detail.piece_jointe.taille)}
              </Button>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={fermer}>{t('common.close')}</Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
