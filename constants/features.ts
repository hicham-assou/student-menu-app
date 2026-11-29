/**
 * Fonctionnalités activables. Le code reste en place : on cache seulement
 * leurs points d'entrée dans l'interface tant qu'elles ne sont pas prêtes.
 */
export const FEATURES = {
    /**
     * Notifications push. Pas encore fonctionnelles : l'enregistrement du
     * téléphone (NotificationManager) est désactivé dans app/_layout.tsx et
     * l'écran de réglages n'enregistre rien. Masquées dans la mise à jour du
     * design : cloche de l'accueil, ligne du profil, encart des favoris.
     */
    notifications: false,
} as const
