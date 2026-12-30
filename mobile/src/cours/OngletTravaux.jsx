// Rôle : onglet « Travaux et devoirs » d'un cours (COU-16) : un bloc par thème du prof, ses devoirs puis ses supports ; ensuite les devoirs sans thème, les projets et la Bibliothèque.
import { Fragment } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ListChecks from 'lucide-react-native/icons/list-checks';
import { estNouveau, rangerParTheme } from '../../../shared/cours/flux.js';
import { Message } from '../board/Ecran';
import { dateLongue } from '../etudes/format';
import Groupe from '../ui/Groupe';
import { rangerParType } from './donneesCours';
import LigneCours, { Rond } from './LigneCours';
import { EchecSupport, LigneDevoir, LigneSupport } from './lignesTravail';
import Partie from './Partie';
import { direJour } from './textes';

/** Titre du thème, puis sa nature, son groupe et son objectif, écrits par le prof */
function EnteteTheme({ theme, tx }) {
  const precisions = [tx.natures[theme.nature], theme.groupe].filter(Boolean).join(', ');
  return (
    <View className="gap-1 px-4 pb-2">
      <Text className="font-demi text-lg text-lettre" accessibilityRole="header">{theme.titre}</Text>
      {precisions ? <Text className="font-texte text-sm text-lettre-attenuee">{precisions}</Text> : null}
      {theme.objectif ? <Text className="font-texte text-base leading-6 text-lettre">{theme.objectif}</Text> : null}
    </View>
  );
}

function PartieBibliotheque({ documents, tx, onOuvrir }) {
  return rangerParType(documents).map((g) => (
    <Partie key={g.cle} titre={`${tx.supports.bibliotheque} : ${tx.supports.types[g.cle]}`}>
      {g.documents.map((d) => <LigneSupport key={d.uid} support={{ titre: d.titre, type_mime: d.fichier?.type_mime, taille: d.fichier?.taille }} tx={tx} onPress={() => onOuvrir(d)} />)}
    </Partie>
  ));
}

/** `ouvrir` : { devoir, support, projet, document, bibliotheque } ; `rate` : { support, etat } du dernier support qui ne s'est pas ouvert */
export default function OngletTravaux({ donnees, vuLe, tx, langue, ouvrir, rate }) {
  const { t } = useTranslation();
  const { themes, autres } = rangerParTheme({ espaces: donnees?.espaces, devoirs: donnees?.devoirs });
  const projets = donnees?.projets ?? [];
  // Une lecture incomplète ne dit pas que l'onglet est vide
  const vide = donnees && !donnees.partiel && ![themes, autres, projets, donnees.documents ?? []].some((l) => l.length);
  const jalon = (p) => (p ? t('app.projets.prochainJalon', { titre: p.titre, date: dateLongue(p.date, langue) }) : t('app.projets.aucunJalon'));
  const ligneDevoir = (d) => <LigneDevoir key={`devoir-${d.id}`} devoir={d} tx={tx} langue={langue} onPress={() => ouvrir.devoir(d)} />;
  if (vide) return <Message>{tx.travaux.vide}</Message>;
  return (
    <>
      {themes.map((theme) => (
        <View key={theme.id} className="pt-6">
          <EnteteTheme theme={theme} tx={tx} />
          <Groupe>
            {theme.devoirs.map(ligneDevoir)}
            {theme.supports.map((s) => (
              <Fragment key={`support-${s.id_support}`}>
                <LigneSupport support={s} quand={direJour(s.createdAt, tx, langue)} nouveau={estNouveau(s.createdAt, vuLe) ? tx.nouveau : ''} tx={tx} onPress={() => ouvrir.support(s)} />
                {rate?.support.id_support === s.id_support ? <EchecSupport rate={rate.etat} tx={tx} onReessayer={() => ouvrir.support(s)} onBibliotheque={ouvrir.bibliotheque} /> : null}
              </Fragment>
            ))}
          </Groupe>
        </View>
      ))}
      {autres.length ? <Partie titre={themes.length ? tx.travaux.autres : tx.travaux.devoirs}>{autres.map(ligneDevoir)}</Partie> : null}
      {projets.length ? (
        <Partie titre={projets.length > 1 ? tx.travaux.projets : tx.travaux.projet}>
          {projets.map((p) => <LigneCours key={p.id} tete={<Rond icone={ListChecks} fort />} titre={p.titre} details={[jalon(p.prochainJalon)]} aide={t('app.projets.ouvrirAide')} onPress={() => ouvrir.projet(p)} />)}
        </Partie>
      ) : null}
      <PartieBibliotheque documents={donnees?.documents} tx={tx} onOuvrir={ouvrir.document} />
    </>
  );
}
