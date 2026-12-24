// Rôle : gérer les signatures que l'école propose aux auteurs d'annonces.
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Checkbox, FormControlLabel, LinearProgress, Paper, Stack, TextField, Typography } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { useToast } from '../../contexts/ToastContext';
import { request } from '../../services/api';

const ADRESSE = '/etablissement/signatures';
const VIDE = { service: '', texte: '', telephone: '', email: '', active: true };
const CHAMPS = [
  { nom: 'service', max: 150, requis: true },
  { nom: 'texte', max: 2000, requis: true, lignes: 3 },
  { nom: 'telephone', max: 40, type: 'tel' },
  { nom: 'email', max: 254, type: 'email' },
];
const ERREURS_FORMULAIRE = ['SIGNATURE_SAISIE_INVALIDE', 'SIGNATURE_SERVICE_EXISTANT', 'SIGNATURE_INTROUVABLE'];
const CIBLE = { minHeight: 44 };

/** Affiche le catalogue et permet de créer, modifier ou désactiver une signature. */
export default function SignaturesAnnonces() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const texte = (cle) => t(`signaturesAnnonce.${cle}`);
  const [lecture, setLecture] = useState({ etat: 'chargement', data: [] });
  const [tentative, setTentative] = useState(0);
  const [saisie, setSaisie] = useState(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    const controle = new AbortController();
    request(ADRESSE, { signal: controle.signal })
      .then(({ data }) => setLecture({ etat: 'prete', data }))
      .catch(() => {
        if (!controle.signal.aborted) setLecture({ etat: 'echec', data: [] });
      });
    return () => controle.abort();
  }, [tentative]);

  const editer = (signature) => {
    setErreur(null);
    setSaisie(signature);
  };

  const enregistrer = async (event) => {
    event.preventDefault();
    const { id_signature: id, service, texte: contenu, telephone, email, active } = saisie;
    setEnregistrement(true);
    setErreur(null);
    try {
      const signature = await request(id ? `${ADRESSE}/${id}` : ADRESSE, {
        method: id ? 'PUT' : 'POST',
        body: { service, texte: contenu, telephone, email, active },
      });
      setLecture(({ data }) => ({
        etat: 'prete',
        data: [...data.filter((ligne) => ligne.id_signature !== id), signature]
          .sort((a, b) => a.service.localeCompare(b.service, i18n.language)),
      }));
      editer(null);
      toast.success(texte('enregistree'));
    } catch (e) {
      const code = e.response?.data?.code;
      setErreur(ERREURS_FORMULAIRE.includes(code) ? code : 'enregistrementImpossible');
    } finally {
      setEnregistrement(false);
    }
  };

  return (
    <DashboardLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Button component={RouterLink} to="/gestion/identite" sx={CIBLE}>{t('nav.identity')}</Button>
        {lecture.etat === 'prete' && !saisie && (
          <Button variant="contained" sx={CIBLE} onClick={() => editer(VIDE)}>{texte('ajouter')}</Button>
        )}
      </Box>
      {lecture.etat === 'chargement' && <LinearProgress aria-label={t('common.loading')} />}
      {lecture.etat === 'echec' && (
        <Alert severity="error" action={<Button sx={CIBLE} onClick={() => {
          setLecture({ etat: 'chargement', data: [] });
          setTentative((n) => n + 1);
        }}>{t('common.retry')}</Button>}>
          {texte('lectureImpossible')}
        </Alert>
      )}
      {saisie && (
        <Paper variant="outlined" component="form" onSubmit={enregistrer} sx={{ p: { xs: 2, sm: 3 }, mb: 2, maxWidth: 620 }}>
          <Stack spacing={2}>
            <Typography component="h2" variant="h6">{texte(saisie.id_signature ? 'modifier' : 'ajouter')}</Typography>
            {erreur && <Alert severity="error">{texte(erreur)}</Alert>}
            {CHAMPS.map(({ nom, max, requis, lignes, type }) => (
              <TextField
                key={nom}
                id={`signature-${nom}`}
                label={texte(nom)}
                value={saisie[nom] ?? ''}
                onChange={(event) => setSaisie({ ...saisie, [nom]: event.target.value })}
                required={requis}
                autoFocus={nom === 'service'}
                multiline={Boolean(lignes)}
                minRows={lignes}
                type={type}
                disabled={enregistrement}
                slotProps={{ htmlInput: {
                  maxLength: max,
                  dir: 'auto',
                  'aria-describedby': type ? 'signature-aide-coordonnees' : undefined,
                } }}
              />
            ))}
            <Typography id="signature-aide-coordonnees" variant="body2">{texte('coordonnees')}</Typography>
            <FormControlLabel
              label={texte('proposer')}
              control={<Checkbox checked={saisie.active} disabled={enregistrement}
                onChange={(event) => setSaisie({ ...saisie, active: event.target.checked })} />}
            />
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1 }}>
              <Button sx={CIBLE} onClick={() => editer(null)} disabled={enregistrement}>{t('common.cancel')}</Button>
              <Button sx={CIBLE} type="submit" variant="contained" disabled={enregistrement}>{t('etablissement.enregistrer')}</Button>
            </Box>
            {enregistrement && <LinearProgress aria-label={t('etablissement.enregistrer')} />}
          </Stack>
        </Paper>
      )}
      {lecture.etat === 'prete' && lecture.data.length === 0 && !saisie && (
        <Typography color="text.secondary">{texte('vide')}</Typography>
      )}
      {lecture.data.length > 0 && (
        <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0 }}>
          {lecture.data.map((signature) => (
            <Paper key={signature.id_signature} component="li" variant="outlined" sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1 }}>
                <Box sx={{ overflowWrap: 'anywhere', minWidth: 0 }}>
                  <Typography component="h2" variant="subtitle1" dir="auto">{signature.service}</Typography>
                  <Typography variant="body2" color="text.secondary">{texte(signature.active ? 'active' : 'inactive')}</Typography>
                </Box>
                <Button sx={CIBLE} disabled={Boolean(saisie)} onClick={() => editer(signature)}
                  aria-label={t('signaturesAnnonce.modifierService', { service: signature.service })}>
                  {texte('modifierCourt')}
                </Button>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}
    </DashboardLayout>
  );
}
