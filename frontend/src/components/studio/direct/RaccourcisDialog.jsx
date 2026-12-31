import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Table, TableBody, TableCell, TableRow } from '@mui/material';

/** Touches du tableau d'une partie (« ? ») ; une télécommande de présentation envoie les mêmes. */
export default function RaccourcisDialog({ ouvert, onFermer }) {
  const { t } = useTranslation();
  return (
    <Dialog open={ouvert} onClose={onFermer} maxWidth="xs" fullWidth aria-labelledby="raccourcis-direct">
      <DialogTitle id="raccourcis-direct">{t('direct.raccourcis.titre')}</DialogTitle>
      <DialogContent>
        <Table size="small">
          <TableBody>
            {['avancer', 'aide', 'quitter'].map((cle) => (
              <TableRow key={cle}>
                <TableCell component="th" scope="row">{t(`direct.raccourcis.${cle}Touches`)}</TableCell>
                <TableCell>{t(`direct.raccourcis.${cle}`)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions>
        <Button onClick={onFermer}>{t('common.close')}</Button>
      </DialogActions>
    </Dialog>
  );
}
