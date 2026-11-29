import {Text} from "react-native"
import {LegalScreen, legal} from "@/components/legal/LegalLayout"
import {palette} from "@/constants/theme"

export default function TermsScreen() {
    return (
        <LegalScreen current="terms" title="Conditions d'utilisation" updated="Dernière mise à jour : 1er novembre 2026">

                <Text style={legal.sectionTitle}>1. Acceptation des conditions</Text>
                <Text style={legal.paragraph}>
                    En accédant et en utilisant l'application Stud'Table, vous acceptez d'être lié par les présentes
                    conditions
                    générales d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre
                    application.
                </Text>

                <Text style={legal.sectionTitle}>2. Description du service</Text>
                <Text style={legal.paragraph}>
                    Stud'Table est une plateforme mobile qui connecte les étudiants avec des restaurants proposant des
                    menus
                    étudiants. L'application permet de découvrir, consulter et localiser des établissements de
                    restauration
                    offrant des tarifs préférentiels pour les étudiants.
                </Text>

                <Text style={legal.sectionTitle}>3. Compte utilisateur</Text>
                <Text style={legal.paragraph}>
                    Pour accéder à certaines fonctionnalités de l'application, vous devez créer un compte. Vous êtes
                    responsable
                    de maintenir la confidentialité de vos identifiants et de toutes les activités effectuées sous votre
                    compte.
                    Vous devez nous informer immédiatement de toute utilisation non autorisée de votre compte.
                </Text>

                <Text style={legal.sectionTitle}>4. Utilisation acceptable</Text>
                <Text style={legal.paragraph}>Vous vous engagez à :</Text>
                <Text style={legal.bulletPoint}>
                    • Fournir des informations exactes et à jour lors de l'inscription
                </Text>
                <Text style={legal.bulletPoint}>
                    • Ne pas utiliser l'application à des fins illégales ou non autorisées
                </Text>
                <Text style={legal.bulletPoint}>
                    • Ne pas publier de contenu offensant, diffamatoire ou inapproprié
                </Text>
                <Text style={legal.bulletPoint}>
                    • Respecter les droits de propriété intellectuelle de Stud'Table et des tiers
                </Text>

                <Text style={legal.sectionTitle}>5. Contenu utilisateur</Text>
                <Text style={legal.paragraph}>
                    En publiant du contenu sur Stud'Table (avis, photos, commentaires), vous accordez à Stud'Table une
                    licence
                    mondiale, non exclusive, libre de redevance pour utiliser, reproduire et afficher ce contenu dans le
                    cadre du
                    service.
                </Text>

                <Text style={legal.sectionTitle}>6. Restaurants partenaires</Text>
                <Text style={legal.paragraph}>
                    Stud'Table agit comme intermédiaire entre les étudiants et les restaurants. Nous ne sommes pas
                    responsables
                    de la qualité des services, de la nourriture ou des prix pratiqués par les restaurants. Les offres
                    et menus
                    affichés sont fournis par les établissements et peuvent être modifiés sans préavis.
                </Text>

                <Text style={legal.sectionTitle}>7. Limitation de responsabilité</Text>
                <Text style={legal.paragraph}>
                    Stud'Table est fourni "tel quel" sans garantie d'aucune sorte. Nous ne garantissons pas que le
                    service sera
                    ininterrompu, sécurisé ou exempt d'erreurs. En aucun cas, Stud'Table ne sera responsable de
                    dommages directs,
                    indirects, accessoires ou consécutifs résultant de votre utilisation du service.
                </Text>

                <Text style={legal.sectionTitle}>8. Modifications des conditions</Text>
                <Text style={legal.paragraph}>
                    Nous nous réservons le droit de modifier ces conditions à tout moment. Les modifications seront
                    effectives dès
                    leur publication dans l'application. Votre utilisation continue de Stud'Table après ces
                    modifications
                    constitue votre acceptation des nouvelles conditions.
                </Text>

                <Text style={legal.sectionTitle}>9. Résiliation</Text>
                <Text style={legal.paragraph}>
                    Nous pouvons suspendre ou résilier votre accès à Stud'Table à tout moment, sans préavis, en cas de
                    violation
                    de ces conditions ou pour toute autre raison jugée nécessaire.
                </Text>

                <Text style={legal.sectionTitle}>10. Contact</Text>
                <Text style={legal.paragraph}>
                    Pour toute question concernant ces conditions d'utilisation, veuillez nous contacter à :
                    StudTable@outlook.com
                </Text>

        </LegalScreen>
    )
}
