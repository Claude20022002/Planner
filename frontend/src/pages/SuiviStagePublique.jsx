import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Chip, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { aujourdhui } from '../../../shared/dates.js';
import { DEMI_JOURNEES, STATUTS_PRESENCE_STAGE } from '../../../shared/presenceStage.js';
import { suiviStageAPI } from '../services/api';
import { identiteEcole } from '../services/etablissement';
import { localeEcran } from '../utils/dates';

const COULEUR_STATUT = { present: 'success', absent: 'error', justifie: 'warning' };

/**
 * Page du tuteur (STA-02, lot 2) : /suivi-stage/p/<jeton>, sans compte. Le jeton ne vaut que pour
 * une convention et ne montre que le nécessaire : le stagiaire sous une forme abrégée, la semaine
 * en cours et ses demi-journées. Aucune navigation, aucun identifiant interne, aucun courriel.
 */
export default function SuiviStagePublique() {
  const { t, i18n } = useTranslation();
  const { jeton } = useParams();
  const ecole = identiteEcole();
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState('chargement');
  const [declaration, setDeclaration] = useState({ date: aujourdhui(), demi_journee: 'matin', statut: 'present', motif: '' });
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState(null);

  const charger = useCallback(async () => {
    try {
      const lues = await suiviStageAPI.publique(jeton);
      setDonnees(lues);
      setEtat('trouvee');
    } catch {
      setEtat('introuvable');
    }
  }, [jeton]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    if (donnees?.convention?.etudiant) document.title = `${t('suiviStage.titre')} · ${ecole.nom_court}`;
    return () => {
      document.title = ecole.produit || ecole.nom_court;
    };
  }, [donnees, ecole, t]);

  const enDate = (valeur) =>
    valeur
      ? new Date(`${valeur}T00:00:00`).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'short', year: 'numeric' })
      : null;

  const declarer = async (evenement) => {
    evenement.preventDefault();
    setEnvoi(true);
    setMessage(null);
    try {
      await suiviStageAPI.declarer(jeton, {
        date: declaration.date,
        demi_journee: declaration.demi_journee,
        statut: declaration.statut,
        motif: declaration.statut === 'justifie' ? declaration.motif : null,
      });
      setMessage({ gravite: 'success', texte: t('suiviStage.publique.enregistree') });
      await charger();
    } catch (cause) {
      setMessage({ gravite: 'error', texte: t(`suiviStage.erreurs.${cause?.code}`, { defaultValue: t('suiviStage.erreurs.defaut') }) });
    } finally {
      setEnvoi(false);
    }
  };

  const convention = donnees?.convention;
  const semaine = donnees?.semaine;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: { xs: 3, md: 6 }, px: 2 }}>
      <Box sx={{ maxWidth: 760, mx: 'auto' }}>
        <Paper sx={{ p: { xs: 2.5, sm: 4 }, border: '1px solid', borderColor: 'divider' }}>
          {etat === 'introuvable' && (
            <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }} dir="auto">
                {t('suiviStage.publique.introuvable')}
              </Typography>
            </Stack>
          )}

          {etat === 'chargement' && (
            <Stack spacing={1.5}>
              <Box sx={{ height: 28, bgcolor: 'action.hover', borderRadius: 1 }} />
              <Box sx={{ height: 18, width: '45%', bgcolor: 'action.hover', borderRadius: 1 }} />
              <Box sx={{ height: 120, bgcolor: 'action.hover', borderRadius: 1, mt: 2 }} />
            </Stack>
          )}

          {etat === 'trouvee' && convention && semaine && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.2 }} dir="auto">
                  {t('suiviStage.publique.titre', { nom: convention.etudiant })}
                </Typography>
                <Typography variant="body1" color="text.secondary" dir="auto" sx={{ mt: 0.5 }}>
                  {[convention.entreprise, convention.ville].filter(Boolean).join(' · ')}
                </Typography>
                {convention.poste && (
                  <Typography variant="body2" color="text.secondary" dir="auto">
                    {convention.poste}
                  </Typography>
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" dir="auto">
                {t('suiviStage.publique.consigne', { debut: enDate(semaine.debut), fin: enDate(semaine.fin) })}
              </Typography>

              <Box component="form" onSubmit={declarer}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} useFlexGap flexWrap="wrap">
                  <TextField
                    type="date"
                    size="small"
                    label={t('suiviStage.presences.date')}
                    value={declaration.date}
                    onChange={(evenement) => setDeclaration({ ...declaration, date: evenement.target.value })}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ min: semaine.debut, max: semaine.fin }}
                    required
                    sx={{ minWidth: 170 }}
                  />
                  <TextField
                    select
                    size="small"
                    label={t('suiviStage.presences.demiJournee')}
                    value={declaration.demi_journee}
                    onChange={(evenement) => setDeclaration({ ...declaration, demi_journee: evenement.target.value })}
                    sx={{ minWidth: 150 }}
                  >
                    {DEMI_JOURNEES.map((valeur) => (
                      <MenuItem key={valeur} value={valeur}>
                        {t(`suiviStage.demiJournee.${valeur}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label={t('suiviStage.presences.statut')}
                    value={declaration.statut}
                    onChange={(evenement) => setDeclaration({ ...declaration, statut: evenement.target.value })}
                    sx={{ minWidth: 170 }}
                  >
                    {STATUTS_PRESENCE_STAGE.map((valeur) => (
                      <MenuItem key={valeur} value={valeur}>
                        {t(`suiviStage.statut.${valeur}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                  {declaration.statut === 'justifie' && (
                    <TextField
                      size="small"
                      label={t('suiviStage.presences.motif')}
                      helperText={t('suiviStage.presences.motifAide')}
                      value={declaration.motif}
                      onChange={(evenement) => setDeclaration({ ...declaration, motif: evenement.target.value })}
                      inputProps={{ dir: 'auto', maxLength: 200 }}
                      required
                      sx={{ flex: 1, minWidth: 220 }}
                    />
                  )}
                  <Button type="submit" variant="contained" disabled={envoi} sx={{ minHeight: 44 }}>
                    {t('suiviStage.publique.enregistrer')}
                  </Button>
                </Stack>
              </Box>

              {message && <Alert severity={message.gravite} sx={{ mt: 1 }}>{message.texte}</Alert>}

              <Box>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  {t('suiviStage.presences.titre')}
                </Typography>
                {donnees.presences.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t('suiviStage.presences.aucune')}
                  </Typography>
                ) : (
                  <Stack spacing={1}>
                    {donnees.presences.map((ligne) => (
                      <Stack key={ligne.id} direction="row" spacing={1.5} alignItems="center" useFlexGap flexWrap="wrap">
                        <Typography variant="body2" sx={{ minWidth: 110 }}>
                          {enDate(ligne.date)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 90 }}>
                          {t(`suiviStage.demiJournee.${ligne.demi_journee}`)}
                        </Typography>
                        <Chip size="small" color={COULEUR_STATUT[ligne.statut] ?? 'default'} label={t(`suiviStage.statut.${ligne.statut}`)} />
                        {ligne.motif && (
                          <Typography variant="body2" color="text.secondary" dir="auto">
                            {ligne.motif}
                          </Typography>
                        )}
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" dir="auto">
                {donnees.taux.taux === null
                  ? t('suiviStage.taux.aucune')
                  : `${donnees.taux.taux} % · ${t('suiviStage.taux.detail', { presentes: donnees.taux.presentes, declarees: donnees.taux.declarees })}`}
              </Typography>
            </Stack>
          )}
        </Paper>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
          {ecole.nom}
        </Typography>
      </Box>
    </Box>
  );
}
