import { ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { GroupLabel, ScreenHeader, SoonBadge, SoonBanner, Toggle } from "@/components/ui/kit"
import { fonts, palette, radius, type } from "@/constants/theme"

type Key = "newMenus" | "promos" | "favorites" | "reviews" | "stats" | "subscription"

export default function NotificationsScreen() {
    const { profile } = useAuth()

    // Réglages locaux : pas encore enregistrés côté serveur (voir bandeau « Bientôt disponible »)
    const [notifications, setNotifications] = useState<Record<Key, boolean>>({
        newMenus: true,
        promos: true,
        favorites: false,
        reviews: true,
        stats: true,
        subscription: true,
    })

    const toggleNotification = (key: Key) => {
        setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const isOwner = profile?.role === "restaurant_owner"

    const Row = ({ k, title, description, last }: { k: Key; title: string; description: string; last?: boolean }) => (
        <View style={[styles.row, !last && styles.rowBorder]}>
            <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{title}</Text>
                <Text style={type.meta}>{description}</Text>
            </View>
            <Toggle value={notifications[k]} onValueChange={() => toggleNotification(k)} accessibilityLabel={title} />
        </View>
    )

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <ScreenHeader
                    title="Notifications"
                    subtitle="Choisis ce qui mérite de faire vibrer ton téléphone."
                    right={<SoonBadge />}
                />

                <SoonBanner>Tes choix ne sont pas encore enregistrés : les alertes arrivent dans une prochaine version.</SoonBanner>

                <View>
                    <GroupLabel>Général</GroupLabel>
                    <View style={styles.group}>
                        <Row k="newMenus" title="Nouveaux menus" description="Un resto ajoute un menu étudiant" />
                        <Row k="promos" title="Promotions" description="Offres spéciales près de toi" />
                        <Row k="favorites" title="Favoris" description="Nouveautés dans tes restos favoris" last />
                    </View>
                </View>

                {isOwner && (
                    <View>
                        <GroupLabel>Gérant</GroupLabel>
                        <View style={styles.group}>
                            <Row k="reviews" title="Nouveaux avis" description="Un étudiant note ton resto" />
                            <Row k="stats" title="Statistiques" description="Le résumé de ta semaine" />
                            <Row k="subscription" title="Abonnement" description="Rappel avant la fin de ton abonnement" last />
                        </View>
                    </View>
                )}

                <Text style={styles.footnote}>Les notifications sont aussi réglables dans les réglages de ton téléphone.</Text>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 40,
        gap: 22,
    },
    group: {
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        paddingHorizontal: 16,
        paddingVertical: 4,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingVertical: 14,
    },
    rowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: palette.lineSoft,
    },
    footnote: {
        fontFamily: fonts.medium,
        fontSize: 13,
        color: palette.muted,
        marginHorizontal: 4,
    },
})
