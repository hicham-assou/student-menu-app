import {Text} from "react-native"
import {LegalScreen, legal} from "@/components/legal/LegalLayout"
import {palette} from "@/constants/theme"

export default function PrivacyScreen() {
    return (
        <LegalScreen current="privacy" title="Politique de confidentialité" updated="Dernière mise à jour : Janvier 2026">

                <Text style={legal.paragraph}>
                    Chez Stud'Table, nous prenons très au sérieux la protection de vos données personnelles. Cette
                    politique de
                    confidentialité explique comment nous collectons, utilisons et protégeons vos informations.
                </Text>

                <Text style={legal.sectionTitle}>1. Données collectées</Text>
                <Text style={legal.subtitle}>Informations de compte :</Text>
                <Text style={legal.bulletPoint}>• Nom complet</Text>
                <Text style={legal.bulletPoint}>• Adresse email</Text>
                <Text style={legal.bulletPoint}>• Mot de passe (crypté)</Text>
                <Text style={legal.bulletPoint}>• Statut (étudiant ou gérant de
                    restaurant)</Text>

                <Text style={legal.subtitle}>Données d'utilisation :</Text>
                <Text style={legal.bulletPoint}>• Restaurants consultés</Text>
                <Text style={legal.bulletPoint}>• Favoris enregistrés</Text>
                <Text style={legal.bulletPoint}>• Avis et notes publiés</Text>
                <Text style={legal.bulletPoint}>
                    • Position géographique (avec votre consentement)
                </Text>

                <Text style={legal.sectionTitle}>2. Utilisation des données</Text>
                <Text style={legal.paragraph}>Nous utilisons vos données pour :</Text>
                <Text style={legal.bulletPoint}>• Fournir et améliorer nos services</Text>
                <Text style={legal.bulletPoint}>• Personnaliser votre expérience
                    utilisateur</Text>
                <Text style={legal.bulletPoint}>
                    • Vous montrer des restaurants à proximité de votre position
                </Text>
                <Text style={legal.bulletPoint}>
                    • Envoyer des notifications importantes (avec votre consentement)
                </Text>
                <Text style={legal.bulletPoint}>
                    • Générer des statistiques anonymisées pour les restaurants partenaires
                </Text>

                <Text style={legal.sectionTitle}>3. Partage des données</Text>
                <Text style={legal.paragraph}>
                    Nous ne vendons jamais vos données personnelles. Vos informations peuvent être partagées uniquement
                    dans les
                    cas suivants :
                </Text>
                <Text style={legal.bulletPoint}>
                    • Avec les restaurants partenaires : uniquement des statistiques anonymisées (nombre de vues, clics)
                </Text>
                <Text style={legal.bulletPoint}>
                    • Avec nos prestataires de services : hébergement, analytics (Supabase, Vercel)
                </Text>
                <Text style={legal.bulletPoint}>
                    • Si requis par la loi ou pour protéger nos droits
                </Text>

                <Text style={legal.sectionTitle}>4. Sécurité des données</Text>
                <Text style={legal.paragraph}>
                    Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour
                    protéger vos
                    données :
                </Text>
                <Text style={legal.bulletPoint}>• Chiffrement des données en transit
                    (HTTPS)</Text>
                <Text style={legal.bulletPoint}>
                    • Stockage sécurisé des mots de passe (hachage bcrypt)
                </Text>
                <Text style={legal.bulletPoint}>• Accès restreint aux données
                    personnelles</Text>
                <Text style={legal.bulletPoint}>• Audits réguliers de sécurité</Text>

                <Text style={legal.sectionTitle}>5. Vos droits</Text>
                <Text style={legal.paragraph}>
                    Conformément au RGPD, vous disposez des droits suivants :
                </Text>
                <Text style={legal.bulletPoint}>
                    • Droit d'accès : obtenir une copie de vos données
                </Text>
                <Text style={legal.bulletPoint}>
                    • Droit de rectification : corriger vos données inexactes
                </Text>
                <Text style={legal.bulletPoint}>
                    • Droit à l'effacement : supprimer votre compte et vos données
                </Text>
                <Text style={legal.bulletPoint}>
                    • Droit à la portabilité : exporter vos données
                </Text>
                <Text style={legal.bulletPoint}>
                    • Droit d'opposition : vous opposer au traitement de vos données
                </Text>

                <Text style={legal.sectionTitle}>6. Cookies et technologies similaires</Text>
                <Text style={legal.paragraph}>
                    Nous utilisons des cookies et technologies similaires pour améliorer votre expérience. Vous pouvez
                    gérer vos
                    préférences de cookies dans les paramètres de l'application.
                </Text>

                <Text style={legal.sectionTitle}>7. Données de localisation</Text>
                <Text style={legal.paragraph}>
                    L'accès à votre position géographique est optionnel et nécessite votre consentement explicite. Vous
                    pouvez
                    désactiver la géolocalisation à tout moment dans les paramètres de votre appareil. Les données de
                    localisation
                    ne sont jamais stockées de manière permanente.
                </Text>

                <Text style={legal.sectionTitle}>8. Conservation des données</Text>
                <Text style={legal.paragraph}>
                    Nous conservons vos données personnelles aussi longtemps que votre compte est actif. Si vous
                    supprimez votre
                    compte, vos données seront définitivement effacées dans un délai de 30 jours, sauf obligation légale
                    de
                    conservation.
                </Text>

                <Text style={legal.sectionTitle}>9. Modifications</Text>
                <Text style={legal.paragraph}>
                    Nous pouvons mettre à jour cette politique de confidentialité. Vous serez informé des changements
                    significatifs par email ou notification dans l'application.
                </Text>

                <Text style={legal.sectionTitle}>10. Contact</Text>
                <Text style={legal.paragraph}>
                    Pour toute question concernant cette politique ou pour exercer vos droits, contactez-nous à :
                </Text>
                <Text style={legal.bulletPoint}>Email : StudTable@outlook.com</Text>

        </LegalScreen>
    )
}
