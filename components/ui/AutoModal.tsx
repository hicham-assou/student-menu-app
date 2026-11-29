import { Modal, Pressable, StyleSheet, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { fonts, palette, radius } from "@/constants/theme"
import { Button } from "./Button"

interface AuthModalProps {
    visible: boolean
    onClose: () => void
    message?: string
}

export function AuthModal({ visible, onClose, message }: AuthModalProps) {
    const router = useRouter()

    const handleLogin = () => {
        onClose()
        router.push("/auth/login")
    }

    const handleSignup = () => {
        onClose()
        router.push("/auth/signup")
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
                <View style={styles.modal}>
                    <View style={styles.icon}>
                        <Ionicons name="lock-closed" size={30} color={palette.ink} />
                    </View>

                    <Text style={styles.title}>Connexion requise</Text>
                    <Text style={styles.message}>{message || "Connecte-toi pour accéder à cette fonctionnalité."}</Text>

                    <View style={styles.buttons}>
                        <Button title="Se connecter" onPress={handleLogin} />
                        <Button title="Créer un compte" onPress={handleSignup} variant="outline" />
                        <Button title="Plus tard" onPress={onClose} variant="ghost" size="sm" />
                    </View>
                </View>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: palette.inkOverlay,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modal: {
        width: "100%",
        maxWidth: 400,
        borderRadius: radius.sheet,
        padding: 24,
        alignItems: "center",
        backgroundColor: palette.white,
    },
    icon: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
    },
    title: {
        fontFamily: fonts.display,
        fontSize: 24,
        letterSpacing: -0.5,
        color: palette.ink,
        marginTop: 16,
        marginBottom: 6,
    },
    message: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 22,
        color: palette.muted,
        textAlign: "center",
        marginBottom: 20,
    },
    buttons: {
        alignSelf: "stretch",
        gap: 10,
    },
})
