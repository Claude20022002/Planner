/**
 * L'assistant « Ajouter une contrainte » (ADM-02c) : la contrainte en cours, sa vérification à blanc
 * (POST /contraintes/verifier, avec la période du contrôle de place) et l'ajout au brouillon.
 * Question 5 : « Ajouter » n'est permis qu'après une vérification sans refus du contenu actuel ; les
 * avertissements n'empêchent rien. Le résultat vaut pour la contrainte qui l'a produit.
 */
import { useState } from 'react';
import { verifierContraintes } from './configurationApi';
import { ajusterNature, contrainteVide, estComplete, pourLeServeur } from './contraintes';
import { refusDeLErreur } from './refus';

export default function useAssistant({ gabarits = [], aujourdhui, idPeriode, onAjouter }) {
    const [ouvert, setOuvert] = useState(false);
    const [contrainte, setContrainte] = useState(null);
    const [resultat, setResultat] = useState(null);
    const [erreur, setErreur] = useState(null);
    const [etat, setEtat] = useState('repos');
    const modeleDe = (code) => gabarits.find((g) => g.code === code);
    const gabarit = contrainte ? modeleDe(contrainte.gabarit) : null;

    const ouvrir = () => {
        setContrainte(null);
        setResultat(null);
        setErreur(null);
        setOuvert(true);
    };

    const choisirModele = (code) => setContrainte(contrainteVide(modeleDe(code)));

    /** Change la contrainte par une fonction ; nature et insistance suivent les champs. */
    const changer = (f) => setContrainte((c) => ajusterNature(f(c), modeleDe(c.gabarit)));

    const verifier = async () => {
        const pour = contrainte;
        setEtat('calcul');
        setErreur(null);
        try {
            const corps = { contraintes: [pourLeServeur(pour)], ...(aujourdhui ? { date: aujourdhui } : {}), ...(idPeriode ? { id_periode: idPeriode } : {}) };
            setResultat({ pour, avecPeriode: Boolean(idPeriode), ...(await verifierContraintes(corps)) });
        } catch (e) {
            setResultat(null);
            setErreur(refusDeLErreur(e));
        } finally {
            setEtat('repos');
        }
    };

    const actuel = resultat?.pour === contrainte ? resultat : null;
    const sansRefus = Boolean(actuel) && !actuel.contraintes?.[0]?.violations?.length;

    const ajouter = () => {
        onAjouter(pourLeServeur(contrainte));
        setOuvert(false);
    };

    return {
        ouvert,
        fermer: () => setOuvert(false),
        ouvrir,
        gabarits,
        contrainte,
        gabarit,
        choisirModele,
        changer,
        verifier,
        resultat: actuel,
        erreur,
        etat,
        complete: Boolean(gabarit) && estComplete(contrainte, gabarit),
        peutAjouter: sansRefus && etat === 'repos',
        ajouter,
    };
}
