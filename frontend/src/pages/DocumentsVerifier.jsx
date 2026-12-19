import { useCallback, useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, CircularProgress, Link, Paper, Stack, Table, TableBody, TableCell, TableRow, TextField, Typography } from '@mui/material';
import { VerifiedUser } from '@mui/icons-material';
import { documentsAPI } from '../services/api';
import { identiteEcole } from '../services/etablissement';
import { ds } from '../design-system/tokens';
import useTitreOnglet from '../hooks/useTitreOnglet';
import { normaliserCode } from '../../../shared/documents.js';

/** Sévérité du bandeau de réponse, par statut de vérification rendu par le serveur. */
const SEVERITE = { valide: 'success', 'altéré': 'error', invalide: 'error', revoque: 'error', remplace: 'warning', expire: 'warning' };
/** Clé de texte pour chaque statut : le serveur écrit « altéré », les textes s'appellent « altere ». */
const CLE_TEXTE = { valide: 'valide', 'altéré': 'altere', invalide: 'invalide', revoque: 'revoque', remplace: 'remplace', expire: 'expire' };
/** Clés publiées qui ne sont pas des lignes du tableau : le type et le texte ont leur propre place. */
const HORS_TABLEAU = ['type', 'titre', 'texte', 'code'];

const dateLongue = (date, langue) => {
  if (!date) return '';
  const jour = new Date(`${String(date).slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(jour.getTime())
    ? String(date)
    : jour.toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};

/**
 * Vérification publique d'un document (DOC-01, /verifier-document) : le tiers saisit le code
 * imprimé sous le QR. Sans compte, aucune donnée au-delà de ce que le papier porte (le serveur
 * filtre, la page ne fait qu'afficher) ; un code inconnu ou illisible répond « invalide ».
 * DOC-02 : le serveur peut répondre « revoque » avec sa date, et publie les champs pour tout
 * document authentique — valide, révoqué, remplacé ou expiré —, jamais pour un contenu altéré.
 */
export default function DocumentsVerifier() {
  const { t, i18n } = useTranslation();
  const [parametres, setParametres] = useSearchParams();
  const ecole = identiteEcole();
  useTitreOnglet(t('documents.verification.titre'));

  const [saisie, setSaisie] = useState('');
  const [etat, setEtat] = useState('saisie');
  const [reponse, setReponse] = useState(null);
  const duLien = useRef(false);

  const verifier = useCallback(async (valeur) => {
    const code = normaliserCode(valeur);
    if (!code) {
      setReponse({ statut: 'invalide' });
      setEtat('reponse');
      return;
    }
    setEtat('attente');
    try {
      setReponse((await documentsAPI.verifier(code)) ?? { statut: 'invalide' });
      setEtat('reponse');
    } catch {
      setEtat('erreur');
    }
  }, []);

  useEffect(() => {
    // Le code peut venir du QR : une seule vérification au montage, même si l'adresse change ensuite
    if (duLien.current) return;
    duLien.current = true;
    const code = normaliserCode(parametres.get('code'));
    if (!code) return;
    setSaisie(code);
    verifier(code);
  }, [parametres, verifier]);

  const envoyer = (evenement) => {
    evenement.preventDefault();
    const code = normaliserCode(saisie);
    setParametres(code ? { code } : {}, { replace: true });
    verifier(saisie);
  };

  const recommencer = () => {
    setReponse(null);
    setEtat('saisie');
    setSaisie('');
    setParametres({}, { replace: true });
  };

  const statut = reponse?.statut;
  const cle = CLE_TEXTE[statut] ?? 'invalide';
  const champs = reponse?.champs ?? {};
  const lignes = Object.entries(champs).filter(([nom]) => !HORS_TABLEAU.includes(nom));

  const valeurAffichee = (nom, valeur) =>
    nom === 'type' ? t(`documents.types.${valeur}`, valeur) : nom === 'delivre_le' ? dateLongue(valeur, i18n.language) : String(valeur);

  return (
    <Box component="main" sx={{ minHeight: '100vh', bgcolor: 'background.default', py: { xs: 3, md: 6 }, px: 2 }}>
      <Box sx={{ maxWidth: 720, mx: 'auto' }}>
        <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: 'center', justifyContent: 'center' }}>
          <VerifiedUser fontSize="small" color="primary" />
          <Typography variant="body2" color="text.secondary">
            {ecole.nom}
          </Typography>
        </Stack>

        <Paper sx={{ p: { xs: 2.5, sm: 4 }, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            {t('documents.verification.titre')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
            {t('documents.verification.sousTitre', { ecole: ecole.nom })}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {t('documents.demandes.verification')}
          </Typography>

          <Box component="form" onSubmit={envoyer} sx={{ mb: 3 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'flex-start' } }}>
              <TextField
                label={t('documents.verification.code')}
                value={saisie}
                onChange={(evenement) => setSaisie(evenement.target.value)}
                helperText={t('documents.verification.codeAide')}
                autoFocus
                fullWidth
                slotProps={{ htmlInput: { style: { textTransform: 'uppercase', letterSpacing: 2, fontFamily: ds.font.mono } } }}
              />
              <Button type="submit" variant="contained" size="large" disabled={etat === 'attente'} sx={{ whiteSpace: 'nowrap' }}>
                {t('documents.verification.verifier')}
              </Button>
            </Stack>
          </Box>

          {etat === 'attente' && (
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 2 }}>
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">{t('documents.verification.code')}</Typography>
            </Stack>
          )}

          {etat === 'erreur' && <Alert severity="warning">{t('documents.verification.erreur')}</Alert>}

          {etat === 'reponse' && reponse && (
            <Stack spacing={2}>
              <Alert severity={SEVERITE[statut] ?? 'error'}>
                <Typography sx={{ fontWeight: 700 }}>{t(`documents.verification.${cle}`)}</Typography>
                <Typography variant="body2">{t(`documents.verification.${cle}Aide`)}</Typography>
                {reponse.revoque_le && (
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {t('documents.verification.revoqueLe', { date: dateLongue(reponse.revoque_le, i18n.language) })}
                  </Typography>
                )}
              </Alert>

              {Object.keys(champs).length > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                    {t('documents.verification.champs')}
                  </Typography>
                  <Table size="small">
                    <TableBody>
                      {champs.type && (
                        <TableRow>
                          <TableCell sx={{ width: '40%', color: 'text.secondary' }}>{t('documents.verification.champ.type')}</TableCell>
                          <TableCell>{valeurAffichee('type', champs.type)}</TableCell>
                        </TableRow>
                      )}
                      {champs.titre && (
                        <TableRow>
                          <TableCell sx={{ color: 'text.secondary' }}>{t('documents.verification.champ.titre')}</TableCell>
                          <TableCell>{champs.titre}</TableCell>
                        </TableRow>
                      )}
                      {lignes.map(([nom, valeur]) => (
                        <TableRow key={nom}>
                          <TableCell sx={{ color: 'text.secondary' }}>{t(`documents.verification.champ.${nom}`, nom)}</TableCell>
                          <TableCell>{valeurAffichee(nom, valeur)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}

              {champs.texte && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                    {t('documents.verification.texte')}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                    {champs.texte}
                  </Typography>
                </Box>
              )}

              <Box>
                <Button variant="outlined" onClick={recommencer}>
                  {t('documents.verification.autre')}
                </Button>
              </Box>
            </Stack>
          )}
        </Paper>

        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>
          <Link component={RouterLink} to="/" underline="hover">
            {ecole.produit || ecole.nom_court}
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
