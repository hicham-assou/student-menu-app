import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "@/lib/supabase"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { BackButton } from "@/components/ui/kit"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { fonts, palette, radius, type } from "@/constants/theme"

/**
 * Demande d'un lien de réinitialisation. L'e-mail (supabase/templates/reset-password.html)
 * ouvre la page web docs/reset-password.html, où l'on choisit le nouveau mot de passe.
 */
export default function ForgotPasswordScreen() {
    const router = useRouter()
    const params = useLocalSearchParams<{ email?: string }>()
    const [email, setEmail] = useState(params.email ?? "")
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const handleSend = async () => {
        if (!email.trim()) {
            CustomAlertManager.alert("E-mail requis", "Entre l'e-mail de ton compte pour recevoir le lien.", "info")
            return
        }

        try {
            setLoading(true)
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim())

            if (error) {
                const raw = (error.message || "").toLowerCase()
                let errorMessage = "Impossible d'envoyer l'e-mail pour le moment. Réessaie."
                if (error.status === 429) {
                    errorMessage = "Tu viens déjà de demander un lien. Attends un peu avant de réessayer."
                } else if (raw.includes("invalid")) {
                    errorMessage = "Format d'e-mail invalide"
                }
                throw new Error(errorMessage)
            }

            setSent(true)
        } catch (error: any) {
            CustomAlertManager.alert("Erreur", error.message, "error")
        } finally {
            setLoading(false)
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <BackButton />

                    <View style={styles.icon}>
                        <Ionicons name="lock-closed-outline" size={40} color={palette.ink} />
                    </View>

                    <View style={{ gap: 8 }}>
                        <Text style={type.hero}>Mot de passe oublié ?</Text>
                        <Text style={styles.subtitle}>Donne ton e-mail. On t'envoie un lien pour en choisir un nouveau.</Text>
                    </View>

                    <View style={{ gap: 14 }}>
                        <Input
                            label="E-mail du compte"
                            placeholder="toi@exemple.be"
                            value={email}
                            onChangeText={(v) => {
                                setEmail(v)
                                setSent(false)
                            }}
                            autoCapitalize="none"
                            autoComplete="email"
                            keyboardType="email-address"
                        />
                        <Button title={sent ? "Renvoyer le lien" : "Envoyer le lien"} onPress={handleSend} loading={loading} />
                    </View>

                    {sent && (
                        <View style={styles.success} accessibilityLiveRegion="polite">
                            <Ionicons name="checkmark" size={20} color={palette.greenDark} style={{ marginTop: 1 }} />
                            <Text style={styles.successText}>
                                <Text style={{ fontFamily: fonts.bold }}>C'est parti. </Text>
                                Si un compte existe avec cet e-mail, le lien arrive d'ici quelques minutes. Il est
                                valable 1 heure. Pense à regarder dans les spams.
                            </Text>
                        </View>
                    )}

                    <View style={{ flex: 1, minHeight: 24 }} />

                    <Text style={styles.footer}>
                        Ça te revient ?{" "}
                        <Text style={styles.footerLink} onPress={() => router.replace("/auth/login")}>
                            Se connecter
                        </Text>
                    </Text>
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
    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 24,
        gap: 24,
    },
    icon: {
        marginTop: 24,
        width: 84,
        height: 84,
        borderRadius: 26,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
    },
    subtitle: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 22,
        color: palette.muted,
        maxWidth: 320,
    },
    success: {
        flexDirection: "row",
        gap: 12,
        padding: 14,
        borderRadius: radius.lg,
        backgroundColor: palette.greenSoft,
    },
    successText: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 14,
        lineHeight: 20,
        color: palette.greenDark,
    },
    footer: {
        textAlign: "center",
        fontFamily: fonts.medium,
        fontSize: 14,
        color: palette.muted,
    },
    footerLink: {
        fontFamily: fonts.semibold,
        color: palette.ink,
        textDecorationLine: "underline",
    },
})
