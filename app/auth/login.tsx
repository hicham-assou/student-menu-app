import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import { useRouter } from "expo-router"
import { useAuth } from "@/contexts/AuthContext"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { BackButton, PriceTag } from "@/components/ui/kit"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { fonts, palette, type } from "@/constants/theme"

export default function LoginScreen() {
    const router = useRouter()
    const { signIn } = useAuth()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)

    const close = () => (router.canGoBack() ? router.back() : router.replace("/"))

    const handleLogin = async () => {
        if (!email || !password) {
            CustomAlertManager.alert("Champs manquants", "Merci de remplir ton e-mail et ton mot de passe.", "error")
            return
        }

        try {
            setLoading(true)
            const { error } = await signIn(email, password)

            if (error) {
                const raw = (error.message || "").toLowerCase()
                let errorMessage = "Une erreur est survenue lors de la connexion. Réessaie."
                if (raw.includes("invalid login credentials")) {
                    errorMessage = "E-mail ou mot de passe incorrect"
                } else if (raw.includes("email not confirmed")) {
                    errorMessage = "Merci de confirmer ton e-mail avant de te connecter"
                } else if (raw.includes("invalid email")) {
                    errorMessage = "Format d'e-mail invalide"
                }

                CustomAlertManager.alert("Erreur de connexion", errorMessage, "error")
                return
            }

            close()
        } catch (error: any) {
            CustomAlertManager.alert("Erreur de connexion", "Une erreur est survenue", "error")
        } finally {
            setLoading(false)
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <PriceTag price={4.2} size="lg" rotate={-10} style={styles.sticker} />

                    <BackButton onPress={close} label="Fermer" />

                    <View style={styles.header}>
                        <Text style={styles.wordmark}>
                            stud<Text style={{ color: palette.tomato }}>'</Text>table
                        </Text>
                        <Text style={type.hero}>{"Content de te\nrevoir."}</Text>
                        <Text style={styles.subtitle}>Connecte-toi pour retrouver tes favoris et laisser des avis.</Text>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="E-mail"
                            placeholder="toi@exemple.be"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            autoComplete="email"
                            keyboardType="email-address"
                            textContentType="emailAddress"
                        />

                        <View style={{ gap: 6 }}>
                            <Input
                                label="Mot de passe"
                                placeholder="••••••••"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoComplete="password"
                                textContentType="password"
                            />
                            <TouchableOpacity
                                onPress={() =>
                                    router.push({ pathname: "/auth/forgot-password", params: email ? { email } : {} })
                                }
                                style={styles.forgot}
                                accessibilityRole="link"
                            >
                                <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
                            </TouchableOpacity>
                        </View>

                        <Button title="Se connecter" onPress={handleLogin} loading={loading} />
                    </View>

                    <View style={{ flex: 1, minHeight: 24 }} />

                    <View style={styles.footer}>
                        <View style={styles.dividerRow}>
                            <View style={styles.divider} />
                            <Text style={type.meta}>Pas encore de compte ?</Text>
                            <View style={styles.divider} />
                        </View>
                        <Button title="Créer un compte" variant="outline" onPress={() => router.replace("/auth/signup")} />
                        <TouchableOpacity onPress={close} style={styles.guest} accessibilityRole="button">
                            <Text style={styles.guestText}>Continuer sans compte</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 20,
        gap: 24,
    },
    sticker: {
        position: "absolute",
        right: -18,
        top: 56,
        paddingRight: 36,
    },
    header: {
        gap: 10,
        marginTop: 24,
    },
    wordmark: {
        fontFamily: fonts.display,
        fontSize: 20,
        letterSpacing: -0.8,
        color: palette.ink,
    },
    subtitle: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 22,
        color: palette.muted,
        maxWidth: 300,
    },
    form: {
        gap: 16,
    },
    forgot: {
        alignSelf: "flex-end",
        paddingVertical: 4,
    },
    forgotText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
        textDecorationLine: "underline",
    },
    footer: {
        gap: 12,
    },
    dividerRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: palette.line,
    },
    guest: {
        alignSelf: "center",
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
    guestText: {
        fontFamily: fonts.medium,
        fontSize: 14,
        color: palette.muted,
        textDecorationLine: "underline",
    },
})
