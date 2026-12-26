/**
 * Tableau du jour sous 700 px (EDT-09 P1, pas 6 ; plan § 4.7) : un sélecteur de ressource (selon le regroupement),
 * puis la liste des créneaux du jour de cette ressource, une carte par séance, « Libre » sinon. Mêmes gestes que la
 * grille, par les mêmes écoutes déléguées (`data-case`, `data-seance`) : toucher la carte, puis le créneau ; au clavier,
 * Espace, flèches haut et bas, Entrée. Changer de ressource garde la séance saisie, pour la poser ailleurs. Même
 * verdict (`data-verdict`, mot et raison courte) ; la pastille reste celle du tableau.
 */
import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import CarteTableau from './CarteTableau.jsx';
import { heureCourte, marqueDe } from './phrasesTableau.js';
import { texteDuVerdict } from './verdictsTableau.js';

const SANS_VERDICT = { actif: false, verdictDe: () => null };

/** La ligne montrée au départ : celle de la case active, sinon la première qui a une séance. */
const ligneDeDepart = (lignes, cleActive) =>
  lignes.find((r) => cleActive?.startsWith(`${r.cle}|`))?.cle ?? lignes.find((r) => r.ligne.compte > 0)?.cle ?? lignes[0]?.cle ?? null;

export default function ListeRessource({
  modele, rangees, textes, marques, mots, t, langue, verdicts = SANS_VERDICT, raisonCourte, gestes, enveloppe, peutEcrire = false,
}) {
  const lignes = useMemo(() => rangees.filter((r) => r.type === 'ligne'), [rangees]);
  const [choix, setChoix] = useState(null);
  const cle = lignes.some((r) => r.cle === choix) ? choix : ligneDeDepart(lignes, gestes?.cleActive);
  const rangee = lignes.find((r) => r.cle === cle);

  // Haut et bas vont d'un créneau à l'autre de la liste ; le reste (Espace, Entrée, Échap, jours) est celui du tableau
  const surTouche = (e) => {
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && rangee) {
      const i = rangee.cases.findIndex((c) => c.cle === gestes.cleActive);
      const autre = rangee.cases[Math.min(rangee.cases.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))];
      e.preventDefault();
      if (autre) gestes.aller(autre.cle);
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return;
    gestes.surTouche(e);
  };

  return (
    <Box className="tdj-etroit">
      <TextField
        select fullWidth size="small" label={t('etroit.ressource')} value={cle ?? ''} sx={{ mb: 1 }}
        onChange={(e) => setChoix(e.target.value)}
      >
        {lignes.map((r) => <MenuItem key={r.cle} value={r.cle}>{r.entete.visible}</MenuItem>)}
      </TextField>
      {rangee && (
        <div
          ref={enveloppe} className="tdj-enveloppe" onKeyDown={surTouche} onFocus={gestes.surFocus}
          onPointerDown={gestes.surPointeurBas} onClick={gestes.surClic}
        >
          <Box component="ul" aria-label={rangee.entete.nom} sx={{
            listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 0.5,
            '& .tdj-case': { border: 1, borderColor: 'divider', borderRadius: 1 }, '& .tdj-heure': { fontWeight: 600 },
          }}
          >
            {rangee.cases.map((laCase, j) => {
              const colonne = modele.colonnes[j];
              const v = verdicts.verdictDe(laCase.cle);
              const etat = v?.verdict ?? (verdicts.actif ? 'calcul' : undefined);
              const heure = `${heureCourte(colonne.heure_debut, langue)} – ${heureCourte(colonne.heure_fin, langue)}`;
              return (
                <li key={laCase.cle}>
                  <div
                    className="tdj-case" data-case={laCase.cle} data-verdict={etat} tabIndex={0}
                    style={{ minBlockSize: 44, cursor: peutEcrire ? 'pointer' : undefined }}
                  >
                    <span className="tdj-heure">{heure}</span>
                    {laCase.seances.map((s) => (
                      <CarteTableau
                        key={s.id_affectation} seance={s} texte={textes.cartes.get(s.id_affectation)} marque={marqueDe(s, marques)} mots={mots}
                      />
                    ))}
                    {!laCase.seances.length && laCase.prisPar.map((s) => (
                      <span key={s.id_affectation} className="tdj-pris">{textes.pris.get(s.id_affectation)?.nom}</span>
                    ))}
                    {!laCase.seances.length && !laCase.prisPar.length && <span className="tdj-details">{t('etroit.libre')}</span>}
                    {etat && <span className="tdj-verdict">{texteDuVerdict(v, mots, raisonCourte) || mots.verdict[etat]}</span>}
                  </div>
                </li>
              );
            })}
          </Box>
        </div>
      )}
    </Box>
  );
}
