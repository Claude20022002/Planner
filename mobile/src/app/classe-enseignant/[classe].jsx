// Rôle : espace d'une classe de l'enseignant (MOB-16, lot 1a) : le couple cours et groupe, ses pastilles (Fil, Supports de cours), les supports des 30 derniers jours et tous les supports publiés ; sans copie sur le téléphone.
import { useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import Ecran from '../../board/Ecran';
import { construireFlux, lireClasse } from '../../cours/donneesCours';
import { ouvrirSupport } from '../../cours/ouvrirSupport';
import Parties from '../../cours/Parties';
import PartieSupports from '../../cours/PartieSupports';
import { textesCours } from '../../cours/textes';
import { textesClasses } from '../../enseignant/classes/textes';
import { useClasseEnseignant } from '../../enseignant/classes/useClasses';
import { dateCourte } from '../../etudes/format';
import { lineColor, useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';
import { couleursRoue } from '../../ui/rafraichir';

const texte = (v) => (typeof v === 'string' ? v : '');
const ICONES = { support: FileText, lien: Link };

/** Une nouveauté du fil : l'icône de son genre, son titre, son genre et sa date */
function LigneFlux({ element, tx, langue, onPress }) {
  const { couleurs } = useTheme();
  const quand = tx.le.replace('{{genre}}', tx[element.genre]).replace('{{date}}', dateCourte(new Date(element.date).toISOString(), langue));
  const detail = element.groupe ? `${quand}, ${element.groupe}` : quand;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${element.titre}. ${detail}`} className="min-h-16 flex-row items-center gap-3 rounded-carte bg-cellule px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
        <Icone de={ICONES[element.genre] ?? FileText} taille={20} couleur={couleurs.accent} />
      </View>
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={3}>{element.titre}</Text>
        <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{detail}</Text>
      </View>
    </Appui>
  );
}

/**
 * `classe` : « idCours-idGroupe », toujours un couple (une classe enseignant) ; `nom`, `ligne`, `groupe`
 * viennent de la liste et servent avant la réponse du serveur. `partie` : flux (par défaut) ou supports,
 * gardée dans l'adresse.
 */
export default function ClasseEnseignant() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesClasses(i18n.language);
  const txCours = textesCours(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams();
  const lue = lireClasse(params.classe);
  // Un cours entier (« 10 » sans groupe) n'est pas une classe de l'enseignant : il n'ouvre rien
  const idCours = lue?.idGroupe ? lue.idCours : null;
  const idGroupe = lue?.idGroupe ?? null;
  const { espace, etat, recharger, tirer } = useClasseEnseignant(idCours, idGroupe);
  const [indisponible, setIndisponible] = useState(null);
  const [supportRate, setSupportRate] = useState(null);

  const parties = [
    { cle: 'flux', libelle: tx.fil },
    { cle: 'supports', libelle: txCours.parties.supports },
  ];
  const active = parties.some((p) => p.cle === params.partie) ? params.partie : 'flux';
  const choisir = (partie) => router.setParams({ partie });

  const code = espace?.classe?.code_cours || texte(params.ligne);
  const couleur = lineColor(code || undefined);
  const nom = espace?.classe?.nom_cours || texte(params.nom);
  const groupe = espace?.classe?.nom_groupe || texte(params.groupe);
  const sansAcces = !idGroupe || etat.erreur === 'accesPerdu';
  const espaces = espace ? [{ classe: espace.classe, sections: espace.sections ?? [] }] : [];
  const flux = espace ? construireFlux({ espaces, documents: [] }) : [];

  // Un lien qui ne s'obtient pas (retiré, hors ligne) : le message dit quoi faire (RI-34)
  const ouvrirLeSupport = (s) => {
    setIndisponible(null);
    ouvrirSupport(router, s, code).catch((erreur) => {
      setSupportRate(s);
      setIndisponible(classerLecture(erreur));
    });
  };
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/classe-enseignant'))} />;

  return (
    <Ecran titre={tx.titre} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas + 24 }}
        refreshControl={sansAcces ? undefined : <RefreshControl refreshing={etat.rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        {nom ? <Text className="px-4 pb-2 pt-2 font-gras text-lg text-lettre" accessibilityRole="header">{nom}</Text> : null}
        {groupe ? <Text className="px-4 pb-2 font-texte text-sm text-lettre-attenuee">{tx.groupe(groupe)}</Text> : null}
        {sansAcces ? (
          <EtatLecture etat="introuvable" phrase={tx.accesPerdu} />
        ) : (
          <>
            {espace ? <Parties parties={parties} active={active} onChoisir={choisir} libelle={txCours.parties.liste} /> : null}
            {etat.erreur && !espace ? (
              <EtatLecture etat={etat.erreur} phrase={etat.erreur === 'horsLigne' ? tx.horsLigne : txCours.espace.echec} libelleReessayer={tx.reessayer} onReessayer={recharger} />
            ) : null}
            {etat.chargement && !espace ? <EtatLecture etat="chargement" libelleChargement={txCours.espace.chargement} /> : null}
            {indisponible ? (
              <EtatLecture
                etat={indisponible}
                phrase={txCours.supports[indisponible === 'horsLigne' ? 'horsLigne' : indisponible === 'introuvable' ? 'retire' : 'indisponible']}
                libelleReessayer={tx.reessayer}
                onReessayer={() => supportRate && ouvrirLeSupport(supportRate)}
                action={indisponible === 'introuvable' ? { libelle: txCours.supports.ouvrirBibliotheque, onPress: () => router.push('/bibliotheque') } : undefined}
              />
            ) : null}
            {espace && active === 'flux' ? (
              <View className="gap-3 px-4 pt-4">
                {flux.map((e) => <LigneFlux key={e.cle} element={e} tx={txCours.flux} langue={i18n.language} onPress={() => ouvrirLeSupport(e.support)} />)}
                {!flux.length ? <Text className="font-texte text-base leading-6 text-lettre">{tx.filVide}</Text> : null}
              </View>
            ) : null}
            {espace && active === 'supports' ? (
              <PartieSupports
                espaces={espaces}
                documents={[]}
                couleur={couleur}
                tx={{ ...txCours, supports: { ...txCours.supports, vide: tx.supportsVide } }}
                onOuvrirSupport={ouvrirLeSupport}
                onOuvrirDocument={() => {}}
              />
            ) : null}
          </>
        )}
      </ScrollView>
    </Ecran>
  );
}
