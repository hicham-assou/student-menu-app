# E-mails envoyés par Supabase Auth

## `reset-password.html` : mot de passe oublié

Parcours :

1. L'app appelle `resetPasswordForEmail` (`app/auth/forgot-password.tsx`).
2. Supabase envoie ce modèle, via le SMTP de Brevo.
3. Le bouton ouvre `docs/reset-password.html` (GitHub Pages), où l'on choisit le nouveau mot de passe.

### Réglages dans Supabase

- **Authentication > URL Configuration > Site URL** : l'adresse du dossier `docs/` en ligne, **sans `/` final**
  (`https://hicham-assou.github.io/student-menu-app`). Le modèle s'en sert pour le lien et le logo.
- **Authentication > Emails > Templates > Reset password** (onglet *Source*) : coller le contenu de `reset-password.html`.
  - Objet : `Choisis ton nouveau mot de passe Stud'Table`
- **Authentication > Emails > SMTP Settings** : identifiants SMTP de Brevo. La clé SMTP ne va **que** dans Supabase,
  jamais dans ce dépôt (il est public).
- **Authentication > Sign In / Providers > Email** : l'expiration (*Email OTP expiration*) est de 3600 s.
  Si elle change, corriger « 1 heure » dans le modèle, dans la page et dans l'app.

### À ne pas changer sans raison

- Le lien utilise `TokenHash`, pas `ConfirmationURL` : la page n'utilise le jeton qu'à la validation du formulaire.
  Avec `ConfirmationURL`, les messageries qui ouvrent les liens pour les analyser l'expireraient avant l'utilisateur.
- Pas de prénom dans l'e-mail : il est saisi librement à l'inscription, et l'inscription ne vérifie pas l'adresse.
  Quelqu'un pourrait donc faire envoyer le texte de son choix à une autre personne, depuis notre domaine.
- Pas de commentaire HTML contenant des balises `{{ }}` : Supabase les remplacerait par leur vraie valeur.
