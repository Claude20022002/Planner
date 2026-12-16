// Rôle : une question de classe et sa réponse ; signaler et retirer sont derrière « Plus », dans l'en-tête.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { maintenantEcole } from '../../../../../shared/dates.js';
import Ecran, { Message } from '../../../board/Ecran';
import { cleErreur, idValide, lireClasse, libelleAuteur, libelleEtat } from '../../../questions/logique';
import { chargerFil, retirerQuestion, signalerQuestion } from '../../../questions/api';
import MenuFil from '../../../questions/MenuFil';
import { textesQuestions } from '../../../questions/textes';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import ErreurAnnoncee from '../../../ui/ErreurAnnoncee';
import confirmer from '../../../ui/confirmer';
import { SqueletteCarte } from '../../../ui/Squelette';
import { jourEtHeure } from '../../../quand';

const dateLongue = (iso, langue) => (iso ? jourEtHeure(maintenantEcole(iso), langue, { day: 'numeric', month: 'long' }) : '');

export default function FilDeQuestion() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const tx = textesQuestions(i18n.language).questions;
  const classe = lireClasse(typeof params.classe === 'string' ? params.classe : '');
  const idQuestion = typeof params.fil === 'string' ? params.fil : '';
  const idCours = classe?.idCours;
  const idGroupe = classe?.idGroupe;
  const [etat, setEtat] = useState({ fil: null, chargement: true, erreur: false, horsLigne: false, cle: null });
  const [retrait, setRetrait] = useState({ envoi: false, erreur: false });
  const [essai, setEssai] = useState(0);
  // Changement de fil : on remet l'écran pendant le rendu, pas dans un effet (le lint l'interdit).
  const cleFil = `${idCours ?? ''}-${idGroupe ?? ''}-${idQuestion}`;
  const [cleVue, setCleVue] = useState(cleFil);
  if (cleVue !== cleFil) {
    setCleVue(cleFil);
    setEtat({ fil: null, chargement: true, erreur: false, horsLigne: false, cle: null });
    setRetrait({ envoi: false, erreur: false });
  }
  const invalide = !idCours || !idGroupe || !idValide(idQuestion);

  useEffect(() => {
    if (invalide) return undefined;
    let fini = false;
    (async () => {
      try {
        const fil = await chargerFil(idCours, idGroupe, idQuestion);
        if (!fini) setEtat({ fil, chargement: false, erreur: false, horsLigne: false, cle: null });
      } catch (erreur) {
        if (fini) return;
        const cle = cleErreur(erreur);
        setEtat((e) => ({
          fil: e.fil,
          chargement: false,
          erreur: cle !== 'hors_ligne' && !e.fil,
          horsLigne: cle === 'hors_ligne',
          cle,
        }));
      }
    })();
    return () => {
      fini = true;
    };
  }, [idCours, idGroupe, idQuestion, invalide, essai]);

  const recharger = () => {
    setEtat({ fil: null, chargement: true, erreur: false, horsLigne: false, cle: null });
    setEssai((n) => n + 1);
  };

  const { fil, horsLigne } = etat;
  const chargement = !invalide && etat.chargement;
  const erreur = invalide || etat.erreur;
  const cle = invalide ? 'indisponible' : etat.cle;
  const langue = i18n.language;

  /** Rejetée avec la phrase à montrer dans le menu */
  const envoyerSignalement = async (cible, motif) => {
    try {
      const recu = await signalerQuestion(idCours, idGroupe, idQuestion, { cible, motif });
      if (recu?.transmis) return;
    } catch (erreurEnvoi) {
      if (cleErreur(erreurEnvoi) === 'hors_ligne') throw new Error(tx.fil.signalement.horsLigne);
    }
    throw new Error(tx.fil.signalement.erreur);
  };

  /** `fermer` : le menu reste ouvert derrière la question, il se ferme quand on confirme */
  const demanderRetrait = (fermer) => confirmer({
    titre: tx.fil.retirer,
    message: tx.fil.retirerConfirme,
    annuler: tx.fil.annuler,
    action: tx.fil.retirerOui,
    surAction: () => {
      fermer();
      retirer();
    },
  });

  const retirer = async () => {
    setRetrait({ envoi: true, erreur: false });
    try {
      await retirerQuestion(classe.idCours, classe.idGroupe, idQuestion);
      router.back();
    } catch {
      setRetrait({ envoi: false, erreur: true });
    }
  };

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={fil?.titre ? Array.from(fil.titre).slice(0, 40).join('') : tx.titre} retour={retour} droite={fil ? <MenuFil key={cleFil} fil={fil} tx={tx} onSignaler={envoyerSignalement} onRetirer={demanderRetrait} /> : null} espaces={false}>
      <ScrollView className="flex-1 bg-fond" contentContainerStyle={{ paddingBottom: margeBas + 24, paddingHorizontal: 16, paddingTop: 12, gap: 16 }}>
        {chargement && !fil ? (
          <View accessible accessibilityRole="progressbar" accessibilityLabel={tx.fil.chargement}>
            <SqueletteCarte />
          </View>
        ) : null}
        {(erreur || horsLigne) && !fil && !chargement ? (
          <View className="gap-3">
            <Message>{horsLigne ? tx.fil.horsLigne : (cle === 'indisponible' ? tx.liste.indisponible : tx.fil.echec)}</Message>
            <Appui onPress={recharger} haptique accessibilityRole="button" accessibilityLabel={tx.fil.reessayer} exterieur="self-start" className="min-h-[48px] justify-center bg-accent rounded-pilule px-4 py-3">
              <Text className="text-sur-accent font-demi text-base">{tx.fil.reessayer}</Text>
            </Appui>
          </View>
        ) : null}

        {fil ? (
          <>
            <Text className="text-lettre-attenuee font-texte text-sm">{tx.confidentialite}</Text>
            {horsLigne ? <Message discret>{tx.fil.horsLigne}</Message> : null}
            <View className="bg-cellule rounded-carte p-4 gap-2">
              <Text className="text-lettre-attenuee font-texte text-sm">
                {[libelleEtat(fil.etat, tx), libelleAuteur(fil.auteur, tx), dateLongue(fil.cree_le, langue)].filter(Boolean).join(', ')}
              </Text>
              <Text className="text-lettre font-demi text-lg">{fil.titre}</Text>
              <Text className="text-lettre font-texte text-base leading-6">{fil.texte}</Text>
            </View>

            <View className="bg-cellule rounded-carte p-4 gap-2" accessibilityLabel={tx.fil.reponse}>
              <Text className="text-lettre-attenuee font-demi text-sm">{tx.fil.reponse}</Text>
              {fil.reponse ? (
                <>
                  <Text className="text-lettre font-texte text-base leading-6">{fil.reponse.texte}</Text>
                  <Text className="text-lettre-attenuee font-texte text-sm">
                    {[libelleAuteur(fil.reponse.auteur, tx), dateLongue(fil.reponse.cree_le, langue)].filter(Boolean).join(', ')}
                  </Text>
                </>
              ) : (
                <Text className="text-lettre font-texte text-base">{tx.fil.sansReponse}</Text>
              )}
            </View>

            <ErreurAnnoncee>{retrait.erreur ? tx.fil.retirerErreur : ''}</ErreurAnnoncee>
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
