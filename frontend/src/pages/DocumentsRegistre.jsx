import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert, Box, Button, Chip, MenuItem, Stack, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField,
} from '@mui/material';
import { PrintOutlined, Refresh } from '@mui/icons-material';
import { useToast } from '../contexts/ToastContext';
import { documentsAPI } from '../services/api';
import { ds } from '../design-system/tokens';
import { TYPES_DOCUMENT } from '../../../shared/documents.js';
import { imprimerDocument } from './DocumentsPdf';

/**
 * Registre des documents délivrés (DOC-01) : l'administration voit tout, l'étudiant ses documents.
 * Chaque ligne porte le contenu figé et son code, donc la réimpression ne redemande rien au serveur
 * et rend le même papier, avec le même code (plan, § 8.2).
 */
const COULEUR_STATUT = { delivre: 'success', remplace: 'warning', revoque: 'error' };

const dateCourte = (date, langue) => {
  if (!date) return '';
  const jour = new Date(`${String(date).slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(jour.getTime())
    ? String(date)
    : jour.toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
};

export default function DocumentsRegistre({ admin = false }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [documents, setDocuments] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [type, setType] = useState('');
  const [statut, setStatut] = useState('');
  const [idUser, setIdUser] = useState('');
  const [impression, setImpression] = useState(null);

  const charger = useCallback(() => {
    setErreur(false);
    documentsAPI
      .lister({ type, statut, id_user: admin ? idUser : '' })
      .then((reponse) => setDocuments(reponse?.data ?? []))
      .catch(() => {
        setErreur(true);
        setDocuments([]);
      });
  }, [admin, idUser, statut, type]);

  useEffect(() => {
    charger();
  }, [charger]);

  const reimprimer = async (document) => {
    setImpression(document.id);
    try {
      await imprimerDocument(document, {
        code: t('documents.impression.code'),
        delivreLe: t('documents.impression.delivreLe'),
        signature: t('documents.impression.signature'),
      });
    } catch {
      toast.error(t('documents.delivrance.fenetreBloquee'));
    } finally {
      setImpression(null);
    }
  };

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField select size="small" label={t('documents.registre.type')} value={type} onChange={(evenement) => setType(evenement.target.value)} sx={{ minWidth: 200 }}>
          <MenuItem value="">{t('documents.registre.tousTypes')}</MenuItem>
          {TYPES_DOCUMENT.map((valeur) => (
            <MenuItem key={valeur} value={valeur}>
              {t(`documents.types.${valeur}`, valeur)}
            </MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label={t('documents.registre.statut')} value={statut} onChange={(evenement) => setStatut(evenement.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="">{t('documents.registre.tousStatuts')}</MenuItem>
          {Object.keys(COULEUR_STATUT).map((valeur) => (
            <MenuItem key={valeur} value={valeur}>
              {t(`documents.statuts.${valeur}`, valeur)}
            </MenuItem>
          ))}
        </TextField>
        {admin && (
          <TextField
            size="small"
            label={t('documents.registre.idUser')}
            value={idUser}
            onChange={(evenement) => setIdUser(evenement.target.value.replace(/[^0-9]/g, ''))}
            sx={{ width: 180 }}
          />
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Button onClick={charger} startIcon={<Refresh />} size="small">
          {t('documents.registre.rafraichir')}
        </Button>
      </Stack>

      {erreur && <Alert severity="error">{t('documents.registre.erreur')}</Alert>}

      {!erreur && documents === null && (
        <Stack spacing={1}>
          {[0, 1, 2].map((ligne) => (
            <Skeleton key={ligne} variant="rounded" height={48} />
          ))}
        </Stack>
      )}

      {!erreur && documents !== null && documents.length === 0 && (
        <Alert severity="info">{t('documents.registre.vide')}</Alert>
      )}

      {!erreur && documents !== null && documents.length > 0 && (
        <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('documents.registre.personne')}</TableCell>
                <TableCell>{t('documents.registre.type')}</TableCell>
                <TableCell>{t('documents.registre.code')}</TableCell>
                <TableCell>{t('documents.registre.delivreLe')}</TableCell>
                <TableCell>{t('documents.registre.statut')}</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {documents.map((document) => (
                <TableRow key={document.id} hover>
                  <TableCell>
                    {[document.personne?.nom, document.personne?.prenom].filter(Boolean).join(' ') || '—'}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ fontWeight: 600 }}>{t(`documents.types.${document.type}`, document.type ?? '—')}</Box>
                    <Box sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{document.titre}</Box>
                  </TableCell>
                  <TableCell sx={{ fontFamily: ds.font.mono, letterSpacing: 1 }}>{document.code}</TableCell>
                  <TableCell>{dateCourte(document.delivre_le, i18n.language)}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={t(`documents.statuts.${document.statut}`, document.statut)}
                      color={COULEUR_STATUT[document.statut] ?? 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      startIcon={<PrintOutlined />}
                      onClick={() => reimprimer(document)}
                      disabled={impression === document.id}
                    >
                      {t('documents.registre.reimprimer')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
