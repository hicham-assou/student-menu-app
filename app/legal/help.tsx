import { useState } from "react"
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { GroupLabel, ScreenHeader } from "@/components/ui/kit"
import { fonts, palette, radius } from "@/constants/theme"

const SUPPORT_EMAIL = "StudTable@outlook.com"

const FAQ = [
    {
        q: "Comment profiter d'un menu étudiant ?",
        a: "Montre ta carte étudiante valide au moment de commander. Chaque resto précise ses conditions (jours, horaires, sur place ou à emporter) sur sa fiche, juste sous les menus.",
    },
    {
        q: "Comment trouver des restos près de moi ?",
        a: "Va dans l'onglet « Carte » et autorise la localisation. Sur l'accueil, le tri « Près de moi » classe aussi les restos par distance.",
    },
    {
        q: "Comment ajouter un resto en favori ?",
        a: "Touche le cœur sur la carte d'un resto ou en haut de sa fiche. Tu retrouves tous tes favoris dans l'onglet « Favoris ».",
    },
    {
        q: "Un prix ou un horaire est faux, je fais quoi ?",
        a: "En bas de la fiche du resto, touche « Signale-le ». On vérifie et on corrige au plus vite.",
    },
    {
        q: "Je gère un resto, comment apparaître ?",
        a: "L'inscription des gérants depuis l'app arrive bientôt. En attendant, écris-nous à l'adresse ci-dessous : on t'ajoute et tu pourras modifier ta fiche et voir tes statistiques depuis « Mes restaurants ».",
    },
    {
        q: "Comment supprimer mon compte ?",
        a: "Dans l'onglet « Profil », tout en bas : « Supprimer mon compte ». Tes favoris et tes avis sont effacés avec lui.",
    },
]

export default function HelpScreen() {
    const router = useRouter()
    const [open, setOpen] = useState<number | null>(0)

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <ScreenHeader title="Aide & support" />

                <View>
                    <GroupLabel>Questions fréquentes</GroupLabel>
                    <View style={{ gap: 8 }}>
                        {FAQ.map((item, i) => {
                            const expanded = open === i
                            return (
                                <View key={i} style={styles.faq}>
                                    <TouchableOpacity
                                        style={[styles.faqQ, expanded && styles.faqQOpen]}
                                        onPress={() => setOpen(expanded ? null : i)}
                                        activeOpacity={0.8}
                                        accessibilityRole="button"
                                        accessibilityState={{ expanded }}
                                    >
                                        <Text style={[styles.faqQText, expanded && { fontFamily: fonts.bold }]}>{item.q}</Text>
                                        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color={palette.ink} />
                                    </TouchableOpacity>
                                    {expanded && <Text style={styles.faqA}>{item.a}</Text>}
                                </View>
                            )
                        })}
                    </View>
                </View>

                <View style={styles.contact}>
                    <View style={styles.contactHead}>
                        <View style={styles.contactIcon}>
                            <Ionicons name="chatbubble-outline" size={22} color={palette.ink} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.contactTitle}>Pas trouvé ta réponse ?</Text>
                            <Text style={styles.contactText}>Écris-nous, une vraie personne te répond.</Text>
                        </View>
                    </View>
                    <Text style={styles.contactEmail} selectable>
                        {SUPPORT_EMAIL}
                    </Text>
                    <TouchableOpacity
                        style={styles.contactBtn}
                        onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                    >
                        <Text style={styles.contactBtnText}>Nous écrire</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.docs}>
                    {[
                        { label: "Conditions d'utilisation", href: "/legal/terms" as const },
                        { label: "Confidentialité", href: "/legal/privacy" as const },
                        { label: "Mentions légales", href: "/legal/mentions" as const },
                    ].map((d) => (
                        <TouchableOpacity key={d.href} style={styles.docChip} onPress={() => router.push(d.href)} accessibilityRole="link">
                            <Text style={styles.docChipText}>{d.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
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
    faq: {
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        overflow: "hidden",
    },
    faqQ: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 15,
    },
    faqQOpen: {
        backgroundColor: palette.mustard,
    },
    faqQText: {
        flex: 1,
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
    },
    faqA: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 16,
        fontFamily: fonts.regular,
        fontSize: 14.5,
        lineHeight: 21,
        color: palette.body,
    },
    contact: {
        backgroundColor: palette.ink,
        borderRadius: radius.card,
        padding: 20,
        gap: 14,
    },
    contactHead: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    contactIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
    },
    contactTitle: {
        fontFamily: fonts.displayBold,
        fontSize: 19,
        color: palette.white,
    },
    contactText: {
        fontFamily: fonts.medium,
        fontSize: 13,
        color: "rgba(255,255,255,0.75)",
    },
    contactEmail: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.mustard,
    },
    contactBtn: {
        height: 50,
        borderRadius: radius.md,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
    },
    contactBtnText: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
    },
    docs: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    docChip: {
        height: 38,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: palette.line,
        backgroundColor: palette.white,
        justifyContent: "center",
    },
    docChipText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
})
