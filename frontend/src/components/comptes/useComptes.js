/**
 * Chargement et actions de la page Comptes ; sélection et protections existantes conservées.
 * La recherche et le tri passent par le serveur et portent sur toute la liste (fix-recherche-comptes) :
 * une recherche ou un tri nouveau revient en page 1, une réponse dépassée par une demande plus récente
 * est ignorée.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { userAPI } from '../../services/api';
import useRechercheDifferee from '../../hooks/useRechercheDifferee';
import useActionsComptes from './useActionsComptes';
export default function useComptes() {
    const { t } = useTranslation();
    const { user: moi } = useAuth();
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreurChargement, setErreurChargement] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [total, setTotal] = useState(0);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [confirmDialog, setConfirmDialog] = useState({ open: false, id: null });
    const [invitation, setInvitation] = useState(null);
    const [mfaAReinitialiser, setMfaAReinitialiser] = useState(null);
    // Compte dont le panneau « Rôles » est ouvert (ADM-01, § 4.6)
    const [rolesDe, setRolesDe] = useState(null);
    // Tri par le serveur : nom, prénom, identifiant ou e-mail, croissant puis décroissant
    const [tri, setTri] = useState({ cle: null, sens: 'asc' });
    const requestSort = (cle) => {
        setTri((avant) => ({ cle, sens: avant.cle === cle && avant.sens === 'asc' ? 'desc' : 'asc' }));
        setPage(0);
    };
    const getSortDir = (cle) => (tri.cle === cle ? tri.sens : undefined);
    // Recherche envoyée 300 ms après la dernière frappe ; une recherche nouvelle revient en page 1
    const q = useRechercheDifferee(search);
    const [qAppliquee, setQAppliquee] = useState(q);
    if (q !== qAppliquee) {
        setQAppliquee(q);
        setPage(0);
    }
    const derniere = useRef(0);

    const loadUtilisateurs = useCallback(async () => {
        const demande = ++derniere.current;
        setLoading(true);
        setErreurChargement('');
        try {
            const params = { page: page + 1, limit: rowsPerPage, ...(qAppliquee && { q: qAppliquee }), ...(tri.cle && { tri: tri.cle, sens: tri.sens }) };
            const data = await userAPI.getAll(params);
            if (demande !== derniere.current) return;
            setUtilisateurs(data.data || []);
            setTotal(data.pagination?.total || 0);
        } catch (err) {
            if (demande !== derniere.current) return;
            console.error('Erreur:', err);
            setErreurChargement(t('utilisateurs.erreurChargement'));
        } finally {
            if (demande === derniere.current) setLoading(false);
        }
    }, [page, rowsPerPage, qAppliquee, tri, t]);

    useEffect(() => {
        loadUtilisateurs();
    }, [loadUtilisateurs]);

    const actions = useActionsComptes({ comptes: utilisateurs, recharger: loadUtilisateurs, onSucces: setSuccess, onErreur: setError });
    // La page renvoyée par le serveur, déjà cherchée et triée
    const visibles = utilisateurs;
    // Un compte déjà désactivé, ou le sien, n'entre pas dans une sélection
    const cochables = visibles.filter((u) => u.actif && u.id_user !== moi?.id_user).map((u) => u.id_user);

    const ouvrirFormulaire = (user = null) => {
        setEditing(user);
        setError('');
        setSuccess('');
        setOpen(true);
    };

    const compteEnregistre = (reponse, valeurs) => {
        if (editing) {
            setSuccess(t('utilisateurs.modifie'));
        } else {
            if (reponse.invitation) setInvitation({ email: valeurs.identifiant || valeurs.email, ...reponse.invitation });
            setSuccess(t(reponse.invitation ? 'utilisateurs.creeInvitation' : 'utilisateurs.creeProvisoire'));
        }
        setOpen(false);
        setEditing(null);
        loadUtilisateurs();
    };

    // Double authentification : téléphone perdu → retirée, sessions fermées, à reconfigurer
    const reinitialiserMfa = async () => {
        const cible = mfaAReinitialiser;
        setMfaAReinitialiser(null);
        try {
            await userAPI.reinitialiserMfa(cible.id_user);
            setSuccess(t('utilisateurs.mfaReinitialisee', { nom: `${cible.prenom} ${cible.nom}` }));
            loadUtilisateurs();
        } catch (err) {
            setError(err.response?.data?.error || err.message || t('utilisateurs.mfaErreur'));
        }
    };

    const handleDeleteConfirm = async () => {
        const { id } = confirmDialog;
        setConfirmDialog({ open: false, id: null });
        try {
            await userAPI.delete(id);
            setSuccess(t('utilisateurs.supprime'));
            loadUtilisateurs();
        } catch (err) {
            console.error('Erreur:', err);
            // Un compte qui a un historique ne se supprime pas : le serveur dit de le désactiver
            setError(err.response?.data?.code === 'A_UN_HISTORIQUE' ? t('comptes.supprimerImpossible') : t('utilisateurs.erreurSuppression'));
        }
    };


    return { t, moi, utilisateurs, loading, erreurChargement, page, setPage, rowsPerPage, setRowsPerPage, total, open, setOpen, editing, search, setSearch, rechercheActive: Boolean(qAppliquee), error, setError, success, setSuccess, confirmDialog, setConfirmDialog, invitation, setInvitation, mfaAReinitialiser, setMfaAReinitialiser, rolesDe, setRolesDe, requestSort, getSortDir, loadUtilisateurs, actions, visibles, cochables, ouvrirFormulaire, compteEnregistre, reinitialiserMfa, handleDeleteConfirm };
}
