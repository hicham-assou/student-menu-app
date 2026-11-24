import type { ReactNode } from "react"
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { BackButton } from "@/components/ui/kit"
import { fonts, palette, radius } from "@/constants/theme"

type Doc = "terms" | "privacy" | "mentions"

const DOCS: { key: Doc; label: string; href: "/legal/terms" | "/legal/privacy" | "/legal/mentions" }[] = [
    { key: "terms", label: "CGU", href: "/legal/terms" },
    { key: "privacy", label: "Confidentialité", href: "/legal/privacy" },
    { key: "mentions", label: "Mentions", href: "/legal/mentions" },
]

interface Props {
    current: Doc
    title: string
    updated?: string
    children: ReactNode
}

/** Gabarit de lecture des documents légaux : onglets, grand titre, date, texte. */
export function LegalScreen({ current, title, updated, children }: Props) {
    const router = useRouter()
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.top}>
                    <BackButton />
                    <View style={styles.tabs}>
                        {DOCS.map((d) => {
                            const active = d.key === current
                            return (
                                <TouchableOpacity
                                    key={d.key}
                                    onPress={() => !active && router.replace(d.href)}
                                    style={[styles.tab, active ? styles.tabActive : styles.tabIdle]}
                                    accessibilityRole="tab"
                                    accessibilityState={{ selected: active }}
                                >
                                    <Text style={[styles.tabText, { color: active ? palette.white : palette.ink }]}>{d.label}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </View>

                <View style={{ gap: 6, marginBottom: 8 }}>
                    <Text style={styles.title}>{title}</Text>
                    {updated ? <Text style={styles.updated}>{updated}</Text> : null}
                </View>

                {children}

                <TouchableOpacity style={styles.help} onPress={() => router.push("/legal/help")} activeOpacity={0.85}>
                    <Ionicons name="help-circle-outline" size={20} color={palette.mustardDark} />
                    <Text style={styles.helpText}>
                        Une question sur ce document ? <Text style={styles.helpLink}>Contacte-nous</Text>
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    )
}

/** Styles partagés par le contenu des pages légales. */
export const legal = StyleSheet.create({
    sectionTitle: {
        fontFamily: fonts.displayBold,
        fontSize: 19,
        lineHeight: 24,
        color: palette.ink,
        marginTop: 22,
        marginBottom: 8,
    },
    subtitle: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
        marginTop: 8,
        marginBottom: 4,
    },
    paragraph: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 24,
        color: palette.body,
        marginBottom: 10,
    },
    bulletPoint: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 24,
        color: palette.body,
        marginBottom: 4,
        paddingLeft: 8,
    },
    contactCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: radius.xl,
        backgroundColor: palette.white,
        marginTop: 10,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: palette.mustard,
        justifyContent: "center",
        alignItems: "center",
    },
    contactInfo: {
        flex: 1,
    },
    contactLabel: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.muted,
    },
    contactValue: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
    },
})

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 40,
    },
    top: {
        gap: 16,
        marginBottom: 18,
    },
    tabs: {
        flexDirection: "row",
        gap: 6,
    },
    tab: {
        height: 36,
        paddingHorizontal: 13,
        borderRadius: radius.pill,
        justifyContent: "center",
    },
    tabActive: {
        backgroundColor: palette.ink,
    },
    tabIdle: {
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.line,
    },
    tabText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
    },
    title: {
        fontFamily: fonts.display,
        fontSize: 32,
        lineHeight: 34,
        letterSpacing: -1,
        color: palette.ink,
    },
    updated: {
        fontFamily: fonts.medium,
        fontSize: 13,
        color: palette.muted,
    },
    help: {
        marginTop: 26,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: radius.lg,
        backgroundColor: palette.mustardSoft,
    },
    helpText: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 14,
        color: palette.ink,
    },
    helpLink: {
        fontFamily: fonts.semibold,
        textDecorationLine: "underline",
    },
})
