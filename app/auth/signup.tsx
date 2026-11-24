import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "@/contexts/AuthContext"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { BackButton, SoonBadge } from "@/components/ui/kit"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { fonts, palette, type } from "@/constants/theme"

const PASSWORD_RULES = [
    { test: (p: string) => p.length >= 8, message: "Le mot de passe doit contenir au moins 8 caractères" },
    { test: (p: string) => /[A-Z]/.test(p), message: "Le mot de passe doit contenir au moins une majuscule" },
    { test: (p: string) => /[a-z]/.test(p), message: "Le mot de passe doit contenir au moins une minuscule" },
    { test: (p: string) => /[0-9]/.test(p), message: "Le mot de passe doit contenir au moins un chiffre" },
    {
        test: (p: string) => /[!@#$%^&*(),.?":{}|<>_-]/.test(p),
        message: "Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*_-...)",
    },
]

export default function SignupScreen() {
    const router = useRouter()
    const { signUp } = useAuth()

    const [fullName, setFullName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [loading, setLoading] = useState(false)

    const passed = PASSWORD_RULES.filter((r) => r.test(password)).length
    const strength = password.length === 0 ? 0 : passed <= 2 ? 1 : passed <= 4 ? 2 : 3
    const strengthLabel = ["", "Trop faible", "Presque", "Solide"][strength]
    const strengthColor = [palette.line, palette.tomato, palette.amberDot, palette.green][strength]

    const validatePassword = (pwd: string): { isValid: boolean; message: string } => {
        const failed = PASSWORD_RULES.find((r) => !r.test(pwd))
        return failed ? { isValid: false, message: failed.message } : { isValid: true, message: "" }
    }

    const handleSignup = async () => {
        if (!email || !password || !confirmPassword) {
            CustomAlertManager.alert("Champs manquants", "Merci de remplir tous les champs requis.", "error")
            return
        }

        const passwordValidation = validatePassword(password)
        if (!passwordValidation.isValid) {
            CustomAlertManager.alert("Mot de passe faible", passwordValidation.message, "error")
            return
        }

        if (password !== confirmPassword) {
            CustomAlertManager.alert("Erreur", "Les mots de passe ne correspondent pas", "error")
            return
        }

        try {
            setLoading(true)
            const { error } = await signUp(email, password, fullName || "", "student")

            if (error) {
                const raw = (error.message || "").toLowerCase()
                // Par défaut : message générique (jamais l'erreur technique brute)
                let errorMessage = "Une erreur est survenue lors de l'inscription. Réessaie."
                if (
                    raw.includes("already registered") ||
                    raw.includes("duplicate key") ||
                    raw.includes("already exists") ||
                    raw.includes("profiles_pkey")
                ) {
                    errorMessage = "Cet e-mail est déjà utilisé"
                } else if (raw.includes("invalid email")) {
                    errorMessage = "Format d'e-mail invalide"
                } else if (raw.includes("password")) {
                    errorMessage = "Le mot de passe ne respecte pas les critères de sécurité"
                }

                CustomAlertManager.alert("Erreur d'inscription", errorMessage, "error")
                return
            }

            CustomAlertManager.alert("Bienvenue !", "Ton compte a été créé.", "success", [
                { text: "OK", onPress: () => router.replace("/(tabs)/profile") },
            ])
        } catch (error: any) {
            CustomAlertManager.alert("Erreur d'inscription", "Une erreur est survenue", "error")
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
                    <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />

                    <View style={{ gap: 8 }}>
                        <Text style={type.hero}>Crée ton compte.</Text>
                        <Text style={styles.subtitle}>Gratuit pour les étudiant·es. Une minute, pas plus.</Text>
                    </View>

                    {/* Rôle */}
                    <View style={{ gap: 10 }}>
                        <Text style={type.label}>Tu es…</Text>
                        <View style={styles.roleRow}>
                            <View
                                style={[styles.roleCard, styles.roleActive]}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: true }}
                            >
                                <View style={[styles.roleIcon, { backgroundColor: palette.mustard }]}>
                                    <Ionicons name="school-outline" size={22} color={palette.ink} />
                                </View>
                                <Text style={styles.roleTitle}>Étudiant·e</Text>
                                <Text style={type.caption}>Je cherche où manger</Text>
                                <View style={styles.roleCheck}>
                                    <Ionicons name="checkmark" size={14} color={palette.mustard} />
                                </View>
                            </View>
                            <TouchableOpacity
                                style={[styles.roleCard, { opacity: 0.75 }]}
                                activeOpacity={0.8}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: false }}
                                onPress={() =>
                                    CustomAlertManager.alert(
                                        "Bientôt disponible",
                                        "L'inscription des gérants arrive bientôt. En attendant, écris-nous depuis Aide & support pour ajouter ton resto.",
                                        "info",
                                    )
                                }
                            >
                                <View style={[styles.roleIcon, { backgroundColor: palette.paper }]}>
                                    <Ionicons name="storefront-outline" size={22} color={palette.ink} />
                                </View>
                                <Text style={styles.roleTitle}>Gérant·e</Text>
                                <Text style={type.caption}>J'ai un resto</Text>
                                <SoonBadge style={styles.roleSoon} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="Nom complet"
                            labelHint="(optionnel)"
                            placeholder="Prénom Nom"
                            value={fullName}
                            onChangeText={setFullName}
                            autoComplete="name"
                        />

                        <Input
                            label="E-mail"
                            placeholder="toi@exemple.be"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            autoComplete="email"
                            keyboardType="email-address"
                        />

                        <View style={{ gap: 8 }}>
                            <Input
                                label="Mot de passe"
                                placeholder="••••••••"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoComplete="new-password"
                            />
                            <View style={styles.strengthRow} accessibilityLabel={`Force du mot de passe : ${strengthLabel || "vide"}`}>
                                {[1, 2, 3].map((i) => (
                                    <View
                                        key={i}
                                        style={[styles.strengthBar, { backgroundColor: i <= strength ? strengthColor : palette.line }]}
                                    />
                                ))}
                            </View>
                            <Text style={type.caption}>
                                {strengthLabel ? `${strengthLabel} · ` : ""}8 caractères min., 1 majuscule, 1 minuscule, 1 chiffre et 1
                                caractère spécial
                            </Text>
                        </View>

                        <Input
                            label="Confirmer le mot de passe"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            error={
                                confirmPassword.length > 0 && confirmPassword !== password
                                    ? "Les mots de passe ne correspondent pas"
                                    : undefined
                            }
                        />

                        <Text style={styles.legal}>
                            En créant un compte, tu acceptes les{" "}
                            <Text style={styles.legalLink} onPress={() => router.push("/legal/terms")}>
                                conditions d'utilisation
                            </Text>{" "}
                            et la{" "}
                            <Text style={styles.legalLink} onPress={() => router.push("/legal/privacy")}>
                                politique de confidentialité
                            </Text>
                            .
                        </Text>

                        <Button title="Créer mon compte" onPress={handleSignup} loading={loading} />
                    </View>

                    <Text style={styles.footer}>
                        Déjà inscrit·e ?{" "}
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
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 28,
        gap: 22,
    },
    subtitle: {
        fontFamily: fonts.regular,
        fontSize: 15,
        color: palette.muted,
    },
    roleRow: {
        flexDirection: "row",
        gap: 10,
    },
    roleCard: {
        flex: 1,
        padding: 14,
        gap: 4,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: palette.line,
        backgroundColor: palette.white,
    },
    roleActive: {
        borderWidth: 2,
        borderColor: palette.ink,
    },
    roleIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 6,
    },
    roleTitle: {
        fontFamily: fonts.bold,
        fontSize: 15,
        color: palette.ink,
    },
    roleCheck: {
        position: "absolute",
        top: 12,
        right: 12,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    roleSoon: {
        position: "absolute",
        top: 12,
        right: 12,
    },
    form: {
        gap: 14,
    },
    strengthRow: {
        flexDirection: "row",
        gap: 4,
    },
    strengthBar: {
        flex: 1,
        height: 4,
        borderRadius: 2,
    },
    legal: {
        fontFamily: fonts.medium,
        fontSize: 13,
        lineHeight: 19,
        color: palette.body,
    },
    legalLink: {
        fontFamily: fonts.semibold,
        color: palette.ink,
        textDecorationLine: "underline",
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
