// Rôle : déposer une idée de projet. Elle paraît dans la Bibliothèque. Hors connexion, rien ne part.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { DIFFICULTES } from '../../../shared/avisStage.js';
import Ecran from '../board/Ecran';
import { chargerFilieres, deposerIdee } from '../api/donnees';
import { cleEchecIdee, motifsIdee, preparerDepot } from '../bibliotheque/idee';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import ChampTexte from '../formulaire/ChampTexte';
import Choix from '../formulaire/Choix';
import ListeChoix from '../formulaire/ListeChoix';
import RappelErreurs from '../formulaire/RappelErreurs';
import useErreursChamps from '../formulaire/useErreursChamps';
import BoutonEntete from '../ui/BoutonEntete';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { laisserMessage } from '../ui/messageLaisse';

const VIDE = { titre: '', description: '', id_filiere: null, niveau: '', semaines: '', difficulte: '' };

export default function Idee() {
  const { t } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [champs, setChamps] = useState(VIDE);
  const [filieres, setFilieres] = useState([]);
  const [etat, setEtat] = useState({ envoi: false, cle: null });
  const { erreurs, nombre, montrer, corriger, placer, defile } = useErreursChamps();

  useEffect(() => {
    let vivant = true;
    chargerFilieres().then((liste) => vivant && setFilieres(liste)).catch(() => vivant && setFilieres([]));
    return () => {
      vivant = false;
    };
  }, []);

  const maj = (cle) => (valeur) => {
    setChamps((c) => ({ ...c, [cle]: valeur }));
    corriger(cle);
  };

  const envoyer = async () => {
    const motifs = motifsIdee(champs);
    montrer(Object.fromEntries(motifs.map((motif) => [motif, t(`app.idee.champs.${motif}`)])), t('app.formulaire.aCorriger', { count: motifs.length }));
    if (motifs.length) {
      setEtat({ envoi: false, cle: null });
      return;
    }
    setEtat({ envoi: true, cle: null });
    const reseau = await Network.getNetworkStateAsync().catch(() => ({ isConnected: false }));
    const prepare = preparerDepot(champs, reseau);
    if (!prepare.envoi) {
      setEtat({ envoi: false, cle: prepare.cle });
      return;
    }
    try {
      await deposerIdee(prepare.corps);
      laisserMessage('idees', t('app.idee.merci'));
      router.back();
    } catch (erreur) {
      setEtat({ envoi: false, cle: cleEchecIdee(erreur) });
    }
  };

  const champ = (cle, props) => <ChampTexte value={champs[cle]} onChangeText={maj(cle)} erreur={erreurs[cle]} surPlace={placer(cle)} {...props} />;

  return (
    <Ecran titre={t('app.idee.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={defile} contentContainerStyle={{ paddingBottom: margeBas + 24 }} keyboardShouldPersistTaps="handled">
          <View className="gap-3 px-4 pt-4">
            <RappelErreurs nombre={nombre} />
            <Text className="font-texte text-base leading-6 text-lettre-attenuee">{t('app.idee.intro')}</Text>
            {champ('titre', { libelle: t('app.idee.titreChamp'), maxLength: 150 })}
            {champ('description', { libelle: t('app.idee.description'), aide: t('app.idee.descriptionAide'), maxLength: 2000, multiline: true, compteur: true })}
            {filieres.length ? (
              <ListeChoix
                libelle={t('app.idee.filiere')}
                options={[{ id: null, nom: t('app.idee.filiereAucune') }, ...filieres.map((f) => ({ id: f.id, nom: [f.code, f.nom].filter(Boolean).join(', ') }))]}
                valeur={champs.id_filiere}
                onChoisir={maj('id_filiere')}
              />
            ) : null}
            {champ('niveau', { libelle: t('app.idee.niveau'), maxLength: 50 })}
            {champ('semaines', { libelle: t('app.idee.semaines'), keyboardType: 'number-pad', maxLength: 2 })}
            <Choix
              libelle={t('app.idee.difficulte')}
              options={DIFFICULTES.map((id) => ({ id, nom: t(`app.bibliotheque.difficultes.${id}`) }))}
              valeur={champs.difficulte}
              onChoisir={maj('difficulte')}
              erreur={erreurs.difficulte}
              surPlace={placer('difficulte')}
            />
            <ErreurAnnoncee>{etat.cle ? t(`app.idee.${etat.cle}`) : ''}</ErreurAnnoncee>
            <BoutonEnvoi titre={t('app.idee.envoyer')} onPress={envoyer} envoi={etat.envoi} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Ecran>
  );
}
