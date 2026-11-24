import {Linking, Text, TouchableOpacity, View} from "react-native"
import {LegalScreen, legal} from "@/components/legal/LegalLayout"
import {palette} from "@/constants/theme"
import { Ionicons } from "@expo/vector-icons"

export default function MentionsScreen() {
    return (
        <LegalScreen current="mentions" title="Mentions légales">

                <Text style={legal.sectionTitle}>1. Éditeur de l'application</Text>
                <Text style={legal.paragraph}>
                    Raison sociale : AAD Services SRL{"\n"}
                    Siège social : Rue des Quatre-Vents 108, 1080 Bruxelles, Belgique{"\n"}
                    Numéro d'entreprise : BE 1016.041.643{"\n"}
                    Email : StudTable@outlook.com{"\n"}
                </Text>

                <Text style={legal.sectionTitle}>2. Hébergement</Text>

                <Text style={legal.paragraph}>
                    Base de données hébergée par :{"\n"}
                    Supabase Inc.{"\n"}
                    970 Toa Payoh North, #07-04{"\n"}
                    Singapore 318992{"\n"}
                    Site web : aad-services.com
                </Text>

                <Text style={legal.sectionTitle}>3. Propriété intellectuelle</Text>
                <Text style={legal.paragraph}>
                    L'ensemble du contenu de l'application Stud'Table (textes, images, logos, icônes, code source) est
                    la
                    propriété exclusive de AAD Services SRL, sauf mention contraire.{"\n\n"}
                    Toute reproduction, distribution, modification ou utilisation à des fins commerciales sans
                    autorisation
                    préalable est strictement interdite et constitue une contrefaçon sanctionnée par le Code de droit
                    économique
                    belge.
                </Text>

                <Text style={legal.sectionTitle}>4. Protection des données personnelles</Text>
                <Text style={legal.paragraph}>
                    Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi belge du 30
                    juillet 2018,
                    vous disposez d'un droit d'accès, de rectification, d'effacement et de portabilité de vos données
                    personnelles.{"\n\n"}
                    Pour exercer ces droits, contactez notre délégué à la protection des données :{"\n"}
                    Email : StudTable@outlook.com
                </Text>

                <Text style={legal.sectionTitle}>5. Responsabilité</Text>
                <Text style={legal.paragraph}>
                    Stud'Table s'efforce de fournir des informations précises et à jour. Toutefois, nous ne
                    garantissons pas
                    l'exactitude, l'exhaustivité ou la pertinence des informations diffusées.{"\n\n"}
                    Stud'Table ne peut être tenu responsable des erreurs, omissions, ou résultats obtenus par
                    l'utilisation de
                    ces informations. Les informations sur les restaurants (menus, prix, horaires) sont fournies par les
                    établissements eux-mêmes.
                </Text>

                <Text style={legal.sectionTitle}>6. Liens hypertextes</Text>
                <Text style={legal.paragraph}>
                    L'application peut contenir des liens vers des sites externes. Stud'Table n'exerce aucun contrôle
                    sur ces
                    sites et décline toute responsabilité quant à leur contenu.
                </Text>

                <Text style={legal.sectionTitle}>7. Droit applicable</Text>
                <Text style={legal.paragraph}>
                    Les présentes mentions légales sont régies par le droit belge. Tout litige relatif à l'utilisation
                    de
                    l'application Stud'Table sera soumis à la compétence exclusive des tribunaux de Bruxelles.
                </Text>

                <Text style={legal.sectionTitle}>8. Contact</Text>
                <TouchableOpacity
                    style={legal.contactCard}
                    onPress={() => Linking.openURL("mailto:StudTable@outlook.com")}
                >
                    <View style={legal.iconContainer}>
                        <Ionicons name="mail" size={24} color={palette.ink} />
                    </View>
                    <View style={legal.contactInfo}>
                        <Text style={legal.contactLabel}>Email</Text>
                        <Text style={legal.contactValue}>StudTable@outlook.com</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={palette.muted} />
                </TouchableOpacity>
        </LegalScreen>
    )
}
