import { useState, useEffect } from "react";
import {
    Box,
    Paper,
    List,
    Typography,
    Chip,
    Alert,
    Snackbar,
    Button,
} from "@mui/material";
import { Notifications as NotificationsIcon, DoneAll } from "@mui/icons-material";
import DashboardLayout from "../components/layouts/DashboardLayout";
import LigneNotification from "../components/notifications/LigneNotification";
import { notificationAPI } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

/** Mes notifications : la liste, marquer comme lu, ouvrir l'élément concerné. */
export default function Notifications() {
    const { t }       = useTranslation();
    const { user }    = useAuth();
    const navigate    = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading]             = useState(true);
    const [error, setError]                 = useState("");
    const [success, setSuccess]             = useState("");

    useEffect(() => {
        if (user?.id_user) loadNotifications();
    }, [user]);

    const loadNotifications = async () => {
        try {
            const data = await notificationAPI.getByUser(user.id_user);
            setNotifications(data.data || data || []);
        } catch {
            setError(t("notifs.erreurChargement"));
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id, e) => {
        e?.stopPropagation();
        try {
            await notificationAPI.marquerCommeLue(id);
            loadNotifications();
        } catch {
            setError(t("notifs.erreurMaj"));
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationAPI.marquerToutesLues(user.id_user);
            setSuccess(t("notifs.toutesLues"));
            loadNotifications();
        } catch {
            setError(t("notifs.erreurMaj"));
        }
    };

    const handleClick = async (notif) => {
        if (!notif.lue) {
            await handleMarkAsRead(notif.id_notification);
        }
        if (notif.lien) {
            navigate(notif.lien);
        }
    };

    const unreadCount = notifications.filter((n) => !n.lue).length;

    return (
        <DashboardLayout>
            <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography variant="h5" fontWeight="bold">
                            {t("notifs.titre")}
                        </Typography>
                        {unreadCount > 0 && (
                            <Chip
                                label={t("notifs.nonLues", { count: unreadCount })}
                                color="primary"
                                icon={<NotificationsIcon />}
                                size="small"
                            />
                        )}
                    </Box>
                    {unreadCount > 0 && (
                        <Button
                            size="small"
                            startIcon={<DoneAll />}
                            onClick={handleMarkAllRead}
                            variant="outlined"
                        >
                            {t("notifs.toutLu")}
                        </Button>
                    )}
                </Box>

                <Snackbar open={!!error}   autoHideDuration={6000} onClose={() => setError("")}>
                    <Alert severity="error"   onClose={() => setError("")}   sx={{ width: "100%" }}>{error}</Alert>
                </Snackbar>
                <Snackbar open={!!success} autoHideDuration={4000} onClose={() => setSuccess("")}>
                    <Alert severity="success" onClose={() => setSuccess("")} sx={{ width: "100%" }}>{success}</Alert>
                </Snackbar>

                <Paper>
                    {loading ? (
                        <Box sx={{ p: 3, textAlign: "center" }}>
                            <Typography>{t("common.loading")}</Typography>
                        </Box>
                    ) : notifications.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: "center" }}>
                            <Typography color="text.secondary">{t("notifs.aucune")}</Typography>
                        </Box>
                    ) : (
                        <List disablePadding>
                            {notifications.map((notif, idx) => (
                                <LigneNotification
                                    key={notif.id_notification}
                                    notif={notif}
                                    derniere={idx === notifications.length - 1}
                                    onOuvrir={handleClick}
                                    onMarquerLu={handleMarkAsRead}
                                />
                            ))}
                        </List>
                    )}
                </Paper>
            </Box>
        </DashboardLayout>
    );
}
