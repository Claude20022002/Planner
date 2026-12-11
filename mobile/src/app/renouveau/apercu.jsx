// Rôle : galerie du renouveau : tous les composants du socle et leurs états, avec des données fictives.
// Elle s'ouvre sans session ni serveur : c'est ce qui rend la comparaison et les captures possibles.
import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ApercuScan from '../../renouveau/ApercuScan';
import BarreOnglets from '../../renouveau/BarreOnglets';
import BandeJours from '../../renouveau/BandeJours';
import Bouton from '../../renouveau/Bouton';
import Champ from '../../renouveau/Champ';
import Ecran from '../../renouveau/Ecran';
import EnTete from '../../renouveau/EnTete';
import Etiquette from '../../renouveau/Etiquette';
import EtatVide from '../../renouveau/EtatVide';
import Journee from '../../renouveau/Journee';
import Seance from '../../renouveau/Seance';
import Semaine from '../../renouveau/Semaine';
import Squelette from '../../renouveau/Squelette';
import Texte from '../../renouveau/Texte';
import { ETAT_FICTIF, JOURNEE_FICTIVE, SEANCES_FICTIVES, SEMAINE_FICTIVE } from '../../renouveau/apercu';
import { ICONES } from '../../renouveau/icones';
import { ESPACES, STATUTS } from '../../renouveau/jetons';

const VARIANTES = ['titreEcran', 'titre', 'intertitre', 'corps', 'secondaire', 'legende', 'heure', 'compte'];

function Section({ titre, children }) {
  return (
    <View style={{ gap: ESPACES[3] }}>
      <Texte variante="titre" accessibilityRole="header">
        {titre}
      </Texte>
      {children}
    </View>
  );
}

export default function Galerie() {
  const { t } = useTranslation();
  const router = useRouter();
  const [appui, setAppui] = useState('');
  const [texte, setTexte] = useState('');
  const [secret, setSecret] = useState('');
  const [onglet, setOnglet] = useState('aujourdhui');
  const toucher = (nom) => () => setAppui(nom);
  const onglets = [
    { cle: 'aujourdhui', nom: t('renouveau:onglets.aujourdhui'), icone: ICONES.maison },
    { cle: 'semaine', nom: t('renouveau:onglets.semaine'), icone: ICONES.calendrier },
    { cle: 'scan', nom: t('renouveau:onglets.scan'), icone: ICONES.scan },
    { cle: 'alertes', nom: t('renouveau:onglets.alertes'), icone: ICONES.cloche },
  ];
  const retour = { surPress: () => (router.canGoBack() ? router.back() : router.replace('/renouveau')), nom: t('renouveau:commun.retour') };

  return (
    <Ecran defiler>
      <EnTete titre={t('renouveau:apercu.titre')} sousTitre={t('renouveau:apercu.sousTitre')} retour={retour} />
      {appui ? (
        <Texte variante="legende" role="lettreDouce">
          {t('renouveau:apercu.dernierAppui', { nom: appui })}
        </Texte>
      ) : null}

      <Section titre={t('renouveau:apercu.sections.tableau')}>
        <Journee
          vedette={JOURNEE_FICTIVE.vedette}
          duJour={JOURNEE_FICTIVE.duJour}
          changements={JOURNEE_FICTIVE.changements}
          etat={ETAT_FICTIF}
          maintenant={JOURNEE_FICTIVE.maintenant}
          surSeance={(seance) => setAppui(seance.course)}
          surChangement={(alerte) => setAppui(alerte.titre)}
        />
      </Section>

      <Section titre={t('renouveau:apercu.sections.semaine')}>
        <BandeJours jours={SEMAINE_FICTIVE.jours} seances={SEMAINE_FICTIVE.seances} etat={SEMAINE_FICTIVE.etat} maintenant={SEMAINE_FICTIVE.maintenant} />
        <Semaine
          jours={SEMAINE_FICTIVE.jours}
          seances={SEMAINE_FICTIVE.seances}
          evenements={SEMAINE_FICTIVE.evenements}
          examens={SEMAINE_FICTIVE.examens}
          etat={SEMAINE_FICTIVE.etat}
          maintenant={SEMAINE_FICTIVE.maintenant}
          surSeance={(seance) => setAppui(seance.course)}
          surEvenement={(evenement) => setAppui(evenement.titre)}
        />
      </Section>

      <Section titre={t('renouveau:apercu.sections.scan')}>
        <ApercuScan />
      </Section>

      <Section titre={t('renouveau:apercu.sections.typographie')}>
        {VARIANTES.map((variante) => (
          <Texte key={variante} variante={variante}>
            {t(`renouveau:apercu.typographie.${variante}`)}
          </Texte>
        ))}
      </Section>

      <Section titre={t('renouveau:apercu.sections.boutons')}>
        <Bouton titre={t('renouveau:apercu.boutonPrincipal')} onPress={toucher(t('renouveau:apercu.boutonPrincipal'))} />
        <Bouton variante="secondaire" titre={t('renouveau:apercu.boutonSecondaire')} onPress={toucher(t('renouveau:apercu.boutonSecondaire'))} />
        <Bouton variante="discret" titre={t('renouveau:apercu.boutonDiscret')} onPress={toucher(t('renouveau:apercu.boutonDiscret'))} />
        <Bouton titre={t('renouveau:apercu.boutonCharge')} onPress={toucher(t('renouveau:apercu.boutonCharge'))} charge />
        <Bouton titre={t('renouveau:apercu.boutonDesactive')} onPress={toucher(t('renouveau:apercu.boutonDesactive'))} desactive />
      </Section>

      <Section titre={t('renouveau:apercu.sections.champs')}>
        <Champ libelle={t('renouveau:apercu.champExemple')} aide={t('renouveau:apercu.champAide')} value={texte} onChangeText={setTexte} />
        <Champ libelle={t('renouveau:apercu.champExemple')} erreur={t('renouveau:apercu.champErreur')} value="" editable={false} />
        <Champ
          libelle={t('renouveau:apercu.champSecret')}
          secret
          afficher={t('renouveau:connexion.afficher')}
          masquer={t('renouveau:connexion.masquer')}
          value={secret}
          onChangeText={setSecret}
        />
      </Section>

      <Section titre={t('renouveau:apercu.sections.etiquettes')}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ESPACES[2] }}>
          {STATUTS.map((statut) => (
            <Etiquette key={statut} statut={statut} texte={t(`status.${statut}`)} />
          ))}
          <Etiquette texte={t('renouveau:commun.salle', { salle: 'B12' })} />
        </View>
      </Section>

      <Section titre={t('renouveau:apercu.sections.fiches')}>
        {SEANCES_FICTIVES.map((seance) => (
          <Seance key={seance.id} seance={seance} surAppui={toucher(seance.course)} />
        ))}
      </Section>

      <Section titre={t('renouveau:apercu.sections.barre')}>
        <BarreOnglets onglets={onglets} actif={onglet} onChoisir={setOnglet} />
      </Section>

      <Section titre={t('renouveau:apercu.sections.attente')}>
        <Squelette lignes={2} etiquette={t('renouveau:apercu.squelette')} />
      </Section>

      <Section titre={t('renouveau:apercu.sections.vide')}>
        <EtatVide
          icone={ICONES.boite}
          titre={t('renouveau:apercu.videTitre')}
          texte={t('renouveau:apercu.videTexte')}
          action={t('renouveau:commun.reessayer')}
          onAction={toucher(t('renouveau:commun.reessayer'))}
        />
      </Section>
    </Ecran>
  );
}
