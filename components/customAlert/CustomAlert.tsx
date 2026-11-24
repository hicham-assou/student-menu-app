import type React from "react"
import {Modal, StyleSheet, Text, TouchableOpacity, View} from "react-native"
import {fonts, palette, radius} from "@/constants/theme"
import {Ionicons} from "@expo/vector-icons"

type AlertType = "success" | "error" | "info" | "warning" | "confirm"

interface AlertButton {
    text: string
    onPress?: () => void
    style?: "default" | "cancel" | "destructive"
}

interface CustomAlertProps {
    visible: boolean
    type?: AlertType
    title: string
    message?: string
    buttons?: AlertButton[]
    onClose: () => void
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
                                                            visible,
                                                            type = "info",
                                                            title,
                                                            message,
                                                            buttons = [{text: "OK"}],
                                                            onClose,
                                                        }) => {
    const getIcon = () => {
        switch (type) {
            case "success":
                return {name: "checkmark", color: palette.greenDark, bg: palette.greenSoft}
            case "error":
                return {name: "close", color: palette.tomatoDark, bg: palette.tomatoSoft}
            case "warning":
                return {name: "warning-outline", color: palette.mustardDark, bg: palette.mustardSoft}
            case "confirm":
                return {name: "help", color: palette.ink, bg: palette.mustard}
            default:
                return {name: "information", color: palette.ink, bg: palette.mustard}
        }
    }

    const icon = getIcon()

    const handleButtonPress = (button: AlertButton) => {
        if (button.onPress) {
            button.onPress()
        }
        onClose()
    }

    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.container}>
                    <View style={[styles.iconContainer, {backgroundColor: icon.bg}]}>
                        <Ionicons name={icon.name as any} size={30} color={icon.color}/>
                    </View>

                    <Text style={styles.title}>{title}</Text>

                    {message && <Text style={styles.message}>{message}</Text>}

                    <View style={styles.buttonsContainer}>
                        {buttons.map((button, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.button,
                                    button.style === "cancel" && styles.buttonCancel,
                                    button.style === "destructive" && styles.buttonDestructive,
                                    buttons.length === 1 && styles.buttonSingle,
                                ]}
                                onPress={() => handleButtonPress(button)}
                            >
                                <Text
                                    style={[
                                        styles.buttonText,
                                        button.style === "cancel" && styles.buttonTextCancel,
                                        button.style === "destructive" && styles.buttonTextDestructive,
                                    ]}
                                >
                                    {button.text}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    )
}

// Hook pour utiliser facilement le CustomAlert
let alertInstance: ((props: Omit<CustomAlertProps, "visible" | "onClose">) => void) | null = null

export const setAlertInstance = (instance: (props: Omit<CustomAlertProps, "visible" | "onClose">) => void) => {
    alertInstance = instance
}

export const CustomAlertManager = {
    alert: (title: string, message?: string, type?: AlertType, buttons?: AlertButton[]) => {
        if (alertInstance) {
            alertInstance({
                title,
                message,
                buttons: buttons || [{text: "OK"}],
                type,
            })
        }
    },
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: palette.inkOverlay,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    container: {
        backgroundColor: palette.white,
        borderRadius: radius.sheet,
        padding: 24,
        width: "100%",
        maxWidth: 380,
        alignItems: "center",
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 14,
        transform: [{rotate: "-6deg"}],
    },
    title: {
        fontFamily: fonts.display,
        fontSize: 22,
        letterSpacing: -0.4,
        color: palette.ink,
        textAlign: "center",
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
    buttonsContainer: {
        flexDirection: "row",
        gap: 10,
        width: "100%",
    },
    button: {
        flex: 1,
        height: 50,
        borderRadius: radius.md,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 10,
    },
    buttonSingle: {
        flex: 1,
    },
    buttonCancel: {
        backgroundColor: palette.white,
        borderWidth: 1.5,
        borderColor: palette.ink,
    },
    buttonDestructive: {
        backgroundColor: palette.tomatoDark,
    },
    buttonText: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.white,
        textAlign: "center",
    },
    buttonTextCancel: {
        color: palette.ink,
    },
    buttonTextDestructive: {
        color: palette.white,
    },
})
