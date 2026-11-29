import { useState, type ReactNode } from "react"
import { StyleSheet, Text, TextInput, TouchableOpacity, View, type TextInputProps } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { fonts, palette, radius } from "@/constants/theme"

interface InputProps extends TextInputProps {
    label?: string
    /** Petit texte après le libellé, ex. « (optionnel) » */
    labelHint?: string
    required?: boolean
    error?: string
    hint?: string
    right?: ReactNode
    /** Fond blanc (par défaut) ou papier quand le champ est déjà posé sur une carte blanche */
    tone?: "white" | "paper"
}

/** Champ de saisie : libellé au-dessus, focus encre + halo moutarde, œil pour les mots de passe. */
export function Input({
    label,
    labelHint,
    required,
    error,
    hint,
    right,
    tone = "white",
    secureTextEntry,
    style,
    multiline,
    onFocus,
    onBlur,
    ...props
}: InputProps) {
    const [showPassword, setShowPassword] = useState(false)
    const [focused, setFocused] = useState(false)
    const isPasswordField = !!secureTextEntry

    return (
        <View style={styles.container}>
            {label ? (
                <Text style={styles.label}>
                    {label}
                    {required ? <Text style={{ color: palette.tomatoDark }}> *</Text> : null}
                    {labelHint ? <Text style={styles.labelHint}> {labelHint}</Text> : null}
                </Text>
            ) : null}
            <View>
                <TextInput
                    style={[
                        styles.input,
                        multiline && styles.multiline,
                        { backgroundColor: tone === "paper" ? palette.paper : palette.white },
                        focused && styles.focused,
                        error ? styles.errored : null,
                        isPasswordField || right ? styles.withRight : null,
                        style,
                    ]}
                    placeholderTextColor={palette.placeholder}
                    secureTextEntry={isPasswordField && !showPassword}
                    multiline={multiline}
                    textAlignVertical={multiline ? "top" : "center"}
                    onFocus={(e) => {
                        setFocused(true)
                        onFocus?.(e)
                    }}
                    onBlur={(e) => {
                        setFocused(false)
                        onBlur?.(e)
                    }}
                    {...props}
                />
                {isPasswordField ? (
                    <TouchableOpacity
                        style={styles.rightSlot}
                        onPress={() => setShowPassword(!showPassword)}
                        accessibilityRole="button"
                        accessibilityLabel={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                        <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={21} color={palette.muted} />
                    </TouchableOpacity>
                ) : right ? (
                    <View style={styles.rightSlot} pointerEvents="none">
                        {right}
                    </View>
                ) : null}
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 6,
    },
    label: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    labelHint: {
        fontFamily: fonts.medium,
        color: palette.muted,
    },
    input: {
        height: 54,
        borderRadius: radius.md,
        paddingHorizontal: 16,
        fontFamily: fonts.medium,
        fontSize: 15,
        color: palette.ink,
        borderWidth: 1,
        borderColor: palette.line,
    },
    multiline: {
        height: undefined,
        minHeight: 110,
        paddingTop: 14,
        paddingBottom: 14,
        lineHeight: 22,
    },
    focused: {
        borderWidth: 2,
        borderColor: palette.ink,
        paddingHorizontal: 15,
    },
    errored: {
        borderColor: palette.tomatoDark,
    },
    withRight: {
        paddingRight: 52,
    },
    rightSlot: {
        position: "absolute",
        right: 5,
        top: 5,
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
    errorText: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.tomatoDark,
    },
    hint: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.muted,
    },
})
