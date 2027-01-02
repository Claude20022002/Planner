/**
 * Onglet « Problèmes » du studio (EDT-09 P2, avenant 1, § 4.5.3 ; avenant 2, § 8.2) : ce que calcule le serveur,
 * rangé en sections, cherchable, avec ses corrections. S2 le monte et lui passe : `semaine`, `actions` (un geste
 * par action de correction), `actualiser` (change après « Appliquer »), `changementsEnAttente`, `compte` (pour la
 * clé des ignorés) ; il reçoit le compte par `surCompte(problemes, bloquants)`. L'onglet ne lit ni n'écrit le lot.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import './textes.js';
import useProblemes from './useProblemes.js';
import { compteOnglet, filtrerSections } from './filtre.js';
import { basculerIgnore, cleIgnores, ecrireIgnores, lireIgnores } from './ignores.js';
import { texteDe } from './phrases.js';
import { EtatsProblemes, LigneCalcul } from './EtatsProblemes.jsx';
import RechercheProblemes from './RechercheProblemes.jsx';
import SectionProblemes from './SectionProblemes.jsx';

export default function OngletProblemes({ semaine, actions = {}, actualiser = 0, changementsEnAttente = 0, compte, surCompte }) {
  const { t, i18n } = useTranslation();
  const { etat, donnees, enCours, recharger } = useProblemes({ semaine, actualiser });
  const [recherche, setRecherche] = useState('');
  const [aFocaliser, setAFocaliser] = useState(null);
  const cle = cleIgnores(compte, donnees?.semaine ?? semaine);
  const [ignores, setIgnores] = useState(() => lireIgnores(cle));
  useEffect(() => setIgnores(lireIgnores(cle)), [cle]);

  const langue = i18n.language;
  const ctx = useMemo(() => ({ t, existe: (c) => i18n.exists(c), langue, libelles: donnees?.libelles }), [t, i18n, langue, donnees]);
  const toutes = useMemo(() => donnees?.sections ?? [], [donnees]);
  const sections = useMemo(() => filtrerSections(toutes, { recherche, ignores, texteDe: (p) => texteDe(p, ctx) }), [toutes, recherche, ignores, ctx]);
  const { problemes, bloquants } = useMemo(() => compteOnglet(toutes, ignores), [toutes, ignores]);
  useEffect(() => {
    if (etat === 'pret') surCompte?.(problemes, bloquants);
  }, [etat, problemes, bloquants, surCompte]);

  const ignorer = useCallback((id) => {
    setIgnores((avant) => {
      const apres = basculerIgnore(avant, id);
      ecrireIgnores(cle, apres);
      return apres;
    });
    setAFocaliser(id);
  }, [cle]);

  return (
    <Box component="section" aria-label={t('studioPlanification.problemes.region')} aria-busy={enCours} sx={{ paddingBlock: 1 }}>
      {etat === 'pret' && (
        <>
          <LigneCalcul calculeLe={donnees.calcule_le} changementsEnAttente={changementsEnAttente} enCours={enCours} onActualiser={recharger} />
          {toutes.length > 0 && <RechercheProblemes valeur={recherche} onChange={setRecherche} />}
        </>
      )}
      <EtatsProblemes etat={etat} vide={etat === 'pret' && !sections.length} recherche={recherche} onReessayer={recharger} onEffacer={() => setRecherche('')} />
      {sections.map((s) => (
        <SectionProblemes key={s.cle} section={s} ctx={ctx} actions={actions} onIgnorer={ignorer} aFocaliser={aFocaliser} />
      ))}
    </Box>
  );
}
