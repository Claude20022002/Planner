import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert, Box, Button, Chip, FormControlLabel, MenuItem, Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { Add, Check, Close } from '@mui/icons-material';
import { useToast } from '../contexts/ToastContext';
import { documentsAPI } from '../services/api';
import { CLES_PUBLIQUES, LIMITES_DOCUMENT, TYPES_DOCUMENT, VARIABLES_MODELE, champsImprimes, verifierModele } from '../../../shared/documents.js';

/**
 * Modèles de documents (DOC-01) : l'administration écrit le texte, ses variables et sa validité.
 * Un modèle désactivé ne se délivre plus mais les documents qu'il a produits gardent leur trace
 * (id_modele ne se supprime pas). Les règles de forme viennent de shared/documents.js, les mêmes que
 * celles du serveur : l'écran refuse avant l'envoi, le serveur refuse quand même.
 *
 * DOC-02 : l'administration choisit les champs que la page publique a le droit de montrer (liste
 * blanche, Q6). Le serveur intersecte toujours cette liste avec ce que le papier imprime, donc
 * l'écran ne peut pas élargir ce que le document lui-même ne montre pas.
 */
const VIDE = { id: null, code_type: TYPES_DOCUMENT[0], titre: '', corps_modele: '', validite_jours: '', actif: true, champs_publics: [] };

const depuisModele = (modele) => ({
  id: modele.id,
  code_type: modele.type,
  titre: modele.titre,
  corps_modele: modele.corps,
  validite_jours: modele.validite_jours === null || modele.validite_jours === undefined ? '' : String(modele.validite_jours),
  actif: Boolean(modele.actif),
  champs_publics: Array.isArray(modele.champs_publics) ? modele.champs_publics : champsImprimes({ corps: modele.corps }),
});

export default function DocumentsModeles() {
  const { t } = useTranslation();
  const toast = useToast();
  const [modeles, setModeles] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [formulaire, setFormulaire] = useState(VIDE);
  const [message, setMessage] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(() => {
    documentsAPI
      .modeles()
      .then((reponse) => {
        setModeles(reponse?.data ?? []);
        setErreur(false);
      })
      .catch(() => {
        setErreur(true);
        setModeles([]);
      });
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const changer = (cle, valeur) => setFormulaire((courant) => ({ ...courant, [cle]: valeur }));

  const basculerChamp = (cle) =>
    setFormulaire((courant) => ({
      ...courant,
      champs_publics: courant.champs_publics.includes(cle)
        ? courant.champs_publics.filter((valeur) => valeur !== cle)
        : [...courant.champs_publics, cle],
    }));

  const enregistrer = async (evenement) => {
    evenement.preventDefault();
    setMessage(null);
    const verdict = verifierModele({
      code_type: formulaire.code_type,
      titre: formulaire.titre,
      corps_modele: formulaire.corps_modele,
      validite_jours: formulaire.validite_jours,
      champs_publics: formulaire.champs_publics,
    });
    if (verdict) {
      setMessage({ severite: 'error', texte: t('documents.modeles.invalide') });
      return;
    }
    const donnees = {
      code_type: formulaire.code_type,
      titre: formulaire.titre,
      corps_modele: formulaire.corps_modele,
      validite_jours: formulaire.validite_jours === '' ? null : Number(formulaire.validite_jours),
      actif: formulaire.actif,
      champs_publics: formulaire.champs_publics,
    };
    setEnvoi(true);
    try {
      if (formulaire.id) {
        await documentsAPI.modifierModele(formulaire.id, donnees);
        toast.success(t('documents.modeles.modifie'));
      } else {
        await documentsAPI.creerModele(donnees);
        toast.success(t('documents.modeles.cree'));
      }
      setFormulaire(VIDE);
      charger();
    } catch (echec) {
      const code = echec?.response?.data?.code;
      setMessage({ severite: 'error', texte: code === 'MODELE_INVALIDE' ? t('documents.modeles.invalide') : t('documents.modeles.erreur') });
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' }, mb: 1.5 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {t('documents.modeles.titre')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('documents.modeles.sousTitre')}
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<Add />} onClick={() => setFormulaire(VIDE)}>
            {t('documents.modeles.nouveau')}
          </Button>
        </Stack>

        {erreur && <Alert severity="error">{t('documents.modeles.erreur')}</Alert>}

        {!erreur && modeles !== null && modeles.length === 0 && <Alert severity="info">{t('documents.modeles.vide')}</Alert>}

        {!erreur && modeles !== null && modeles.length > 0 && (
          <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('documents.modeles.code_type')}</TableCell>
                  <TableCell>{t('documents.modeles.titreChamp')}</TableCell>
                  <TableCell>{t('documents.modeles.validite')}</TableCell>
                  <TableCell>{t('documents.modeles.actif')}</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {modeles.map((modele) => (
                  <TableRow key={modele.id} hover selected={formulaire.id === modele.id}>
                    <TableCell>{t(`documents.types.${modele.type}`, modele.type)}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{modele.titre}</TableCell>
                    <TableCell>{modele.validite_jours ? `${modele.validite_jours} j` : '—'}</TableCell>
                    <TableCell>
                      <Chip size="small" variant="outlined" label={modele.actif ? t('documents.modeles.actif') : t('documents.modeles.desactive')} color={modele.actif ? 'success' : 'default'} />
                    </TableCell>
                    <TableCell align="right">
                      <Button size="small" onClick={() => setFormulaire(depuisModele(modele))}>
                        {t('documents.modeles.modifier')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5, maxWidth: 760 }}>
        <Box component="form" onSubmit={enregistrer}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {formulaire.id ? t('documents.modeles.modifier') : t('documents.modeles.nouveau')}
          </Typography>

          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                label={t('documents.modeles.code_type')}
                value={formulaire.code_type}
                onChange={(evenement) => changer('code_type', evenement.target.value)}
                sx={{ minWidth: 220 }}
              >
                {TYPES_DOCUMENT.map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`documents.types.${type}`, type)}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label={t('documents.modeles.titreChamp')}
                value={formulaire.titre}
                onChange={(evenement) => changer('titre', evenement.target.value)}
                slotProps={{ htmlInput: { maxLength: LIMITES_DOCUMENT.titreMax } }}
                fullWidth
              />
            </Stack>

            <TextField
              label={t('documents.modeles.corps')}
              value={formulaire.corps_modele}
              onChange={(evenement) => changer('corps_modele', evenement.target.value)}
              helperText={t('documents.modeles.corpsAide')}
              multiline
              minRows={7}
              slotProps={{ htmlInput: { maxLength: LIMITES_DOCUMENT.corpsMax } }}
            />

            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
                {t('documents.modeles.variables')}
              </Typography>
              <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap', mt: 0.5 }}>
                {VARIABLES_MODELE.map((variable) => (
                  <Chip
                    key={variable}
                    size="small"
                    variant="outlined"
                    label={variable}
                    onClick={() => changer('corps_modele', `${formulaire.corps_modele}${formulaire.corps_modele ? ' ' : ''}{{${variable}}}`)}
                  />
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
                {t('documents.modeles.champs')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {t('documents.modeles.champsAide')}
              </Typography>
              <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {CLES_PUBLIQUES.map((cle) => {
                  const choisi = formulaire.champs_publics.includes(cle);
                  return (
                    <Chip
                      key={cle}
                      size="small"
                      label={t(`documents.modeles.champ.${cle}`, cle)}
                      color={choisi ? 'primary' : 'default'}
                      variant={choisi ? 'filled' : 'outlined'}
                      onClick={() => basculerChamp(cle)}
                    />
                  );
                })}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {t('documents.modeles.champsCompte', { count: formulaire.champs_publics.length })}
              </Typography>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
              <TextField
                label={t('documents.modeles.validite')}
                value={formulaire.validite_jours}
                onChange={(evenement) => changer('validite_jours', evenement.target.value.replace(/[^0-9]/g, ''))}
                helperText={t('documents.modeles.validiteAide')}
                sx={{ width: 220 }}
              />
              <FormControlLabel
                control={<Switch checked={formulaire.actif} onChange={(evenement) => changer('actif', evenement.target.checked)} />}
                label={t('documents.modeles.actif')}
              />
            </Stack>

            {message && <Alert severity={message.severite}>{message.texte}</Alert>}

            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained" startIcon={<Check />} disabled={envoi}>
                {t('documents.modeles.enregistrer')}
              </Button>
              <Button startIcon={<Close />} onClick={() => { setFormulaire(VIDE); setMessage(null); }} disabled={envoi}>
                {t('documents.modeles.annuler')}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Paper>
    </Stack>
  );
}
