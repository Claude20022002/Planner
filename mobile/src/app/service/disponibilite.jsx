// Rôle : nouvelle déclaration de disponibilité (MOB-23, lot 2), le formulaire du site en plein écran : créneau par jour, du et au (période en cours proposée), disponible ou indisponible, vœu ou raison ; contrôles du site seulement, saisie gardée si l'envoi échoue.
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { aujourdhui } from '../../../../shared/dates.js';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import { chargerAnnees, chargerCreneaux, creerDeclaration } from '../../enseignant/service/api';
import {
  VOEUX, cleEchec, corpsDeclaration, creneauxParJour, declarationVide, erreursDeclaration, periodeProposee, reseauCoupe,
} from '../../enseignant/service/regles';
import { textesService } from '../../enseignant/service/textes';
import { deA } from '../../quand';
import BoutonEntete from '../../ui/BoutonEntete';
import ErreurAction from '../../ui/ErreurAction';
import EtatLecture from '../../ui/EtatLecture';
import { annoncer } from '../../ui/annoncer';

export default function NouvelleDeclaration() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const tx = textesService(i18n.language);
  const { utilisateur } = useAuth() ?? {};
  const coupe = reseauCoupe(useNetworkState());
  const [jours, setJours] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [form, setForm] = useState(() => declarationVide(utilisateur?.statut, null));
  const [erreurs, setErreurs] = useState({});
  const [echec, setEchec] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const enCours = useRef(false);

  // La lecture pose l'état à sa réponse seulement ; « Réessayer » repasse d'abord en chargement
  const lire = () =>
    Promise.all([chargerCreneaux(), chargerAnnees().catch(() => [])]).then(
      ([creneaux, annees]) => {
        setJours(creneauxParJour(creneaux));
        const periode = periodeProposee(annees, aujourdhui());
        setForm((f) => (f.date_debut || f.date_fin ? f : { ...f, date_debut: periode?.date_debut ?? '', date_fin: periode?.date_fin ?? '' }));
        setLecture(null);
      },
      () => setLecture(coupe ? 'horsLigne' : 'echec')
    );
  const charger = () => {
    setLecture('chargement');
    lire();
  };
  useEffect(() => { lire(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const changer = (champ) => (valeur) => {
    setForm((f) => ({ ...f, [champ]: valeur }));
    setErreurs((e) => ({ ...e, [champ === 'id_creneau' ? 'creneau' : champ === 'date_debut' ? 'debut' : champ === 'date_fin' ? 'fin' : champ]: undefined }));
  };

  const enregistrer = async () => {
    if (enCours.current) return;
    const trouvees = erreursDeclaration(form);
    setErreurs(trouvees);
    const premiere = Object.values(trouvees)[0];
    if (premiere) {
      annoncer(tx[premiere]);
      return;
    }
    if (coupe) {
      setEchec(tx.horsLigne);
      annoncer(tx.horsLigne);
      return;
    }
    enCours.current = true;
    setEnvoi(true);
    setEchec('');
    try {
      await creerDeclaration(corpsDeclaration(form));
      annoncer(tx.enregistree);
      router.back();
    } catch (erreur) {
      const cle = cleEchec(erreur);
      setEchec(tx[cle]);
      annoncer(tx[cle]);
    } finally {
      enCours.current = false;
      setEnvoi(false);
    }
  };

  const retour = <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => router.back()} />;
  const libelleErreur = (cle) => (cle ? tx[cle] : '');

  return (
    <Ecran titre={tx.titreAjout} espaces={false} retour={retour}>
      {lecture === 'chargement' ? <EtatLecture etat="chargement" libelleChargement={tx.chargement} /> : null}
      {lecture === 'horsLigne' || lecture === 'echec' ? (
        <EtatLecture etat={lecture} phrase={lecture === 'horsLigne' ? tx.horsLigneLecture : tx.echecLecture} libelleReessayer={tx.reessayer} onReessayer={charger} />
      ) : null}
      {lecture === null ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, paddingHorizontal: 16, paddingBottom: 24 }}>
          <View className="gap-3" accessibilityLabel={tx.creneau}>
            <Text className="font-demi text-base text-lettre">{tx.creneau}</Text>
            {jours.map(({ jour, liste }) => (
              <Choix
                key={jour}
                libelle={tx.jours[jour] ?? jour}
                options={liste.map((c) => ({ id: c.id_creneau, nom: deA(c.heure_debut, c.heure_fin, i18n.language, { majuscule: true }) }))}
                valeur={form.id_creneau}
                onChoisir={changer('id_creneau')}
              />
            ))}
            {erreurs.creneau ? <ErreurAction compact>{libelleErreur(erreurs.creneau)}</ErreurAction> : null}
          </View>
          <ChampDate libelle={tx.depuis} valeur={form.date_debut} onChoisir={changer('date_debut')} erreur={libelleErreur(erreurs.debut)} />
          <ChampDate libelle={tx.jusqua} valeur={form.date_fin} min={form.date_debut || undefined} onChoisir={changer('date_fin')} erreur={libelleErreur(erreurs.fin)} />
          <Choix
            libelle={tx.jeSuis}
            options={[{ id: 'oui', nom: tx.disponible }, { id: 'non', nom: tx.indisponible }]}
            valeur={form.disponible ? 'oui' : 'non'}
            onChoisir={(v) => setForm((f) => ({ ...f, disponible: v === 'oui' }))}
          />
          {form.disponible ? (
            <Choix libelle={tx.voeu} options={VOEUX.map((v) => ({ id: v, nom: tx.voeux[v] }))} valeur={form.preference} onChoisir={changer('preference')} />
          ) : (
            <ChampTexte
              libelle={tx.raison}
              aide={tx.raisonAide}
              value={form.raison_indisponibilite}
              onChangeText={changer('raison_indisponibilite')}
              accessibilityLabel={tx.raison}
            />
          )}
          {echec ? <ErreurAction>{echec}</ErreurAction> : null}
          <BoutonEnvoi titre={tx.enregistrer} onPress={enregistrer} envoi={envoi} raison={coupe ? tx.horsLigne : ''} />
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
