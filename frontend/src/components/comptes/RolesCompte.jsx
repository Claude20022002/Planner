/** Panneau « Rôles » d'un compte (ADM-01, § 4.6) : une case par rôle, les portées des rôles 4, 9 et 11
 *  et la date de fin de l'observateur. Les règles de cumul viennent du catalogue du serveur : le site
 *  les affiche et grise ce que le serveur refuse, il n'en décide aucune (RI-34, § 7). */
import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel,
  IconButton, InputLabel, MenuItem, Select, Stack, TextField, Typography,
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { filiereAPI, userAPI } from '../../services/api';

// Liste du serveur (config/referentiel.js) : il refuse tout autre cycle, la liste n'est qu'une aide
const CYCLES = ['prepa', 'licence', 'ingenieur', 'master', 'executive'];
const PORTEE_VIDE = { type: 'ecole', id_filiere: '', niveau: '', cycle: '' };

const enPortee = (p) => ({ type: p.type, id_filiere: p.id_filiere ?? '', niveau: p.niveau ?? '', cycle: p.cycle ?? '' });

export default function RolesCompte({ compte, moi, onFerme, onSucces }) {
  const { t } = useTranslation();
  const [catalogue, setCatalogue] = useState([]);
  const [roles, setRoles] = useState([]);
  const [echus, setEchus] = useState([]);
  const [portees, setPortees] = useState({});
  const [finLe, setFinLe] = useState('');
  const [filieres, setFilieres] = useState([]);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const estMoi = compte.id_user === moi?.id_user;
  const libelle = (code) => t('roles.' + code, { defaultValue: code });

  useEffect(() => {
    let vivant = true;
    (async () => {
      try {
        const [donnees, liste] = await Promise.all([userAPI.getRoles(compte.id_user), filiereAPI.getTous()]);
        if (!vivant) return;
        const parRole = {};
        for (const role of donnees.roles) {
          const deRole = donnees.portees.filter((p) => p.role === role).map(enPortee);
          if (donnees.catalogue.find((c) => c.code === role)?.aPortee) parRole[role] = deRole.length ? deRole : [{ ...PORTEE_VIDE }];
        }
        setCatalogue(donnees.catalogue);
        setRoles(donnees.roles);
        setEchus(donnees.echus ?? []);
        setPortees(parRole);
        setFinLe(donnees.fin_le ? String(donnees.fin_le).slice(0, 10) : '');
        setFilieres(Array.isArray(liste) ? liste : liste.data ?? []);
      } catch (err) {
        if (vivant) setErreur(err.response?.data?.error || t('roles.panneau.erreurChargement'));
      }
    })();
    return () => { vivant = false; };
  }, [compte.id_user, t]);

  const regle = (code) => catalogue.find((c) => c.code === code);
  const seul = roles.find((r) => regle(r)?.seul);
  const bloque = (code) => estMoi || (Boolean(seul) && seul !== code);
  const basculer = (code) => setRoles((liste) => (liste.includes(code) ? liste.filter((r) => r !== code) : [...liste, code]));
  const changerPortee = (role, index, champ, valeur) =>
    setPortees((toutes) => ({ ...toutes, [role]: toutes[role].map((p, i) => (i === index ? { ...p, [champ]: valeur } : p)) }));
  const ajouterPortee = (role) => setPortees((toutes) => ({ ...toutes, [role]: [...toutes[role], { ...PORTEE_VIDE }] }));
  const retirerPortee = (role, index) => setPortees((toutes) => ({ ...toutes, [role]: toutes[role].filter((_, i) => i !== index) }));

  // Ce que le serveur refusera, dit avant l'envoi (§ 4.6, RI-34)
  const motifs = [];
  if (estMoi) motifs.push(t('roles.panneau.motif.soiMeme'));
  if (seul && roles.length > 1) motifs.push(t('roles.panneau.motif.seul', { role: libelle(seul) }));
  for (const code of roles) {
    const r = regle(code);
    if (r?.exclusif.some((autre) => roles.includes(autre))) motifs.push(t('roles.panneau.motif.exclusif', { role: libelle(code) }));
    if (r?.aPortee && !(portees[code] ?? []).length) motifs.push(t('roles.panneau.motif.portee', { role: libelle(code) }));
    if (r?.aPortee && (portees[code] ?? []).some((p) => ['filiere', 'filiere_niveau'].includes(p.type) && !p.id_filiere)) {
      motifs.push(t('roles.panneau.motif.filiere'));
    }
  }
  if (roles.includes('observateur') && !(finLe && new Date(finLe) > new Date())) motifs.push(t('roles.panneau.motif.dateFin'));

  const enregistrer = async () => {
    setEnvoi(true);
    setErreur('');
    try {
      const corps = {
        roles,
        portees: roles.filter((role) => regle(role)?.aPortee).flatMap((role) => (portees[role] ?? []).map((p) => ({
          role,
          type: p.type,
          id_filiere: ['filiere', 'filiere_niveau'].includes(p.type) ? Number(p.id_filiere) || null : null,
          niveau: p.type === 'filiere_niveau' ? p.niveau : null,
          cycle: p.type === 'cycle' ? p.cycle : null,
        }))),
        fin_le: roles.includes('observateur') ? finLe : null,
      };
      await userAPI.setRoles(compte.id_user, corps);
      onSucces(t('roles.panneau.enregistre'));
      onFerme();
    } catch (err) {
      setErreur(err.response?.data?.error || err.message || t('roles.panneau.erreurChargement'));
    } finally {
      setEnvoi(false);
    }
  };

  const nom = `${compte.prenom} ${compte.nom}`;
  return (
    <Dialog open onClose={onFerme} fullWidth maxWidth="sm">
      <DialogTitle>{t('roles.panneau.titre')} — {nom}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">{t('roles.panneau.description')}</Typography>
          {echus.length > 0 && <Alert severity="info">{t('roles.panneau.echus', { roles: echus.map(libelle).join(', ') })}</Alert>}
          {erreur && <Alert severity="error" onClose={() => setErreur('')}>{erreur}</Alert>}
          {catalogue.length === 0 && !erreur && <Typography variant="body2">{t('roles.panneau.chargement')}</Typography>}
          {catalogue.map((r) => (
            <Box key={r.code}>
              <FormControlLabel
                control={<Checkbox checked={roles.includes(r.code)} onChange={() => basculer(r.code)} disabled={bloque(r.code)} />}
                label={libelle(r.code)}
              />
              {roles.includes(r.code) && r.aPortee && (
                <Box sx={{ pl: 4 }}>
                  <Typography variant="caption" color="text.secondary">{t('roles.panneau.porteesDe', { role: libelle(r.code) })}</Typography>
                  {(portees[r.code] ?? []).map((p, index) => (
                    <Stack direction="row" spacing={1} key={index} sx={{ mt: 1, alignItems: 'center' }}>
                      <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>{t('roles.panneau.type')}</InputLabel>
                        <Select label={t('roles.panneau.type')} value={p.type} onChange={(e) => changerPortee(r.code, index, 'type', e.target.value)} disabled={estMoi}>
                          {['ecole', 'filiere', 'filiere_niveau', 'cycle'].map((type) => (
                            <MenuItem key={type} value={type}>{t('roles.panneau.types.' + type)}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {['filiere', 'filiere_niveau'].includes(p.type) && (
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                          <InputLabel>{t('roles.panneau.filiere')}</InputLabel>
                          <Select label={t('roles.panneau.filiere')} value={p.id_filiere} onChange={(e) => changerPortee(r.code, index, 'id_filiere', e.target.value)} disabled={estMoi}>
                            {filieres.map((f) => <MenuItem key={f.id_filiere} value={f.id_filiere}>{f.code_filiere}</MenuItem>)}
                          </Select>
                        </FormControl>
                      )}
                      {p.type === 'filiere_niveau' && (
                        <TextField size="small" label={t('roles.panneau.niveau')} value={p.niveau} onChange={(e) => changerPortee(r.code, index, 'niveau', e.target.value)} disabled={estMoi} />
                      )}
                      {p.type === 'cycle' && (
                        <FormControl size="small" sx={{ minWidth: 130 }}>
                          <InputLabel>{t('roles.panneau.cycle')}</InputLabel>
                          <Select label={t('roles.panneau.cycle')} value={p.cycle} onChange={(e) => changerPortee(r.code, index, 'cycle', e.target.value)} disabled={estMoi}>
                            {CYCLES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                          </Select>
                        </FormControl>
                      )}
                      <IconButton onClick={() => retirerPortee(r.code, index)} aria-label={t('roles.panneau.retirerPortee')} disabled={estMoi}>
                        <Delete />
                      </IconButton>
                    </Stack>
                  ))}
                  <Button size="small" startIcon={<Add />} onClick={() => ajouterPortee(r.code)} disabled={estMoi} sx={{ mt: 1 }}>
                    {t('roles.panneau.ajouterPortee')}
                  </Button>
                </Box>
              )}
              {roles.includes('observateur') && r.code === 'observateur' && (
                <Box sx={{ pl: 4 }}>
                  <TextField size="small" type="date" label={t('roles.panneau.finLe')} value={finLe}
                    onChange={(e) => setFinLe(e.target.value)} disabled={estMoi} InputLabelProps={{ shrink: true }} helperText={t('roles.panneau.finAide')} />
                </Box>
              )}
            </Box>
          ))}
          {motifs.length > 0 && <Alert severity="warning">{motifs.map((m) => <div key={m}>{m}</div>)}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onFerme}>{t('roles.panneau.annuler')}</Button>
        <Button variant="contained" onClick={enregistrer} disabled={envoi || motifs.length > 0 || catalogue.length === 0}>
          {t('roles.panneau.enregistrer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
