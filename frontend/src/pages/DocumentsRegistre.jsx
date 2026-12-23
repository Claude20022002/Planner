import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { ArchiveOutlined, BlockOutlined, PrintOutlined, Refresh } from '@mui/icons-material';
import { useToast } from '../contexts/ToastContext';
import { documentsAPI } from '../services/api';
import { ds } from '../design-system/tokens';
import { LIMITES_DOCUMENT, TYPES_DOCUMENT } from '../../../shared/documents.js';
import { imprimerDocument } from './DocumentsPdf';

/**
 * Registre des documents délivrés (DOC-01) : l'administration voit tout, l'étudiant ses documents.
 * Chaque ligne porte le contenu figé et son code, donc la réimpression ne redemande rien au serveur
 * et rend le même papier, avec le même code (plan, § 8.2).
 *
 * DOC-02 : l'administration révoque un document (un motif obligatoire, irréversible — le motif ne
 * sort jamais vers le public) et l'archive ; l'archive HTML se télécharge par la route authentifiée.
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
  const [revocation, setRevocation] = useState(null);
  const [motif, setMotif] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [archivage, setArchivage] = useState(null);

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

  const ouvrirRevocation = (document) => {
    setRevocation(document);
    setMotif('');
  };

  const fermerRevocation = () => {
    setRevocation(null);
    setMotif('');
  };

  const revoquer = async (evenement) => {
    evenement.preventDefault();
    const propre = motif.trim();
    if (propre.length < LIMITES_DOCUMENT.motifMin || propre.length > LIMITES_DOCUMENT.motifMax) return;
    setEnvoi(true);
    try {
      await documentsAPI.revoquer(revocation.id, propre);
      toast.success(t('documents.registre.revoquee'));
      fermerRevocation();
      charger();
    } catch (echec) {
      const code = echec?.response?.data?.code;
      toast.error(t(`documents.registre.erreurs.${code}`, t('documents.registre.erreurs.defaut')));
    } finally {
      setEnvoi(false);
    }
  };

  const archiver = async (document) => {
    setArchivage(document.id);
    try {
      await documentsAPI.archiver(document.id);
      toast.success(t('documents.registre.archivee'));
      charger();
    } catch (echec) {
      const code = echec?.response?.data?.code;
      toast.error(t(`documents.registre.erreurs.${code}`, t('documents.registre.erreurs.defaut')));
    } finally {
      setArchivage(null);
    }
  };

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
                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                      <Button
                        size="small"
                        startIcon={<PrintOutlined />}
                        onClick={() => reimprimer(document)}
                        disabled={impression === document.id}
                      >
                        {t('documents.registre.reimprimer')}
                      </Button>
                      {admin && document.cle_archive && (
                        <Button
                          size="small"
                          component="a"
                          href={documentsAPI.archiveUrl(document.id)}
                          target="_blank"
                          rel="noopener"
                          startIcon={<ArchiveOutlined />}
                        >
                          {t('documents.registre.archive')}
                        </Button>
                      )}
                      {admin && !document.cle_archive && (
                        <Button
                          size="small"
                          startIcon={<ArchiveOutlined />}
                          onClick={() => archiver(document)}
                          disabled={archivage === document.id}
                        >
                          {t('documents.registre.archiver')}
                        </Button>
                      )}
                      {admin && document.statut === 'delivre' && (
                        <Button size="small" color="error" startIcon={<BlockOutlined />} onClick={() => ouvrirRevocation(document)}>
                          {t('documents.registre.revoquer')}
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={revocation !== null} onClose={fermerRevocation} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={revoquer}>
          <DialogTitle>{t('documents.registre.revoquerTitre')}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('documents.registre.revoquerAide', { code: revocation?.code ?? '' })}
            </Typography>
            <TextField
              label={t('documents.registre.motif')}
              value={motif}
              onChange={(evenement) => setMotif(evenement.target.value)}
              helperText={t('documents.registre.motifAide', { min: LIMITES_DOCUMENT.motifMin, max: LIMITES_DOCUMENT.motifMax })}
              multiline
              minRows={3}
              fullWidth
              autoFocus
              slotProps={{ htmlInput: { maxLength: LIMITES_DOCUMENT.motifMax } }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={fermerRevocation} disabled={envoi}>
              {t('documents.registre.annuler')}
            </Button>
            <Button type="submit" color="error" variant="contained" disabled={envoi || motif.trim().length < LIMITES_DOCUMENT.motifMin}>
              {t('documents.registre.confirmerRevocation')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
