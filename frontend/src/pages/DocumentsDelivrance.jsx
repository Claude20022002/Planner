import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert, Autocomplete, Box, Button, Divider, MenuItem, Paper, Stack, TextField, Typography,
} from '@mui/material';
import { PrintOutlined, VerifiedUser } from '@mui/icons-material';
import { useToast } from '../contexts/ToastContext';
import { documentsAPI, etudiantAPI } from '../services/api';
import { ds } from '../design-system/tokens';
import { imprimerDocument } from './DocumentsPdf';

/**
 * Délivrance d'un document (DOC-01) : l'administration choisit un modèle actif et un étudiant, puis
 * le serveur fige le contenu et attribue le code. La carte de résultat montre exactement ce que le
 * papier portera ; l'impression reprend le logo et la couleur de l'école (DocumentsPdf).
 */
const etiquetteEtudiant = (etudiant) => {
  const nom = [etudiant?.user?.nom, etudiant?.user?.prenom].filter(Boolean).join(' ');
  return [nom, etudiant?.numero_etudiant].filter(Boolean).join(' · ');
};

export default function DocumentsDelivrance({ onDelivre }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [modeles, setModeles] = useState(null);
  const [etudiants, setEtudiants] = useState([]);
  const [idModele, setIdModele] = useState('');
  const [etudiant, setEtudiant] = useState(null);
  const [filiere, setFiliere] = useState('');
  const [mention, setMention] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [resultat, setResultat] = useState(null);

  useEffect(() => {
    let vivant = true;
    documentsAPI
      .modeles()
      .then((reponse) => {
        if (!vivant) return;
        const actifs = (reponse?.data ?? []).filter((modele) => modele.actif);
        setModeles(actifs);
        setIdModele((courant) => courant || (actifs[0]?.id ?? ''));
      })
      .catch(() => vivant && setModeles([]));
    etudiantAPI
      .getTous()
      .then((liste) => vivant && setEtudiants(liste ?? []))
      .catch(() => vivant && setEtudiants([]));
    return () => {
      vivant = false;
    };
  }, []);

  const modeleChoisi = useMemo(() => (modeles ?? []).find((modele) => String(modele.id) === String(idModele)) ?? null, [idModele, modeles]);

  const delivrer = useCallback(
    async (evenement) => {
      evenement.preventDefault();
      if (!idModele || !etudiant) return;
      setEnvoi(true);
      setErreur(null);
      try {
        const document = await documentsAPI.delivrer({
          id_modele: Number(idModele),
          id_user: etudiant.id_user,
          filiere: filiere.trim(),
          mention: mention.trim(),
        });
        setResultat(document);
        setEtudiant(null);
        setFiliere('');
        setMention('');
        toast.success(t('documents.delivrance.reussi'));
        onDelivre?.(document);
      } catch (echec) {
        const code = echec?.response?.data?.code ?? 'defaut';
        setErreur(t(`documents.delivrance.erreurs.${code}`, { defaultValue: t('documents.delivrance.erreurs.defaut') }));
      } finally {
        setEnvoi(false);
      }
    },
    [etudiant, filiere, idModele, mention, onDelivre, t, toast]
  );

  const imprimer = async () => {
    try {
      await imprimerDocument(resultat, {
        code: t('documents.impression.code'),
        delivreLe: t('documents.impression.delivreLe'),
        signature: t('documents.impression.signature'),
      });
    } catch {
      toast.error(t('documents.delivrance.fenetreBloquee'));
    }
  };

  if (modeles !== null && modeles.length === 0) {
    return <Alert severity="info">{t('documents.delivrance.sansModele')}</Alert>;
  }

  return (
    <Stack spacing={3}>
      <Box component="form" onSubmit={delivrer}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
          {t('documents.delivrance.titreSection')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('documents.delivrance.aide')}
        </Typography>

        <Stack spacing={2} sx={{ maxWidth: 640 }}>
          <TextField
            select
            label={t('documents.delivrance.modele')}
            value={idModele}
            onChange={(evenement) => setIdModele(evenement.target.value)}
            helperText={modeleChoisi ? `${t(`documents.types.${modeleChoisi.type}`, modeleChoisi.type)} · ${modeleChoisi.titre}` : undefined}
          >
            {(modeles ?? []).map((modele) => (
              <MenuItem key={modele.id} value={String(modele.id)}>
                {modele.titre}
              </MenuItem>
            ))}
          </TextField>

          <Autocomplete
            options={etudiants}
            value={etudiant}
            onChange={(_, valeur) => setEtudiant(valeur)}
            getOptionLabel={etiquetteEtudiant}
            isOptionEqualToValue={(a, b) => a.id_user === b.id_user}
            noOptionsText={t('documents.delivrance.sansEtudiant')}
            renderInput={(parametres) => (
              <TextField {...parametres} label={t('documents.delivrance.etudiant')} placeholder={t('documents.delivrance.etudiantChoisir')} />
            )}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label={t('documents.delivrance.filiere')} value={filiere} onChange={(evenement) => setFiliere(evenement.target.value)} fullWidth />
            <TextField label={t('documents.delivrance.mention')} value={mention} onChange={(evenement) => setMention(evenement.target.value)} fullWidth />
          </Stack>

          {erreur && <Alert severity="error">{erreur}</Alert>}

          <Box>
            <Button type="submit" variant="contained" disabled={envoi || !idModele || !etudiant}>
              {t('documents.delivrance.delivrer')}
            </Button>
          </Box>
        </Stack>
      </Box>

      {resultat && (
        <>
          <Divider />
          <Paper variant="outlined" sx={{ p: 2.5, maxWidth: 640 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
              <VerifiedUser color="success" fontSize="small" />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {t('documents.delivrance.resultat')}
              </Typography>
            </Stack>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {t(`documents.types.${resultat.type}`, resultat.type)} · {resultat.titre}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {[resultat.personne?.nom, resultat.personne?.prenom].filter(Boolean).join(' ')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <Box component="span" sx={{ fontFamily: ds.font.mono, fontSize: '1.1rem', letterSpacing: 2, color: 'text.primary' }}>
                  {resultat.code}
                </Box>
              </Typography>
            </Stack>
            <Button variant="outlined" startIcon={<PrintOutlined />} onClick={imprimer}>
              {t('documents.delivrance.imprimer')}
            </Button>
          </Paper>
        </>
      )}
    </Stack>
  );
}
