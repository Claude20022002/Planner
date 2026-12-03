/**
 * Ce que l'onglet « Règles de génération » lit (ADM-02c) : la liste « Déjà pris en compte » du profil,
 * les contraintes en vigueur et les six modèles. Chargés à la première ouverture de l'onglet ;
 * rechargés après « Appliquer ».
 */
import { useCallback, useRef, useState } from 'react';
import { lireContraintes, lireGabarits, lireProfil } from './configurationApi';

export default function useRegles() {
    const [donnees, setDonnees] = useState(null);
    const [erreur, setErreur] = useState(false);
    const charge = useRef(false);

    const recharger = useCallback(async () => {
        setErreur(false);
        try {
            const [profil, contraintes, gabarits] = await Promise.all([lireProfil(), lireContraintes(), lireGabarits()]);
            setDonnees({ profil, contraintes: contraintes.contraintes, gabarits });
        } catch {
            setErreur(true);
        }
    }, []);

    const chargerUneFois = useCallback(() => {
        if (charge.current) return;
        charge.current = true;
        recharger();
    }, [recharger]);

    const rechargerSiCharge = useCallback(async () => {
        if (charge.current) await recharger();
    }, [recharger]);

    return { donnees, erreur, chargement: !donnees && !erreur, recharger, chargerUneFois, rechargerSiCharge };
}
