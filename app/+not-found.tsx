import { Stack, useRouter } from "expo-router"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { CategoryIcon } from "@/components/ui/CategoryArt"
import { Button } from "@/components/ui/Button"
import { fonts, palette, shadow, type } from "@/constants/theme"

export default function NotFoundScreen() {
    const router = useRouter()
    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <View style={styles.plateWrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <View style={[styles.plate, shadow.float]}>
                    <View style={styles.plateRim}>
                        <CategoryIcon category="other" size={64} color="#B7B1A5" strokeWidth={1.4} />
                    </View>
                </View>
                <View style={styles.sticker}>
                    <Text style={styles.stickerText}>épuisé</Text>
                </View>
            </View>

            <View style={{ gap: 10, alignItems: "center" }}>
                <Text style={[type.screenTitle, { fontSize: 32, textAlign: "center" }]}>Cette page n'est plus à la carte.</Text>
                <Text style={styles.text}>
                    Le lien est peut-être ancien ou le resto a quitté l'app. Retourne à l'accueil pour trouver un autre bon plan.
                </Text>
            </View>

            <Button title="Retour à l'accueil" onPress={() => router.replace("/")} style={{ alignSelf: "stretch" }} />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        gap: 28,
    },
    plateWrap: {
        width: 220,
        height: 220,
    },
    plate: {
        flex: 1,
        borderRadius: 110,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
    },
    plateRim: {
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 2,
        borderColor: palette.line,
        alignItems: "center",
        justifyContent: "center",
    },
    sticker: {
        position: "absolute",
        right: -18,
        top: 18,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 14,
        backgroundColor: palette.mustard,
        transform: [{ rotate: "10deg" }],
    },
    stickerText: {
        fontFamily: fonts.display,
        fontSize: 22,
        color: palette.ink,
    },
    text: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 22,
        color: palette.muted,
        textAlign: "center",
        maxWidth: 300,
    },
})
