// Rôle : fiche d'un projet côté enseignant (MOB-23, lot 4) : état, rattachement, description ; « Publier le projet » avec son effet écrit avant le bouton, si le brouillon a un groupe et un jalon ; jalons et leurs livrables, ou la phrase qui dit qu'aucun n'est demandé.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import BoutonEntete from '../../ui/BoutonEntete';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import ErreurAction from '../../ui/ErreurAction';
import Appui from '../../ui/Appui';
import EnvoiReussi from '../../ui/EnvoiReussi';
import { phraseRefus } from '../../refus/phrase';
import { jour } from '../../quand';
import { libelleRattachement } from '../../projets/lire';
import { chargerProjetEnseignant, publierProjet } from '../../enseignant/projets/api';
import { publiable } from '../../enseignant/projets/formulaire';
import RendusJalon from '../../enseignant/projets/RendusJalon';

const reponsePerdue = (e) => !e?.statut || e.statut >= 500 || e.statut === 408;

export default function ProjetEnseignant() {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.projetsEnseignant.${cle}`, options);
  const router = useRouter();
  const { id, cree } = useLocalSearchParams();
  const [projet, setProjet] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [recu, setRecu] = useState(cree === '1' ? tx('brouillonEnregistre') : '');
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [ouvert, setOuvert] = useState(null);
  const numero = useRef(0);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    try {
      const lu = await chargerProjetEnseignant(id);
      if (ici !== numero.current) return;
      setProjet(lu);
      setLecture(lu ? null : 'introuvable');
    } catch (e) {
      if (ici !== numero.current) return;
      setLecture(classerLecture(e));
      setRecu(''); // sinon la coche reviendrait, annoncée une seconde fois, à la relecture
    }
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const publier = async () => {
    if (envoi) return;
    setRefus('');
    setEnvoi(true);
    try {
      await publierProjet(id);
      const phrase = tx('projetPublie');
      setRecu(phrase);
      charger();
    } catch (e) {
      setRefus(reponsePerdue(e) ? tx('publicationNonConfirmee') : phraseRefus(t, e, 'app.projetsEnseignant.publicationNonConfirmee'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={projet?.titre || tx('titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture === 'chargement' ? <EtatLecture etat="chargement" /> : null}
      {lecture === 'introuvable' ? <EtatLecture etat="introuvable" phrase={tx('introuvable')} /> : null}
      {lecture && !['chargement', 'introuvable'].includes(lecture) ? <EtatLecture etat={lecture} phrase={tx('echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!lecture && projet ? (
        <ScrollView contentContainerStyle={{ gap: 12, padding: 16, paddingBottom: 32 }}>
          <EnvoiReussi>{recu}</EnvoiReussi>
          {projet.etat ? <Text className="font-texte text-sm text-lettre-attenuee">{tx(projet.etat)}</Text> : null}
          {projet.rattachement ? <Text className="font-texte text-base text-lettre">{libelleRattachement(projet.rattachement, t)}</Text> : null}
          {projet.description ? <Text className="font-texte text-base leading-6 text-lettre">{projet.description}</Text> : null}
          {projet.gerable && projet.etat === 'brouillon' ? (
            <View className="gap-2">
              {publiable(projet) ? (
                <>
                  <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx('effetPublication')}</Text>
                  {refus ? <ErreurAction>{refus}</ErreurAction> : null}
                  <BoutonEnvoi titre={tx('publier')} onPress={publier} envoi={envoi} />
                </>
              ) : <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx('publicationImpossible')}</Text>}
            </View>
          ) : null}
          <Text className="font-demi text-base text-lettre" accessibilityRole="header">{tx('jalons')}</Text>
          {!projet.jalons.length ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('aucunJalon')}</Text> : null}
          {projet.jalons.map((j) => (
            <View key={j.id} className="gap-2 rounded-commande border border-filet p-3">
              <Text className="font-demi text-base text-lettre">{j.titre}</Text>
              <Text className="font-texte text-sm text-lettre-attenuee">{jour(j.date, i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
              {j.livrableDemande === false ? (
                <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{[tx('sansLivrable'), projet.gerable ? tx('demanderSurSite') : null].filter(Boolean).join(' ')}</Text>
              ) : ouvert === j.id ? <RendusJalon idProjet={projet.id} jalon={j} /> : (
                <Appui onPress={() => setOuvert(j.id)} accessibilityRole="button" accessibilityLabel={`${tx('livrables')}, ${j.titre}`} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
                  <Text className="font-demi text-base text-lettre">{tx('livrables')}</Text>
                </Appui>
              )}
            </View>
          ))}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
