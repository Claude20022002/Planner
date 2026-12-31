import React, { useState, useRef } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    Snackbar,
    Divider,
} from '@mui/material';
import DashboardLayout from '../components/layouts/DashboardLayout';
import AbonnementAgenda from '../components/agenda/AbonnementAgenda';
import Apparence from '../components/parametres/Apparence';
import PhotoCompte from '../components/parametres/PhotoCompte';
import FicheEnseignant from '../components/parametres/FicheEnseignant.jsx';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
    nom: yup.string().required('Le nom est requis'),
    prenom: yup.string().required('Le prénom est requis'),
    // L'adresse est facultative (VSC-03, Q-20) : un compte peut n'avoir qu'un identifiant. Une
    // saisie vide vaut « pas d'adresse » et laisse le profil se mettre à jour.
    email: yup
        .string()
        .trim()
        .transform((valeur) => valeur || undefined)
        .email('Email invalide'),
    telephone: yup.string(),
    // Longueur comme le serveur (utils/passwordHelper.js) ; mots de passe courants, personnels ou
    // divulgués : refusés par le serveur
    password: yup
        .string()
        .min(12, 'Au moins 12 caractères (une phrase de passe convient)')
        .max(64, 'Au plus 64 caractères'),
    confirmPassword: yup.string().oneOf([yup.ref('password'), null], 'Les mots de passe ne correspondent pas'),
    currentPassword: yup.string().when('password', {
        is: (value) => Boolean(value),
        then: (schema) => schema.required('Saisissez votre mot de passe actuel'),
    }),
});

// Le nom s'imprime sur les documents officiels : l'administration le corrige
const AIDE_NOM = "Pour corriger votre nom, contactez l'administration";
// L'aide reste lisible quand le champ est grisé : c'est une consigne, pas une commande (M-13, contraste)
const CONSIGNE_LISIBLE = { formHelperText: { sx: { '&.Mui-disabled': { color: 'text.secondary' } } } };

export default function Parametres() {
    const { user, checkAuth } = useAuth();
    const { t } = useTranslation();
    const isAdmin = user?.role === 'admin';
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || '');
    const fileInputRef = useRef(null);

    React.useEffect(() => {
        if (user?.avatar_url) {
            setAvatarPreview(user.avatar_url);
        }
    }, [user]);

    const formik = useFormik({
        initialValues: {
            nom: user?.nom || '',
            prenom: user?.prenom || '',
            email: user?.email || '',
            telephone: user?.telephone || '',
            password: '',
            confirmPassword: '',
            currentPassword: '',
            avatar_url: user?.avatar_url || '',
        },
        validationSchema,
        enableReinitialize: true,
        onSubmit: async (values, { setSubmitting }) => {
            try {
                setError('');
                setSuccess('');
                // Le nom et l'email sont modifiés par un administrateur seulement ; l'identifiant (clé de connexion)
                // se change dans la fiche du compte
                const dataToSend = {
                    telephone: values.telephone,
                    ...(isAdmin && { nom: values.nom, prenom: values.prenom, email: values.email }),
                };
                if (values.password) {
                    dataToSend.password = values.password;
                    dataToSend.current_password = values.currentPassword;
                }
                if (values.avatar_url && values.avatar_url !== user?.avatar_url) {
                    dataToSend.avatar_url = values.avatar_url;
                }
                await userAPI.update(user.id_user, dataToSend);
                setSuccess('Paramètres mis à jour avec succès');
                await checkAuth();
                formik.setFieldValue('password', '');
                formik.setFieldValue('confirmPassword', '');
                formik.setFieldValue('currentPassword', '');
            } catch (error) {
                console.error('Erreur:', error);
                console.error('Détails de l\'erreur:', error.response?.data);
                // Extraire les détails de l'erreur de validation
                let errorMessage = error.message || 'Erreur lors de la mise à jour';
                if (error.response?.data?.errors) {
                    const validationErrors = error.response.data.errors;
                    // Politique des mots de passe : des phrases ; express-validator : { field, msg }
                    errorMessage = validationErrors.map(err => (typeof err === 'string' ? err : `${err.field || err.param || 'Champ'}: ${err.msg || err.message || 'Erreur de validation'}`)).join(', ');
                } else if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                } else if (error.response?.data?.error) {
                    errorMessage = error.response.data.error;
                }
                setError(errorMessage);
            } finally {
                setSubmitting(false);
            }
        },
    });

    return (
        <DashboardLayout>
            <Box>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Paramètres du compte
                </Typography>

                {error && (
                    <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError('')}>
                        <Alert onClose={() => setError('')} severity="error">
                            {error}
                        </Alert>
                    </Snackbar>
                )}

                {success && (
                    <Snackbar open={!!success} autoHideDuration={6000} onClose={() => setSuccess('')}>
                        <Alert onClose={() => setSuccess('')} severity="success">
                            {success}
                        </Alert>
                    </Snackbar>
                )}

                <Paper sx={{ p: 3, mt: 2 }}>
                    <form onSubmit={formik.handleSubmit}>
                        <Typography variant="h6" gutterBottom>
                            Informations personnelles
                        </Typography>
                        
                        <PhotoCompte
                            apercu={avatarPreview}
                            prenom={user?.prenom}
                            fichierRef={fileInputRef}
                            onPhoto={(dataUrl) => {
                                formik.setFieldValue('avatar_url', dataUrl);
                                setAvatarPreview(dataUrl);
                            }}
                            onErreur={setError}
                        />
                        
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
                            <TextField
                                fullWidth
                                label="Nom"
                                name="nom"
                                value={formik.values.nom}
                                onChange={formik.handleChange}
                                disabled={!isAdmin}
                                error={formik.touched.nom && Boolean(formik.errors.nom)}
                                helperText={(formik.touched.nom && formik.errors.nom) || (!isAdmin && AIDE_NOM)}
                                slotProps={CONSIGNE_LISIBLE}
                            />
                            <TextField
                                fullWidth
                                label="Prénom"
                                name="prenom"
                                value={formik.values.prenom}
                                onChange={formik.handleChange}
                                disabled={!isAdmin}
                                error={formik.touched.prenom && Boolean(formik.errors.prenom)}
                                helperText={(formik.touched.prenom && formik.errors.prenom) || (!isAdmin && AIDE_NOM)}
                                slotProps={CONSIGNE_LISIBLE}
                            />
                            <TextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={formik.values.email}
                                onChange={formik.handleChange}
                                disabled={!isAdmin}
                                error={formik.touched.email && Boolean(formik.errors.email)}
                                helperText={
                                    (formik.touched.email && formik.errors.email) ||
                                    (!isAdmin && "Pour changer d'adresse, contactez l'administration")
                                }
                                slotProps={CONSIGNE_LISIBLE}
                            />
                            <TextField
                                fullWidth
                                label="Téléphone"
                                name="telephone"
                                value={formik.values.telephone}
                                onChange={formik.handleChange}
                                error={formik.touched.telephone && Boolean(formik.errors.telephone)}
                                helperText={formik.touched.telephone && formik.errors.telephone}
                            />
                        </Box>

                        <Divider sx={{ my: 3 }} />

                        <Typography variant="h6" gutterBottom>
                            Changer le mot de passe
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Mot de passe actuel"
                                name="currentPassword"
                                type="password"
                                autoComplete="current-password"
                                value={formik.values.currentPassword}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.currentPassword && Boolean(formik.errors.currentPassword)}
                                helperText={formik.touched.currentPassword && formik.errors.currentPassword}
                            />
                            <TextField
                                fullWidth
                                label="Nouveau mot de passe"
                                autoComplete="new-password"
                                name="password"
                                type="password"
                                value={formik.values.password}
                                onChange={formik.handleChange}
                                error={formik.touched.password && Boolean(formik.errors.password)}
                                helperText={formik.touched.password && formik.errors.password}
                            />
                            <TextField
                                fullWidth
                                label="Confirmer le mot de passe"
                                name="confirmPassword"
                                type="password"
                                value={formik.values.confirmPassword}
                                onChange={formik.handleChange}
                                error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
                                helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
                            />
                        </Box>

                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                                Enregistrer les modifications
                            </Button>
                        </Box>
                    </form>
                </Paper>

                {user?.role === 'enseignant' ? <FicheEnseignant user={user} /> : null}

                <Apparence />

                <AbonnementAgenda />

                {/* Double authentification (personnel ; obligatoire pour l'administration) */}
                {['admin', 'enseignant'].includes(user?.role) && (
                    <Paper sx={{ p: 3, mt: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography variant="h6">{t('securite.titre')}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                {t(user?.mfa_active ? 'securite.resumeActive' : 'securite.resumeInactive')}
                            </Typography>
                        </Box>
                        <Button variant="outlined" component={RouterLink} to="/securite">
                            {t('securite.gerer')}
                        </Button>
                    </Paper>
                )}
            </Box>
        </DashboardLayout>
    );
}

