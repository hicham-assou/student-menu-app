import { useRef, useState } from "react"
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { fonts, palette, radius, shadow, type } from "@/constants/theme"
import { PriceTag } from "@/components/ui/kit"

const { width } = Dimensions.get("window")

interface OnboardingSlide {
    id: string
    title: string
    description: string
    art: "ticket" | "prices" | "favorites" | "map"
}

const slides: OnboardingSlide[] = [
    {
        id: "1",
        title: "Les menus étudiants autour de toi.",
        description: "Découvre les restos près de toi qui proposent des menus étudiants à prix réduits.",
        art: "ticket",
    },
    {
        id: "2",
        title: "Compare les prix d'un coup d'œil.",
        description: "Regarde ce qu'il y a dans chaque menu et trouve le resto qui colle à ton budget.",
        art: "prices",
    },
    {
        id: "3",
        title: "Garde tes bons plans.",
        description: "Ajoute tes restos préférés en favoris et retrouve-les en un instant.",
        art: "favorites",
    },
    {
        id: "4",
        title: "Horaires et itinéraire en un clic.",
        description: "Vois qui est ouvert maintenant et lance l'itinéraire directement depuis la fiche.",
        art: "map",
    },
]

interface OnboardingProps {
    onComplete: () => void
}

export function Onboarding({ onComplete }: OnboardingProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const flatListRef = useRef<FlatList>(null)
    const isLast = currentIndex === slides.length - 1

    const goToNext = () => {
        if (!isLast) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 })
            setCurrentIndex(currentIndex + 1)
        } else {
            onComplete()
        }
    }

    return (
        <View style={styles.container}>
            <FlatList
                ref={flatListRef}
                data={slides}
                horizontal
                pagingEnabled
                bounces={false}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                onMomentumScrollEnd={(event) => {
                    setCurrentIndex(Math.round(event.nativeEvent.contentOffset.x / width))
                }}
                renderItem={({ item }) => (
                    <View style={styles.slide}>
                        <View style={styles.hero}>
                            <SafeAreaView edges={["top"]} style={styles.heroInner}>
                                <Art kind={item.art} />
                            </SafeAreaView>
                        </View>
                        <View style={styles.textBlock}>
                            <Text style={styles.title}>{item.title}</Text>
                            <Text style={styles.description}>{item.description}</Text>
                        </View>
                    </View>
                )}
            />

            {/* Barre du haut (fixe) */}
            <SafeAreaView edges={["top"]} style={styles.topBar} pointerEvents="box-none">
                <Text style={styles.wordmark}>
                    stud<Text style={{ color: palette.tomatoDark }}>'</Text>table
                </Text>
                <TouchableOpacity onPress={onComplete} hitSlop={10} accessibilityRole="button">
                    <Text style={styles.skip}>Passer</Text>
                </TouchableOpacity>
            </SafeAreaView>

            <SafeAreaView edges={["bottom"]} style={styles.footer}>
                <View style={styles.pagination} accessibilityLabel={`Étape ${currentIndex + 1} sur ${slides.length}`}>
                    {slides.map((_, index) => (
                        <View key={index} style={[styles.dot, index === currentIndex && styles.dotActive]} />
                    ))}
                </View>

                <TouchableOpacity style={styles.nextButton} onPress={goToNext} activeOpacity={0.85} accessibilityRole="button">
                    <Text style={styles.nextButtonText}>{isLast ? "Commencer" : "Suivant"}</Text>
                    <Ionicons name="arrow-forward" size={20} color={palette.white} />
                </TouchableOpacity>
            </SafeAreaView>
        </View>
    )
}

function Art({ kind }: { kind: OnboardingSlide["art"] }) {
    if (kind === "ticket") {
        return (
            <View style={styles.artBox}>
                <View style={[styles.inkCard, { transform: [{ rotate: "9deg" }] }]}>
                    <Text style={styles.inkCardPrice}>7,90 €</Text>
                    <Text style={styles.inkCardLabel}>Menu pâtes du jour</Text>
                </View>
                <View style={[styles.ticket, shadow.float, { transform: [{ rotate: "-5deg" }] }]}>
                    <View style={{ padding: 18, paddingBottom: 14, gap: 4 }}>
                        <Text style={styles.ticketEyebrow}>Menu étudiant</Text>
                        <Text style={styles.ticketTitle}>Midi Durum</Text>
                        <Text style={type.meta}>Durum + frites + boisson</Text>
                    </View>
                    <View style={styles.ticketCut} />
                    <View style={styles.ticketBottom}>
                        <Text style={type.caption}>Prix étudiant</Text>
                        <Text style={styles.ticketPrice}>6,50 €</Text>
                    </View>
                </View>
                <View style={[styles.badgeRound, { transform: [{ rotate: "-12deg" }] }]}>
                    <Text style={styles.badgeRoundText}>{"avec ta\ncarte\nétudiante"}</Text>
                </View>
            </View>
        )
    }
    if (kind === "prices") {
        return (
            <View style={[styles.artBox, { alignItems: "center", justifyContent: "center", gap: 18 }]}>
                <PriceTag price={4.2} size="lg" rotate={-6} variant="ink" />
                <PriceTag price={6.5} size="lg" rotate={4} style={{ backgroundColor: palette.white }} />
                <PriceTag price={7.9} size="lg" rotate={-2} variant="ink" />
            </View>
        )
    }
    const icon = kind === "favorites" ? "heart" : "navigate"
    return (
        <View style={[styles.artBox, { alignItems: "center", justifyContent: "center" }]}>
            <View style={[styles.iconCard, shadow.float]}>
                <Ionicons name={icon} size={86} color={kind === "favorites" ? palette.tomato : palette.ink} />
            </View>
            <PriceTag
                price={kind === "favorites" ? 6.5 : 8.5}
                size="md"
                rotate={8}
                variant="ink"
                style={{ position: "absolute", right: 40, bottom: 40 }}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    slide: {
        width,
        flex: 1,
    },
    hero: {
        height: "54%",
        backgroundColor: palette.mustard,
        borderBottomLeftRadius: 36,
        borderBottomRightRadius: 36,
        overflow: "hidden",
    },
    heroInner: {
        flex: 1,
        paddingTop: 56,
    },
    topBar: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 8,
    },
    wordmark: {
        fontFamily: fonts.display,
        fontSize: 22,
        letterSpacing: -0.9,
        color: palette.ink,
    },
    skip: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
        paddingVertical: 10,
    },
    artBox: {
        flex: 1,
        marginHorizontal: 24,
        marginBottom: 20,
    },
    inkCard: {
        position: "absolute",
        right: 0,
        top: 30,
        width: 190,
        height: 230,
        borderRadius: radius.card,
        backgroundColor: palette.ink,
        padding: 20,
        justifyContent: "flex-end",
    },
    inkCardPrice: {
        fontFamily: fonts.display,
        fontSize: 34,
        color: palette.mustard,
        letterSpacing: -1,
    },
    inkCardLabel: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: "rgba(255,255,255,0.75)",
    },
    ticket: {
        position: "absolute",
        left: 0,
        top: 12,
        width: 236,
        borderRadius: 22,
        backgroundColor: palette.white,
        overflow: "hidden",
    },
    ticketEyebrow: {
        fontFamily: fonts.bold,
        fontSize: 11,
        letterSpacing: 1.3,
        textTransform: "uppercase",
        color: palette.tomatoDark,
    },
    ticketTitle: {
        fontFamily: fonts.display,
        fontSize: 24,
        letterSpacing: -0.5,
        color: palette.ink,
    },
    ticketCut: {
        marginHorizontal: 14,
        borderTopWidth: 2,
        borderStyle: "dashed",
        borderColor: palette.line,
    },
    ticketBottom: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        padding: 18,
        paddingTop: 12,
    },
    ticketPrice: {
        fontFamily: fonts.display,
        fontSize: 38,
        letterSpacing: -1.5,
        color: palette.ink,
    },
    badgeRound: {
        position: "absolute",
        right: 10,
        bottom: 0,
        width: 104,
        height: 104,
        borderRadius: 52,
        backgroundColor: palette.tomato,
        alignItems: "center",
        justifyContent: "center",
        ...shadow.soft,
    },
    badgeRoundText: {
        fontFamily: fonts.display,
        fontSize: 15,
        lineHeight: 16,
        color: palette.white,
        textAlign: "center",
    },
    iconCard: {
        width: 180,
        height: 180,
        borderRadius: 44,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
    },
    textBlock: {
        paddingHorizontal: 24,
        paddingTop: 30,
        gap: 12,
    },
    title: {
        ...type.screenTitle,
        fontSize: 32,
        lineHeight: 34,
    },
    description: {
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 23,
        color: palette.muted,
        maxWidth: 330,
    },
    footer: {
        paddingHorizontal: 24,
        paddingBottom: 12,
        gap: 18,
    },
    pagination: {
        flexDirection: "row",
        gap: 6,
        alignItems: "center",
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: palette.switchOff,
    },
    dotActive: {
        width: 28,
        backgroundColor: palette.ink,
    },
    nextButton: {
        height: 56,
        borderRadius: radius.lg,
        backgroundColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        marginBottom: 8,
    },
    nextButtonText: {
        fontFamily: fonts.semibold,
        fontSize: 16,
        color: palette.white,
    },
})
