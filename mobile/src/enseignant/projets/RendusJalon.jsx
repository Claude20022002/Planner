// Rôle : livrables d'un jalon pour l'encadrant ou le responsable (MOB-23, lot 4) : filtre Rendus, En retard, À rendre, Sans équipe ; page suivante ; un fichier s'ouvre dans l'aperçu de l'application, un lien dans le navigateur ; 403 dit qui peut voir.
import { useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Choix from '../../formulaire/Choix';
import Appui from '../../ui/Appui';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import { formaterPoids } from '../../apercu/signatures';
import { adresseOuverte } from '../../espaces/ouvrir';
import { ETATS_RENDUS, chargerRendus } from './api';
import { routeApercuRendu } from './fichiers';

function Bouton({ libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
      <Text className="font-demi text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}

export default function RendusJalon({ idProjet, jalon }) {
  const { t } = useTranslation();
  const tx = (cle, options) => t(`app.projetsEnseignant.${cle}`, options);
  const router = useRouter();
  const [etat, setEtat] = useState('rendu');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState({ rendus: [], attendus: [], suite: false });
  const [lecture, setLecture] = useState('chargement');
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    chargerRendus(idProjet, jalon.id, { page, etat }).then(
      (lu) => {
        if (!actif) return;
        setListe((l) => (page === 1 ? lu : { ...lu, rendus: [...l.rendus, ...lu.rendus], attendus: [...l.attendus, ...lu.attendus] }));
        setLecture(null);
      },
      (e) => actif && setLecture(e?.statut === 403 ? 'interdit' : classerLecture(e)),
    );
    return () => { actif = false; };
  }, [idProjet, jalon.id, page, etat, essai]);

  const choisirEtat = (cle) => {
    setLecture('chargement');
    setPage(1);
    setEtat(cle);
  };

  const options = ETATS_RENDUS.map((cle) => ({ id: cle, nom: tx(`etats.${cle}`) }));
  const vide = !liste.rendus.length && !liste.attendus.length;
  return (
    <View className="gap-3">
      <Choix libelle={jalon.titre} options={options} valeur={etat} onChoisir={choisirEtat} defilant />
      {lecture === 'chargement' ? <EtatLecture etat="chargement" /> : null}
      {lecture === 'interdit' ? <EtatLecture etat="vide" phrase={tx('rendusInterdits')} /> : null}
      {lecture && lecture !== 'chargement' && lecture !== 'interdit' ? (
        <EtatLecture etat={lecture} phrase={tx('rendusEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => { setLecture('chargement'); setEssai((n) => n + 1); }} />
      ) : null}
      {!lecture && vide ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('aucunRendu')}</Text> : null}
      {!lecture ? liste.rendus.map((r) => {
        const poids = formaterPoids(r.fichier?.taille);
        const qui = r.deposant || (r.equipe ? tx('equipe', { numero: r.equipe }) : '');
        return (
          <View key={r.id} className="gap-2 rounded-commande border border-filet p-3">
            <Text className="font-demi text-base text-lettre">{qui}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{[r.papier ? tx('papier') : r.fichier?.nom || null, r.retard ? tx('retard') : null].filter(Boolean).join(', ')}</Text>
            {r.fichier ? <Bouton libelle={poids ? t('app.devoirsEnseignant.telecharger', { poids }) : tx('ouvrirRendu')} onPress={() => router.push(routeApercuRendu(idProjet, jalon.id, r))} /> : null}
            {r.lien && adresseOuverte(r.lien) ? <Bouton libelle={tx('ouvrirLien')} onPress={() => Linking.openURL(r.lien).catch(() => {})} /> : null}
          </View>
        );
      }) : null}
      {!lecture ? liste.attendus.map((a) => (
        <Text key={a.cle} className="font-texte text-base text-lettre">{a.nom || tx('equipe', { numero: a.equipe })}</Text>
      )) : null}
      {!lecture && liste.suite ? <Bouton libelle={tx('plusRendus')} onPress={() => setPage((p) => p + 1)} /> : null}
    </View>
  );
}
