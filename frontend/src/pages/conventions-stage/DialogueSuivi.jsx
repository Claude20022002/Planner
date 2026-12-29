import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Close, ContentCopy } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { DEMI_JOURNEES, JALONS_STAGE, STATUTS_PRESENCE_STAGE } from '../../../../shared/presenceStage.js';
import { aujourdhui } from '../../../../shared/dates.js';
import { conventionStageAPI, enseignantAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { localeEcran } from '../../utils/dates';

const COULEUR_STATUT = { present: 'success', absent: 'error', justifie: 'warning' };

/**
 * Suivi d'un stage (STA-02, lot 2) : les demi-journées en entreprise, les jalons, le référent et le
 * lien du tuteur. Le taux porte sur les demi-journées déclarées ; il ne s'additionne jamais à celui
 * de l'appel en classe, qui compte des séances. L'écriture n'est offerte qu'à qui le serveur
 * l'accorde : l'apprenant lit, son référent et l'administration déclarent.
 */
export default function DialogueSuivi({ convention, onFermer, estAdmin = false }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [suivi, setSuivi] = useState(null);
  const [etat, setEtat] = useState('chargement');
  const [declaration, setDeclaration] = useState({ date: aujourdhui(), demi_journee: 'matin', statut: 'present', motif: '' });
  const [envoi, setEnvoi] = useState(false);
  const [referent, setReferent] = useState('');
  const [enseignants, setEnseignants] = useState([]);
  const [commentaires, setCommentaires] = useState({});
  // Vrai après un changement de référent qui a coupé le lien, jusqu'au nouveau lien
  const [lienCoupe, setLienCoupe] = useState(false);

  const enDate = (valeur) =>
    valeur
      ? new Date(`${valeur}T00:00:00`).toLocaleDateString(localeEcran(i18n.language), { day: 'numeric', month: 'short', year: 'numeric' })
      : null;

  const charger = useCallback(async () => {
    setEtat('chargement');
    try {
      const lu = await conventionStageAPI.suivi(convention.id);
      setSuivi(lu);
      setReferent(lu.convention.referent?.id ?? '');
      setEtat('pret');
    } catch (cause) {
      setEtat(cause?.response?.data?.code === 'CONVENTION_NON_SIGNEE' ? 'nonSignee' : 'erreur');
    }
  }, [convention.id]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    if (!estAdmin) return;
    enseignantAPI
      .getTous()
      .then((liste) => setEnseignants(Array.isArray(liste) ? liste : liste?.data ?? []))
      .catch(() => setEnseignants([]));
  }, [estAdmin]);

  const peutEcrire = Boolean(suivi?.lien);
  const echec = (cause) =>
    toast.error(t(`suiviStage.erreurs.${cause?.response?.data?.code ?? cause?.code}`, { defaultValue: t('suiviStage.erreurs.defaut') }));
  const remplacer = (reponse) => {
    if (reponse?.suivi) setSuivi(reponse.suivi);
    return reponse;
  };

  const declarer = async (evenement) => {
    evenement.preventDefault();
    setEnvoi(true);
    try {
      const reponse = remplacer(
        await conventionStageAPI.declarerPresence(convention.id, {
          date: declaration.date,
          demi_journee: declaration.demi_journee,
          statut: declaration.statut,
          motif: declaration.statut === 'justifie' ? declaration.motif : null,
        })
      );
      toast.success(t(reponse?.creee ? 'suiviStage.messages.declaree' : 'suiviStage.messages.corrigee'));
    } catch (cause) {
      echec(cause);
    } finally {
      setEnvoi(false);
    }
  };

  const retirer = async (presence) => {
    try {
      setSuivi(await conventionStageAPI.retirerPresence(convention.id, presence.id));
      toast.success(t('suiviStage.messages.retiree'));
    } catch (cause) {
      echec(cause);
    }
  };

  const validerJalon = async (type) => {
    try {
      remplacer(await conventionStageAPI.validerJalon(convention.id, type, { commentaire: commentaires[type]?.trim() || null }));
      setCommentaires((valeurs) => ({ ...valeurs, [type]: '' }));
      toast.success(t('suiviStage.messages.jalonValide'));
    } catch (cause) {
      echec(cause);
    }
  };

  const enregistrerReferent = async () => {
    try {
      const reponse = remplacer(await conventionStageAPI.poserReferent(convention.id, referent === '' ? null : Number(referent)));
      setReferent(reponse?.referent?.id ?? '');
      if (reponse?.lien_coupe) setLienCoupe(true);
      toast.success(t('suiviStage.messages.referentPose'));
    } catch (cause) {
      echec(cause);
    }
  };

  const tirerLien = async () => {
    try {
      remplacer(await conventionStageAPI.tirerLien(convention.id));
      setLienCoupe(false);
      toast.success(t('suiviStage.messages.lienTire'));
    } catch (cause) {
      echec(cause);
    }
  };

  const revoquerLien = async () => {
    try {
      setSuivi(await conventionStageAPI.revoquerLien(convention.id));
      toast.success(t('suiviStage.messages.lienRevoque'));
    } catch (cause) {
      echec(cause);
    }
  };

  const copierLien = async () => {
    const adresse = `${window.location.origin}/suivi-stage/p/${suivi.lien.jeton}`;
    try {
      await navigator.clipboard.writeText(adresse);
      toast.success(t('suiviStage.lien.copie'));
    } catch {
      window.prompt(t('suiviStage.lien.copier'), adresse);
    }
  };

  const presence = suivi?.convention;
  const jalon = (type) => suivi?.jalons?.find((ligne) => ligne.type === type) ?? null;

  return (
    <Dialog open onClose={onFermer} fullWidth maxWidth="md" fullScreen={false} aria-labelledby="suivi-stage-titre">
      <DialogTitle id="suivi-stage-titre" component="h2" sx={{ pe: 7 }}>
        {t('suiviStage.titre')}
        <IconButton aria-label={t('conventions.actions.annuler')} onClick={onFermer} sx={{ position: 'absolute', insetInlineEnd: 8, top: 8 }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {etat === 'chargement' && (
          <Stack direction="row" spacing={1.5} alignItems="center" role="status">
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              {t('suiviStage.chargement')}
            </Typography>
          </Stack>
        )}

        {etat === 'nonSignee' && <Alert severity="info">{t('suiviStage.nonSignee')}</Alert>}

        {etat === 'erreur' && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={charger} sx={{ minHeight: 44 }}>
                {t('suiviStage.reessayer')}
              </Button>
            }
          >
            {t('suiviStage.erreur')}
          </Alert>
        )}

        {etat === 'pret' && suivi && presence && (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h3" component="p" dir="auto" sx={{ fontSize: '1.15rem' }}>
                {presence.entreprise}
              </Typography>
              <Typography variant="body2" color="text.secondary" dir="auto">
                {[presence.poste, presence.ville].filter(Boolean).join(' · ')}
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                {presence.date_debut && presence.date_fin && (
                  <Chip size="small" variant="outlined" label={t('suiviStage.periode', { debut: enDate(presence.date_debut), fin: enDate(presence.date_fin) })} />
                )}
                {presence.etudiant && <Chip size="small" label={t('suiviStage.etudiant', { nom: presence.etudiant })} />}
                {presence.filiere && <Chip size="small" variant="outlined" label={presence.filiere} />}
              </Stack>
            </Box>

            <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper' }}>
              <Typography variant="subtitle2" color="text.secondary">
                {t('suiviStage.taux.titre')}
              </Typography>
              {suivi.taux.taux === null ? (
                <Typography variant="body2" sx={{ mt: 0.5 }} dir="auto">
                  {t('suiviStage.taux.aucune')}
                </Typography>
              ) : (
                <Stack direction="row" spacing={1.5} alignItems="baseline" useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                  <Typography sx={{ fontSize: '1.6rem', fontWeight: 700 }}>{`${suivi.taux.taux} %`}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('suiviStage.taux.detail', { presentes: suivi.taux.presentes, declarees: suivi.taux.declarees })}
                  </Typography>
                  {suivi.taux.absences > 0 && <Chip size="small" color="error" variant="outlined" label={t('suiviStage.taux.absences', { count: suivi.taux.absences })} />}
                </Stack>
              )}
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }} dir="auto">
                {t('suiviStage.taux.note')}
              </Typography>
            </Box>

            {peutEcrire && (
              <Box component="form" onSubmit={declarer}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  {t('suiviStage.presences.ajouter')}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} useFlexGap flexWrap="wrap">
                  <TextField
                    type="date"
                    size="small"
                    label={t('suiviStage.presences.date')}
                    value={declaration.date}
                    onChange={(evenement) => setDeclaration({ ...declaration, date: evenement.target.value })}
                    InputLabelProps={{ shrink: true }}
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
                    {t('suiviStage.presences.ajouter')}
                  </Button>
                </Stack>
              </Box>
            )}

            <Box>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                {t('suiviStage.presences.titre')}
              </Typography>
              {suivi.presences.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {t('suiviStage.presences.aucune')}
                </Typography>
              ) : (
                <Stack divider={<Divider flexItem />} spacing={0}>
                  {suivi.presences.map((ligne) => (
                    <Stack key={ligne.id} direction="row" spacing={1.5} alignItems="center" sx={{ py: 1 }}>
                      <Typography variant="body2" sx={{ minWidth: 110 }}>
                        {enDate(ligne.date)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 90 }}>
                        {t(`suiviStage.demiJournee.${ligne.demi_journee}`)}
                      </Typography>
                      <Chip size="small" color={COULEUR_STATUT[ligne.statut] ?? 'default'} label={t(`suiviStage.statut.${ligne.statut}`)} />
                      {ligne.motif && (
                        <Typography variant="body2" color="text.secondary" dir="auto" sx={{ flex: 1, minWidth: 0 }}>
                          {ligne.motif}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary" sx={{ marginInlineStart: 'auto' }}>
                        {t('suiviStage.presences.declareePar')} {t(`suiviStage.source.${ligne.source}`)}
                      </Typography>
                      {peutEcrire && (
                        <Button size="small" color="error" onClick={() => retirer(ligne)} sx={{ minHeight: 44 }}>
                          {t('suiviStage.presences.retirer')}
                        </Button>
                      )}
                    </Stack>
                  ))}
                </Stack>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                {t('suiviStage.jalons.titre')}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }} dir="auto">
                {t('suiviStage.jalons.aide')}
              </Typography>
              <Stack spacing={1.5}>
                {JALONS_STAGE.map((type) => {
                  const ligne = jalon(type);
                  return (
                    <Box key={type} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                      <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {t(`suiviStage.jalons.${type}`)}
                        </Typography>
                        {ligne?.fait_le ? (
                          <Chip size="small" color="success" label={t('suiviStage.jalons.fait', { date: enDate(String(ligne.fait_le).slice(0, 10)) })} />
                        ) : ligne?.en_retard ? (
                          <Chip size="small" color="warning" label={t('suiviStage.jalons.enRetard', { date: enDate(ligne.prevu_le) })} />
                        ) : (
                          <Chip size="small" variant="outlined" label={ligne?.prevu_le ? t('suiviStage.jalons.prevu', { date: enDate(ligne.prevu_le) }) : t('suiviStage.jalons.aFaire')} />
                        )}
                        {ligne?.commentaire && (
                          <Typography variant="body2" color="text.secondary" dir="auto">
                            {ligne.commentaire}
                          </Typography>
                        )}
                      </Stack>
                      {peutEcrire && (
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
                          <TextField
                            size="small"
                            label={t('suiviStage.jalons.commentaire')}
                            value={commentaires[type] ?? ''}
                            onChange={(evenement) => setCommentaires((valeurs) => ({ ...valeurs, [type]: evenement.target.value }))}
                            inputProps={{ dir: 'auto', maxLength: 500 }}
                            sx={{ flex: 1 }}
                          />
                          <Button variant="outlined" onClick={() => validerJalon(type)} sx={{ minHeight: 44 }}>
                            {t('suiviStage.jalons.valider')}
                          </Button>
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                {t('suiviStage.referent.titre')}
              </Typography>
              {presence.referent ? (
                <Typography variant="body2" dir="auto" sx={{ mt: 0.5 }}>
                  {presence.referent.nom}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {t('suiviStage.referentAucun')}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }} dir="auto">
                {t('suiviStage.referent.aide')}
              </Typography>
              {estAdmin && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
                  <TextField
                    select
                    size="small"
                    label={t('suiviStage.referent.choisir')}
                    value={referent}
                    onChange={(evenement) => setReferent(evenement.target.value)}
                    sx={{ minWidth: 260, flex: 1 }}
                  >
                    <MenuItem value="">—</MenuItem>
                    {enseignants.map((fiche) => (
                      <MenuItem key={fiche.id_user} value={fiche.id_user}>
                        {[fiche.user?.prenom, fiche.user?.nom].filter(Boolean).join(' ') || fiche.id_user}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button variant="outlined" onClick={enregistrerReferent} sx={{ minHeight: 44 }}>
                    {t('suiviStage.referent.enregistrer')}
                  </Button>
                </Stack>
              )}
            </Box>

            {peutEcrire && (
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  {t('suiviStage.lien.titre')}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }} dir="auto">
                  {t('suiviStage.lien.aide')}
                </Typography>
                {lienCoupe && (
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    {t('suiviStage.lien.coupe')}
                  </Alert>
                )}
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ mt: 1 }}>
                  <Chip size="small" color={suivi.lien.actif ? 'success' : 'default'} label={t(suivi.lien.actif ? 'suiviStage.lien.actif' : 'suiviStage.lien.inactif')} />
                  <Button variant="outlined" onClick={tirerLien} sx={{ minHeight: 44 }}>
                    {t(suivi.lien.actif ? 'suiviStage.lien.renouveler' : 'suiviStage.lien.tirer')}
                  </Button>
                  {suivi.lien.actif && (
                    <>
                      <Button variant="text" startIcon={<ContentCopy />} onClick={copierLien} sx={{ minHeight: 44 }}>
                        {t('suiviStage.lien.copier')}
                      </Button>
                      <Button variant="text" color="error" onClick={revoquerLien} sx={{ minHeight: 44 }}>
                        {t('suiviStage.lien.revoquer')}
                      </Button>
                    </>
                  )}
                </Stack>
                {suivi.lien.actif && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }} dir="auto">
                    {t('suiviStage.lien.renouvelerAide')}
                  </Typography>
                )}
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
