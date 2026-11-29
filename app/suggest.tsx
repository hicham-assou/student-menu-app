import { useState } from "react"
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "@/contexts/AuthContext"
import { submitSuggestion } from "@/lib/suggestions"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { ScreenHeader, Segmented } from "@/components/ui/kit"
import { fonts, palette, radius } from "@/constants/theme"

type Mode = "new" | "correction"

export default function SuggestScreen() {
    const router = useRouter()
    const { user } = useAuth()
    const params = useLocalSearchParams<{
        type?: string
        restaurantId?: string
        restaurantName?: string
    }>()

    const [mode, setMode] = useState<Mode>(params.type === "correction" ? "correction" : "new")
    const isCorrection = mode === "correction"
    // Correction lancée depuis une fiche : le resto est déjà connu
    const knownRestaurant = isCorrection && !!params.restaurantId

    const [name, setName] = useState("")
    const [address, setAddress] = useState("")
    const [city, setCity] = useState("")
    const [message, setMessage] = useState("")
    const [email, setEmail] = useState(user?.email ?? "")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async () => {
        if (isCorrection) {
            if (!knownRestaurant && !name.trim()) {
                CustomAlertManager.alert("Oups", "Indique le nom du resto concerné.", "error")
                return
            }
            if (!message.trim()) {
                CustomAlertManager.alert("Oups", "Décris l'erreur que tu as remarquée.", "error")
                return
            }
        } else {
            if (!name.trim() || !city.trim()) {
                CustomAlertManager.alert("Oups", "Indique au moins le nom du resto et la ville.", "error")
                return
            }
        }

        setLoading(true)
        const ok = await submitSuggestion({
            type: isCorrection ? "correction" : "new",
            restaurant_id: knownRestaurant ? params.restaurantId : null,
            restaurant_name: knownRestaurant ? params.restaurantName : name.trim(),
            address: address.trim() || undefined,
            city: city.trim() || undefined,
            message: message.trim() || undefined,
            contact_email: email.trim() || undefined,
        })
        setLoading(false)

        if (ok) {
            CustomAlertManager.alert(
                "Merci !",
                isCorrection
                    ? "Ton signalement a bien été envoyé. On vérifie ça au plus vite."
                    : "Ta suggestion a bien été envoyée. Merci d'enrichir Stud'Table !",
                "success",
                [{ text: "OK", onPress: () => router.back() }],
            )
        } else {
            CustomAlertManager.alert("Erreur", "Impossible d'envoyer pour le moment. Réessaie plus tard.", "error")
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
            >
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    <ScreenHeader
                        title={isCorrection ? "Une info à corriger ?" : "Un bon plan à partager ?"}
                        subtitle={
                            isCorrection
                                ? knownRestaurant
                                    ? `Quelque chose est faux sur « ${params.restaurantName ?? "ce resto"} » ? Dis-nous quoi.`
                                    : "Dis-nous quel resto et ce qui ne va pas."
                                : "Dis-nous où, on contacte le resto pour l'ajouter."
                        }
                    />

                    {!knownRestaurant && (
                        <Segmented<Mode>
                            options={[
                                { value: "new", label: "Nouveau resto" },
                                { value: "correction", label: "Corriger une info" },
                            ]}
                            value={mode}
                            onChange={setMode}
                        />
                    )}

                    <View style={styles.form}>
                        {!knownRestaurant && (
                            <Input label="Nom du restaurant" required value={name} onChangeText={setName} placeholder="Ex : Chez Ali" />
                        )}

                        {!isCorrection && (
                            <View style={styles.twoCols}>
                                <View style={{ flex: 1.6 }}>
                                    <Input
                                        label="Adresse"
                                        value={address}
                                        onChangeText={setAddress}
                                        placeholder="Ex : Ch. d'Ixelles 120"
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Input label="Ville" required value={city} onChangeText={setCity} placeholder="Ixelles" />
                                </View>
                            </View>
                        )}

                        <Input
                            label={isCorrection ? "Que faut-il corriger ?" : "Ce que tu sais"}
                            required={isCorrection}
                            labelHint={isCorrection ? undefined : "(menu, prix…)"}
                            value={message}
                            onChangeText={setMessage}
                            placeholder={
                                isCorrection ? "Ex : le menu étudiant est à 8 €, pas 7 €" : "Ex : menu étudiant à 6,50 € le midi"
                            }
                            multiline
                        />

                        <Input
                            label="Ton e-mail"
                            labelHint="(optionnel)"
                            value={email}
                            onChangeText={setEmail}
                            placeholder="Pour qu'on puisse te recontacter"
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />

                        <Button
                            title={isCorrection ? "Envoyer le signalement" : "Envoyer la suggestion"}
                            iconRight="arrow-forward"
                            onPress={handleSubmit}
                            loading={loading}
                        />
                    </View>

                    <View style={styles.note}>
                        <View style={styles.noteIcon}>
                            <Ionicons name="checkmark" size={18} color={palette.ink} />
                        </View>
                        <Text style={styles.noteText}>
                            On vérifie chaque suggestion avant de l'ajouter. Les restos n'apparaissent qu'avec un vrai menu étudiant.
                        </Text>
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
    content: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 40,
        gap: 20,
    },
    form: {
        gap: 14,
    },
    twoCols: {
        flexDirection: "row",
        gap: 10,
    },
    note: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        padding: 14,
        borderRadius: radius.lg,
        backgroundColor: palette.white,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: palette.switchOff,
    },
    noteIcon: {
        width: 36,
        height: 36,
        borderRadius: 11,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
    },
    noteText: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 13,
        lineHeight: 19,
        color: palette.body,
    },
})
