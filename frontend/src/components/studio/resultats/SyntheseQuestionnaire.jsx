import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, CircularProgress, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { ArrowBack, Refresh } from '@mui/icons-material';
import { studioAPI } from '../../../services/studioApi';
import { localeEcran } from '../../../utils/dates';

/**
 * Synthèse d'un questionnaire non noté (QJE-14c, § 4.4), en chiffres. Le serveur décide de ce qui se
 * montre : hors de l'état « visible », il n'envoie aucune question. Les graphiques viendront en 14d.
 */

/** Tableau à deux dimensions : un nombre par choix, par note, par valeur ou par ligne de grille. */
function Tableau({ libelle, colonnes, lignes }) {
  return (
    <TableContainer tabIndex={0} role="group" aria-label={libelle}>
      <Table size="small" aria-label={libelle}>
        <TableHead>
          <TableRow>
            {colonnes.map((c, i) => (
              <TableCell key={c.cle} sx={{ textAlign: i ? 'end' : 'start' }}>
                <bdi>{c.texte}</bdi>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {lignes.map((l) => (
            <TableRow key={l.cle}>
              <TableCell component="th" scope="row" sx={{ textAlign: 'start', overflowWrap: 'anywhere' }}>
                <bdi>{l.texte}</bdi>
              </TableCell>
              {l.nombres.map((n, i) => (
                <TableCell key={colonnes[i + 1]?.cle ?? i} colSpan={l.etendue ?? 1} sx={{ textAlign: 'end', fontVariantNumeric: 'tabular-nums' }}>
                  {n}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

/** Colonnes et lignes du tableau, selon le type ; null pour les textes. `nombre` écrit une valeur dans la langue de l'écran. */
const tableauDe = (q, t, nombre) => {
  const s = (cle) => t(`questionnaires.synthese.${cle}`);
  const deux = (premiere, lignes) => ({ colonnes: [{ cle: 'a', texte: premiere }, { cle: 'n', texte: s('nombre') }], lignes });
  if (q.options) return deux(s('choix'), q.options.map((o) => ({ cle: o.id, texte: o.texte, nombres: [o.nombre] })));
  if (q.notes) {
    const dernier = q.notes.length - 1;
    const texte = (n, i) => [n.note, i === 0 ? q.libelle_min : i === dernier ? q.libelle_max : null].filter((x) => x !== null && x !== '').join(' · ');
    return deux(s('valeur'), q.notes.map((n, i) => ({ cle: n.note, texte: texte(n, i), nombres: [n.nombre] })));
  }
  if (q.valeurs) return deux(q.unite ? `${s('valeur')} (${q.unite})` : s('valeur'), q.valeurs.map((v) => ({ cle: v.valeur, texte: nombre(v.valeur), nombres: [v.nombre] })));
  if (q.lignes) {
    const entetes = q.lignes.find((l) => l.colonnes)?.colonnes ?? [];
    return {
      colonnes: [{ cle: 'a', texte: s('ligne') }, ...entetes.map((c) => ({ cle: c.id, texte: c.texte }))],
      lignes: q.lignes.map((l) => (l.etat === 'visible' ? { cle: l.id, texte: l.texte, nombres: l.colonnes.map((c) => c.nombre) } : { cle: l.id, texte: l.texte, nombres: [s('questionPasAssez')], etendue: Math.max(1, entetes.length) })),
    };
  }
  return null;
};

function Question({ question: q }) {
  const { t, i18n } = useTranslation();
  // 15 chiffres : les décimales saisies restent, sans les restes de calcul d'une médiane (0,15000000000000002)
  const format = new Intl.NumberFormat(localeEcran(i18n.language), { maximumSignificantDigits: 15 });
  const nombre = (valeur) => format.format(valeur);
  const tableau = q.etat === 'visible' && q.reponses > 0 ? tableauDe(q, t, nombre) : null;
  return (
    <Paper variant="outlined" component="section" sx={{ p: 2, borderRadius: 3 }}>
      <Typography variant="subtitle1" component="h3" dir="auto" sx={{ fontWeight: 600, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {q.enonce}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {q.etat !== 'visible' ? t('questionnaires.synthese.questionPasAssez') : q.reponses ? t('questionnaires.passations.reponses', { count: q.reponses }) : t('questionnaires.synthese.aucuneReponse')}
      </Typography>
      {q.reponses > 0 && q.type === 'numerique' && (
        <Typography variant="body2" sx={{ mb: 1 }}>
          {['minimum', 'mediane', 'maximum'].map((cle) => t(`questionnaires.synthese.${cle}`, { valeur: nombre(q[cle]) })).join(' · ')}
        </Typography>
      )}
      {tableau && <Tableau libelle={q.enonce} {...tableau} />}
      {q.textes?.length > 0 && (
        <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, paddingInlineStart: 2.5 }}>
          {q.textes.map((texte, i) => (
            <Typography key={i} component="li" variant="body2" dir="auto" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
              {texte}
            </Typography>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

export default function SyntheseQuestionnaire({ idSession, onRetour }) {
  const { t } = useTranslation();
  const [synthese, setSynthese] = useState(null);
  const [erreur, setErreur] = useState(null);
  const titre = useRef(null);

  const charger = useCallback(
    () =>
      studioAPI
        .synthese(idSession)
        .then((s) => {
          setSynthese(s);
          setErreur(null);
        })
        .catch((e) => setErreur(e.message)),
    [idSession]
  );
  useEffect(() => {
    charger();
  }, [charger]);
  useEffect(() => {
    if (synthese?.session) titre.current?.focus();
  }, [synthese?.session?.id_session]);

  return (
    <Box>
      <Stack direction="row" spacing={1} justifyContent="space-between" sx={{ mb: 1 }}>
        <Button startIcon={<ArrowBack sx={{ '[dir="rtl"] &': { transform: 'scaleX(-1)' } }} />} onClick={onRetour} sx={{ minHeight: 44 }}>
          {t('questionnaires.synthese.retour')}
        </Button>
        <Button startIcon={<Refresh />} onClick={charger} sx={{ minHeight: 44 }}>
          {t('questionnaires.synthese.actualiser')}
        </Button>
      </Stack>
      {erreur && <Alert severity="warning">{erreur}</Alert>}
      {!synthese && !erreur && <CircularProgress aria-label={t('common.loading')} />}
      {synthese && (
        <Stack spacing={2}>
          <Box>
            <Typography ref={titre} tabIndex={-1} variant="h5" component="h2" dir="auto" sx={{ fontWeight: 700, overflowWrap: 'anywhere', '&:focus': { outline: 'none' } }}>
              {`${t('questionnaires.synthese.titre')} · ${synthese.session.titre}`}
            </Typography>
            <Typography color="text.secondary">{t('questionnaires.synthese.participation', { reponses: synthese.reponses, effectif: synthese.effectif })}</Typography>
          </Box>
          {synthese.etat !== 'visible' && <Alert severity="info">{t(`questionnaires.synthese.${synthese.etat}`)}</Alert>}
          {(synthese.questions ?? []).map((q) => (
            <Question key={q.id_question} question={q} />
          ))}
        </Stack>
      )}
    </Box>
  );
}
