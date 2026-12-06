/**
 * Conflits créés par une période saisonnière (EDT-02), regroupés par séance à déplacer : chaque groupe nomme
 * ses règles et ses séances (EP-4). « Proposer une place » marche toujours ; une fois la période confirmée
 * (réponse 15), la séance se coche pour le lot « à reprogrammer », sa place s'applique, ou elle se garde
 * avec une justification.
 */
import { useState } from 'react';
import { Box, Button, Checkbox, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import StateChip from '../../design-system/components/StateChip';
import { parSeance } from './horaires';

const P = 'gestion.horaires.conflits';

function Garde({ id, m, t }) {
  const [ouvert, setOuvert] = useState(false);
  const [raison, setRaison] = useState('');
  if (!ouvert) return <Button onClick={() => setOuvert(true)}>{t(`${P}.garder`)}</Button>;
  return (
    <Stack spacing={1} sx={{ width: '100%' }}>
      <TextField
        label={t(`${P}.justification`)}
        helperText={t(`${P}.justificationAide`)}
        value={raison}
        onChange={(e) => setRaison(e.target.value)}
        multiline
        minRows={2}
        autoFocus
      />
      <Box>
        <Button variant="outlined" disabled={m.envoi || !raison.trim()} onClick={() => m.garder(id, raison.trim())}>
          {t(`${P}.enregistrerGarde`)}
        </Button>
      </Box>
    </Stack>
  );
}

function Proposition({ id, m, t }) {
  const etat = m.propositions[id];
  if (!etat || etat.chargement) {
    return (
      <Button disabled={Boolean(etat?.chargement)} onClick={() => m.proposer(id)}>
        {t(`${P}.proposer`)}
      </Button>
    );
  }
  const p = etat.proposition;
  if (!p) {
    return (
      <Typography variant="body2" role="status">
        {t(`${P}.sansPlace`)}
      </Typography>
    );
  }
  const heures = `${p.heure_debut} – ${p.heure_fin}`;
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
      <Typography variant="body2" role="status">
        {p.nom_salle ? t(`${P}.proposition`, { heures, salle: p.nom_salle }) : t(`${P}.propositionDistance`, { heures })}
      </Typography>
      {m.apercu.periode.date_confirmee && (
        <Button variant="outlined" disabled={m.envoi} onClick={() => m.appliquer(id, p)}>
          {t(`${P}.appliquer`)}
        </Button>
      )}
    </Stack>
  );
}

const regle = (c, t) => t(`${P}.regles.${c.regle}`, { nom: c.enseignant ?? '', ecart: c.ecart, necessaire: c.necessaire });

function Groupe({ g, m, jour, t, confirmee }) {
  const nomSeance = g.seance ? `${g.seance.libelle}${g.seance.groupe ? ` · ${g.seance.groupe}` : ''}` : '';
  return (
    <Box component="li" sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
      <Typography variant="subtitle2" component="p">
        {jour(g.date)}
        {g.seance && ` · ${t(`${P}.aDeplacer`)} : ${nomSeance}`}
      </Typography>
      <Box component="ul" sx={{ m: 0, mt: 0.5, paddingInlineStart: 2.5 }}>
        {g.conflits.map((c, i) => (
          <Typography component="li" variant="body2" key={i}>
            {regle(c, t)} :{' '}
            {c.occupations
              .filter((o) => o.id !== g.id)
              .map((o) => o.libelle)
              .join(', ')}
          </Typography>
        ))}
      </Box>
      {g.garde && (
        <Box sx={{ mt: 1 }}>
          <StateChip>{t(`${P}.gardee`, { justification: g.garde.justification })}</StateChip>
        </Box>
      )}
      {g.id && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', mt: 1 }}>
          <Proposition id={g.id} m={m} t={t} />
          {confirmee && (
            <>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={m.choisies.includes(g.id)}
                    onChange={() => m.basculer(g.id)}
                    inputProps={{ 'aria-label': t(`${P}.choisir`, { cours: g.seance?.libelle ?? '', date: jour(g.date) }) }}
                  />
                }
                label={t(`${P}.choisirCourt`)}
              />
              {!g.garde && <Garde id={g.id} m={m} t={t} />}
            </>
          )}
        </Stack>
      )}
    </Box>
  );
}

export default function ConflitsHoraire({ m, jour, t }) {
  const { conflits, periode } = m.apercu;
  const confirmee = periode.date_confirmee;
  return (
    <Box component="section" aria-labelledby="titre-conflits-horaire">
      <Typography id="titre-conflits-horaire" variant="h3" component="h3" sx={{ fontSize: '1.1rem', mb: 0.5 }}>
        {t(`${P}.titre`)}
      </Typography>
      {conflits.length === 0 ? (
        <Typography variant="body2">{t(`${P}.aucun`)}</Typography>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {t(`${P}.aide`)} {!confirmee && t(`${P}.aideAvant`)}
          </Typography>
          <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {parSeance(conflits).map((g) => (
              <Groupe key={g.cle} g={g} m={m} jour={jour} t={t} confirmee={confirmee} />
            ))}
          </Stack>
        </>
      )}
    </Box>
  );
}
