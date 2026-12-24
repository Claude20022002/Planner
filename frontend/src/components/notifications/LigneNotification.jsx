/**
 * Une ligne de « Mes notifications » : titre, type, message, date, et ses deux actions.
 * Le liseré et la marge suivent le sens de lecture (RI-41) ; le nom de chaque bouton
 * porte le titre de la notification, pour que deux lignes ne se confondent pas (WCAG 2.4.6).
 * Les actions suivent la ligne dans le flux, pas en `secondaryAction` : MUI place celle-ci
 * par `right`, qui ne suit pas `dir="rtl"` (le projet n'a pas de greffon rtl).
 */
import {
    Box,
    Chip,
    IconButton,
    ListItem,
    ListItemButton,
    ListItemText,
    Tooltip,
    Typography,
} from "@mui/material";
import { CheckCircle, OpenInNew } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { localeEcran } from "../../utils/dates";

const TYPE_COLOR = {
    success: "success",
    warning: "warning",
    error:   "error",
    info:    "primary",
};

export default function LigneNotification({ notif, derniere, onOuvrir, onMarquerLu }) {
    const { t, i18n } = useTranslation();
    const titre = notif.titre || "";

    return (
        <ListItem
            disablePadding
            divider={!derniere}
            sx={{
                bgcolor: notif.lue ? "inherit" : "action.hover",
                borderInlineStart: "4px solid",
                borderColor: notif.lue ? "transparent" : "primary.main",
                textAlign: "start",
            }}
        >
            <ListItemButton
                onClick={() => onOuvrir(notif)}
                disabled={!notif.lien}
                sx={{
                    flex: 1,
                    textAlign: "start",
                    cursor: notif.lien ? "pointer" : "default",
                    "&.Mui-disabled": { opacity: 1 },
                }}
            >
                <ListItemText
                    primary={
                        <Box component="div" sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                            <Typography
                                variant="subtitle2"
                                fontWeight={notif.lue ? "normal" : "bold"}
                                component="span"
                                dir="auto"
                            >
                                {titre}
                            </Typography>
                            <Chip
                                label={t(`notifs.types.${notif.type_notification}`, { defaultValue: notif.type_notification })}
                                size="small"
                                color={TYPE_COLOR[notif.type_notification] || "default"}
                            />
                            {/* La ligne est le lien : une icône suffit, plus d'étiquette « Cliquable » (recette m-8) */}
                            {notif.lien && <OpenInNew aria-hidden color="primary" sx={{ fontSize: 16 }} />}
                        </Box>
                    }
                    secondary={
                        <Box component="span">
                            <Typography variant="body2" color="text.secondary" component="span" dir="auto" sx={{ display: "block" }}>
                                {notif.message}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" component="span" sx={{ display: "block", mt: 0.5 }}>
                                {new Date(notif.date_envoi || notif.date_creation).toLocaleString(localeEcran(i18n.language))}
                            </Typography>
                        </Box>
                    }
                />
            </ListItemButton>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, paddingInline: 1 }}>
                {notif.lien && (
                    <Tooltip title={t("notifs.ouvrir")}>
                        <IconButton
                            size="small"
                            color="primary"
                            onClick={() => onOuvrir(notif)}
                            aria-label={t("notifs.ouvrirTitre", { titre })}
                        >
                            <OpenInNew fontSize="small" />
                        </IconButton>
                    </Tooltip>
                )}
                {!notif.lue && (
                    <Tooltip title={t("notifs.marquerLu")}>
                        <IconButton
                            size="small"
                            color="success"
                            onClick={(e) => onMarquerLu(notif.id_notification, e)}
                            aria-label={t("notifs.marquerLuTitre", { titre })}
                        >
                            <CheckCircle fontSize="small" />
                        </IconButton>
                    </Tooltip>
                )}
            </Box>
        </ListItem>
    );
}
