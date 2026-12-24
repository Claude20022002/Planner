// Rôle : rédiger une annonce et choisir sa signature de service.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem, Skeleton, TextField, Typography } from '@mui/material';
import { AttachFile } from '@mui/icons-material';
import { useToast } from '../../contexts/ToastContext';
import { annonceAPI } from '../../services/api';
import { tailleFichier as taille } from './tailleFichier';

const TYPES_PIECE = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
const TAILLE_MAX = 5 * 1024 * 1024;
const SANS_SIGNATURE = 'aucune';
const FORMULAIRE_VIDE = { titre: '', corps: '', portee: '', id_cible: '', niveau: '', public: '', envoyer_email: false, id_signature: SANS_SIGNATURE, fichier: null };

/** Formulaire d'une nouvelle annonce : cibles proposées selon les droits (GET /annonces/cibles). */
export default function Redaction({ onFermer, onEnvoyee, modele = null }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [cibles, setCibles] = useState(null);
  const [f, setF] = useState(() => ({ ...FORMULAIRE_VIDE, titre: modele?.titre ?? '' }));
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const champFichier = useRef(null);

  useEffect(() => {
    annonceAPI
      .getCibles()
      .then((c) => {
        setCibles(c);
        // Groupe demandé (depuis « Mes classes »), s'il fait partie des cibles permises
        const groupe = c.portees.includes('groupe') && c.groupes.some((g) => g.id === modele?.id_groupe) ? modele.id_groupe : null;
        setF((x) => ({
          ...x,
          portee: groupe ? 'groupe' : c.portees[0] ?? '',
          id_cible: groupe ?? '',
          public: groupe && c.publics.includes('etudiants') ? 'etudiants' : c.publics[0] ?? '',
        }));
      })
      .catch((e) => setErreur(e?.message || t('annonces.erreur')));
  }, [t, modele]);

  const maj = (champ) => (e) => setF((x) => ({ ...x, [champ]: e.target.value }));
  const filiere = useMemo(() => cibles?.filieres.find((x) => String(x.id) === String(f.id_cible)), [cibles, f.id_cible]);

  const options = () => {
    if (!cibles) return [];
    if (f.portee === 'campus') return cibles.campus.map((c) => ({ id: c.id, label: c.nom }));
    if (f.portee === 'filiere' || f.portee === 'niveau') return cibles.filieres.map((x) => ({ id: x.id, label: `${x.code} · ${x.nom}` }));
    if (f.portee === 'groupe') return cibles.groupes.map((g) => ({ id: g.id, label: [g.nom, g.niveau].filter(Boolean).join(' · ') }));
    return [];
  };

  const choisirFichier = (e) => {
    const fichier = e.target.files?.[0] ?? null;
    e.target.value = '';
    if (!fichier) return;
    if (!TYPES_PIECE.includes(fichier.type)) return setErreur(t('annonces.form.typeFichier'));
    if (fichier.size > TAILLE_MAX) return setErreur(t('annonces.form.tailleFichier'));
    setErreur('');
    setF((x) => ({ ...x, fichier }));
  };

  const pret = f.titre.trim() && f.corps.trim() && f.portee && (f.portee === 'etablissement' || f.id_cible) && (f.portee !== 'niveau' || f.niveau);

  const envoyer = async () => {
    setEnvoi(true);
    setErreur('');
    try {
      const r = await annonceAPI.publier({
        titre: f.titre.trim(),
        corps: f.corps.trim(),
        portee: f.portee,
        id_cible: f.portee === 'etablissement' ? null : Number(f.id_cible),
        niveau: f.portee === 'niveau' ? f.niveau : null,
        public: f.public,
        envoyer_email: f.envoyer_email,
        ...(f.id_signature !== SANS_SIGNATURE && { id_signature: Number(f.id_signature) }),
      });
      if (f.fichier) {
        try {
          await annonceAPI.deposerPieceJointe(r.id, f.fichier);
        } catch {
          toast.warning(t('annonces.form.sansPiece'));
        }
      }
      toast.success(t('annonces.envoyee', { count: r.destinataires }));
      onEnvoyee();
      onFermer();
    } catch (e) {
      const code = e?.response?.data?.code;
      setErreur(code === 'SIGNATURE_INDISPONIBLE' || code === 'SIGNATURE_ID_INVALIDE'
        ? t('signaturesAnnonce.choisirAutre')
        : e?.message || t('annonces.erreurAction'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Dialog open onClose={envoi ? undefined : onFermer} maxWidth="sm" fullWidth aria-labelledby="redaction-titre">
      <DialogTitle id="redaction-titre">{t('annonces.nouvelle')}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
        {erreur && <Alert severity="error">{erreur}</Alert>}
        {!cibles && !erreur && <Skeleton variant="rectangular" height={200} />}
        {cibles && (
          <>
            <TextField label={t('annonces.form.titre')} value={f.titre} onChange={maj('titre')} inputProps={{ maxLength: 200 }} required autoFocus />
            <TextField label={t('annonces.form.corps')} value={f.corps} onChange={maj('corps')} inputProps={{ maxLength: 10000 }} required multiline minRows={4} />
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <TextField select label={t('annonces.form.portee')} value={f.portee} onChange={(e) => setF((x) => ({ ...x, portee: e.target.value, id_cible: '', niveau: '' }))}>
                {cibles.portees.map((p) => (
                  <MenuItem key={p} value={p}>{t(`annonces.portees.${p}`)}</MenuItem>
                ))}
              </TextField>
              {cibles.publics.length > 1 && (
                <TextField select label={t('annonces.form.public')} value={f.public} onChange={maj('public')}>
                  {cibles.publics.map((p) => (
                    <MenuItem key={p} value={p}>{t(`annonces.publics.${p}`)}</MenuItem>
                  ))}
                </TextField>
              )}
            </Box>
            {f.portee !== 'etablissement' && (
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: f.portee === 'niveau' ? '2fr 1fr' : '1fr' } }}>
                <TextField select label={t(`annonces.portees.${f.portee}`)} value={f.id_cible} onChange={(e) => setF((x) => ({ ...x, id_cible: e.target.value, niveau: '' }))} required>
                  {options().map((o) => (
                    <MenuItem key={o.id} value={o.id}>{o.label}</MenuItem>
                  ))}
                </TextField>
                {f.portee === 'niveau' && (
                  <TextField select label={t('annonces.form.niveau')} value={f.niveau} onChange={maj('niveau')} required disabled={!filiere}>
                    {(filiere?.niveaux ?? []).map((n) => (
                      <MenuItem key={n} value={n}>{n}</MenuItem>
                    ))}
                  </TextField>
                )}
              </Box>
            )}
            <TextField
              id="annonce-signature"
              select
              label={t('signaturesAnnonce.signature')}
              value={f.id_signature}
              onChange={maj('id_signature')}
              sx={{ '& .MuiInputBase-root .MuiSelect-select': { minHeight: '44px', boxSizing: 'border-box' } }}
            >
              <MenuItem value={SANS_SIGNATURE}>{t('signaturesAnnonce.aucune')}</MenuItem>
              {(cibles.signatures ?? []).map(({ id_signature, service }) => (
                <MenuItem key={id_signature} value={id_signature}><bdi>{service}</bdi></MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Button variant="outlined" startIcon={<AttachFile />} onClick={() => champFichier.current?.click()}>
                {f.fichier ? t('annonces.form.changerPiece') : t('annonces.form.piece')}
              </Button>
              <input ref={champFichier} type="file" hidden accept={TYPES_PIECE.join(',')} onChange={choisirFichier} />
              {f.fichier && (
                <Typography variant="body2" color="text.secondary">
                  {f.fichier.name} · {taille(f.fichier.size)}{' '}
                  <Button size="small" onClick={() => setF((x) => ({ ...x, fichier: null }))}>{t('annonces.form.retirerPiece')}</Button>
                </Typography>
              )}
            </Box>
            <FormControlLabel
              control={<Checkbox checked={f.envoyer_email} onChange={(e) => setF((x) => ({ ...x, envoyer_email: e.target.checked }))} />}
              label={t('annonces.form.email')}
            />
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onFermer} disabled={envoi}>{t('common.cancel')}</Button>
        <Button variant="contained" onClick={envoyer} disabled={!pret || envoi}>
          {envoi ? t('annonces.form.envoi') : t('annonces.form.envoyer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
