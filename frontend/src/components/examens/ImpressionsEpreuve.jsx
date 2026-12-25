import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { Check, Print, Publish } from '@mui/icons-material';
import { convocationsAPI } from '../../services/convocations';
import { useToast } from '../../contexts/ToastContext';
import { LANGUES_IMPRESSION, langueImpression, pageConvocations, pageEmargement } from '../../utils/imprimerConvocations';
import { localeEcran } from '../../utils/dates';
import { ouvrirImpression } from './impression';

/**
 * Menu d'impression d'une épreuve publiée (EDT-06, question 8), pour l'administration, surveillants
 * compris : toutes les convocations, les listes d'émargement, et les listes à afficher à la porte quand le
 * serveur les propose (supérieur seulement, question 9). La langue du document se choisit ici (question 11),
 * par trois choix radio du menu : les flèches et Entrée suffisent (Tab ferme un menu).
 * Avec `onPublier` (écran des examens), « Publier de nouveau » vient en tête : même route que « Publier »,
 * places gardées (question 6 ; question 16, coordinateur, 7 déc.). Publier notifie : une confirmation nomme
 * l'épreuve et la conséquence (RI-07).
 */
// Nom de chaque langue dans sa propre langue : « français », « English », « العربية »
const nomDeLangue = (l) => new Intl.DisplayNames([l], { type: 'language' }).of(l);

export default function ImpressionsEpreuve({ examen, onPublier }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [ancre, setAncre] = useState(null);
  const [langue, setLangue] = useState(() => langueImpression(i18n.language));
  const [listes, setListes] = useState(null);
  const [confirmer, setConfirmer] = useState(false);

  if (examen.statut !== 'publiee' || examen.nature === 'controle') return null;

  const ouvrirMenu = async (event) => {
    setAncre(event.currentTarget);
    try {
      setListes(await convocationsAPI.getEmargement(examen.id_session));
    } catch {
      setListes(null);
    }
  };

  const imprimer = async (lire, construire) => {
    setAncre(null);
    try {
      const donnees = await lire();
      if (!(await ouvrirImpression((identite) => construire(donnees, identite)))) toast.error(t('convocations.ecran.fenetre'));
    } catch {
      toast.error(t('convocations.ecran.erreur'));
    }
  };

  const aucune = listes && !listes.salles.some((s) => s.etudiants.length);
  const date = listes?.dernier_placement ? new Date(listes.dernier_placement).toLocaleString(localeEcran(i18n.language), { dateStyle: 'short', timeStyle: 'short' }) : null;

  return (
    <>
      <IconButton size="small" onClick={ouvrirMenu} aria-label={t('convocations.ecran.menu')} title={t('convocations.ecran.menu')} aria-haspopup="menu">
        <Print fontSize="small" />
      </IconButton>
      <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}>
        {onPublier && (
          <MenuItem onClick={() => { setAncre(null); setConfirmer(true); }}>
            <ListItemIcon><Publish fontSize="small" /></ListItemIcon>
            <ListItemText primary={t('convocations.ecran.republier')} secondary={t('convocations.ecran.republierAide')} />
          </MenuItem>
        )}
        {onPublier && <Divider />}
        <Box component="li" role="presentation" sx={{ px: 2, pt: 1, pb: 0.5, typography: 'caption', color: 'text.secondary' }}>
          {t('convocations.ecran.langue')}
        </Box>
        {LANGUES_IMPRESSION.map((l) => (
          <MenuItem key={l} role="menuitemradio" aria-checked={langue === l} onClick={() => setLangue(l)}>
            <ListItemIcon>{langue === l && <Check fontSize="small" />}</ListItemIcon>
            <ListItemText primary={nomDeLangue(l)} lang={l} sx={{ textTransform: 'capitalize' }} />
          </MenuItem>
        ))}
        <Divider />
        {aucune && <MenuItem disabled>{t('convocations.ecran.aucunePlace')}</MenuItem>}
        <MenuItem disabled={aucune} onClick={() => imprimer(() => convocationsAPI.getConvocations(examen.id_session), (d, id) => pageConvocations({ ...d, ...id, langue }))}>
          {t('convocations.ecran.toutes')}
        </MenuItem>
        <MenuItem disabled={aucune} onClick={() => imprimer(async () => listes ?? convocationsAPI.getEmargement(examen.id_session), (d, id) => pageEmargement({ ...d, ...id, langue }))}>
          <ListItemText primary={t('convocations.ecran.emargement')} secondary={date && t('convocations.ecran.dernierPlacement', { date })} />
        </MenuItem>
        {listes?.variante_affichage && (
          <MenuItem disabled={aucune} onClick={() => imprimer(async () => listes, (d, id) => pageEmargement({ ...d, ...id, langue, affichage: true }))}>
            {t('convocations.ecran.affichage')}
          </MenuItem>
        )}
      </Menu>
      {onPublier && (
        <Dialog open={confirmer} onClose={() => setConfirmer(false)} maxWidth="xs" fullWidth>
          <DialogTitle>{t('convocations.ecran.republierTitre', { titre: examen.titre })}</DialogTitle>
          <DialogContent>
            <DialogContentText>{t('convocations.ecran.republierConsequence')}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmer(false)}>{t('convocations.ecran.garder')}</Button>
            <Button variant="contained" onClick={() => { setConfirmer(false); onPublier(); }}>{t('convocations.ecran.republier')}</Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}
