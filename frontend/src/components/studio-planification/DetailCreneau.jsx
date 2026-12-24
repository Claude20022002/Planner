/**
 * Détail d'une case (EDT-09 E2, pas 5) : toutes les raisons du verdict, chacune avec sa ressource et ce qu'il faut
 * faire, bloquantes d'abord comme les rend l'évaluateur. S'ouvre par Entrée sur la case ou par un clic ; Échap ou
 * « Fermer » le ferme et le focus revient à la case (fenêtre de MUI).
 */
import { useId } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { Block, InfoOutlined } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { avecRessource } from './raisons.js';
import { couleurVerdict } from './couleursVerdict.js';

export default function DetailCreneau({ ouvert, titre, raisons, formater, onFermer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.detail' });
  const idTitre = useId();
  return (
    <Dialog open={ouvert} onClose={onFermer} aria-labelledby={idTitre} fullWidth maxWidth="sm">
      <DialogTitle id={idTitre}>{titre}</DialogTitle>
      <DialogContent>
        <List dense>
          {raisons.map((r) => (
            <ListItem key={r.code} alignItems="flex-start">
              <ListItemIcon sx={{ minInlineSize: 36, marginBlockStart: 0.5, color: couleurVerdict(r.bloquant ? 'impossible' : 'possible_mais') }}>
                {r.bloquant ? <Block aria-hidden="true" /> : <InfoOutlined aria-hidden="true" />}
              </ListItemIcon>
              <ListItemText
                primary={`${r.bloquant ? t('bloquant') : t('nonBloquant')} · ${avecRessource(r, formater)}`}
                secondary={t('solution', { solution: r.solution })}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onFermer}>{t('fermer')}</Button>
      </DialogActions>
    </Dialog>
  );
}
