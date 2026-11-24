import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View} from "react-native"
import {Ionicons} from "@expo/vector-icons"
import {SafeAreaView} from "react-native-safe-area-context"
import {useEffect, useState} from "react"
import {useRouter} from "expo-router"
import {fonts, palette, type} from "@/constants/theme"
import {Input} from "@/components/ui/Input"
import {Button} from "@/components/ui/Button"
import {CustomAlertManager} from "@/components/customAlert/CustomAlert";
import {supabase} from "@/lib/supabase";

export default function ResetPasswordScreen() {
    const router = useRouter()

    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [isValidSession, setIsValidSession] = useState(false)

    useEffect(() => {
        // Vérifier si l'utilisateur a une session de récupération valide
        supabase.auth.getSession().then(({data: {session}}) => {
            if (session) {
                setIsValidSession(true)
            } else {
                CustomAlertManager.alert(
                    "Lien invalide",
                    "Le lien de réinitialisation est invalide ou a expiré. Merci de demander un nouveau lien.",
                    "error",
                )
                router.replace("/auth/login")
            }
        })
    }, [])

    const validatePassword = (password: string): { isValid: boolean; message?: string } => {
        if (password.length < 8) {
            return {isValid: false, message: "Le mot de passe doit contenir au moins 8 caractères"}
        }
        if (!/[A-Z]/.test(password)) {
            return {isValid: false, message: "Le mot de passe doit contenir au moins une majuscule"}
        }
        if (!/[a-z]/.test(password)) {
            return {isValid: false, message: "Le mot de passe doit contenir au moins une minuscule"}
        }
        if (!/[0-9]/.test(password)) {
            return {isValid: false, message: "Le mot de passe doit contenir au moins un chiffre"}
        }
        if (!/[!@#$%^&*(),.?":{}|<>_-]/.test(password)) {
            return {
                isValid: false,
                message: 'Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*(),.?":{}|<>_-)',
            }
        }
        return {isValid: true}
    }

    const handleResetPassword = async () => {
        if (!newPassword || !confirmPassword) {
            CustomAlertManager.alert("Erreur", "Merci de remplir tous les champs", "error")
            return
        }

        if (newPassword !== confirmPassword) {
            CustomAlertManager.alert("Erreur", "Les mots de passe ne correspondent pas", "error")
            return
        }

        const validation = validatePassword(newPassword)
        if (!validation.isValid) {
            CustomAlertManager.alert("Mot de passe invalide", validation.message || "", "error")
            return
        }

        try {
            setLoading(true)
            const {error} = await supabase.auth.updateUser({password: newPassword})

            if (error) {
                throw error
            }

            CustomAlertManager.alert(
                "Succès !",
                "Ton mot de passe a été réinitialisé avec succès. Tu peux maintenant te connecter.",
                "success",
            )

            // Déconnexion et redirection vers login
            await supabase.auth.signOut()
            router.replace("/auth/login")
        } catch (error: any) {
            CustomAlertManager.alert("Erreur", error.message || "Une erreur est survenue", "error")
        } finally {
            setLoading(false)
        }
    }

    if (!isValidSession) {
        return (
            <SafeAreaView style={[styles.container, styles.centerContent]}>
                <Text style={type.meta}>Chargement…</Text>
            </SafeAreaView>
        )
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex: 1}}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.icon}>
                        <Ionicons name="key-outline" size={40} color={palette.ink}/>
                    </View>

                    <View style={{gap: 8}}>
                        <Text style={type.hero}>Nouveau mot de passe</Text>
                        <Text style={styles.subtitle}>Choisis un nouveau mot de passe sécurisé pour ton compte.</Text>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="Nouveau mot de passe"
                            placeholder="••••••••"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                            hint="8 caractères min., 1 majuscule, 1 minuscule, 1 chiffre et 1 caractère spécial."
                        />

                        <Input
                            label="Confirmer le mot de passe"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />

                        <Button
                            title="Enregistrer le mot de passe"
                            onPress={handleResetPassword}
                            loading={loading}
                        />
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
    centerContent: {
        alignItems: "center",
        justifyContent: "center",
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 28,
        gap: 24,
    },
    icon: {
        width: 84,
        height: 84,
        borderRadius: 26,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{rotate: "-6deg"}],
    },
    subtitle: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 22,
        color: palette.muted,
    },
    form: {
        gap: 16,
    },
})
