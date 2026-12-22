# Hubert AI

Site de Hubert, l'assistant IA de LE HUB (HUB CORP).

- `index.html` : la landing page.
- `discuter.html` : la page de discussion.
- `lib/` : pdf.js 3.11.174 (licence Apache 2.0), qui affiche et lit les cours en PDF, et supabase-js 2.121.0 (licence MIT), qui gère la connexion.

## Le compte HUB CORP

On se connecte à Hubert avec le compte HUB CORP. C'est le même compte que sur LE HUB : les deux sites utilisent le même projet Supabase. Le réglage est en haut de `discuter.html`, dans `compte`.

À vérifier une fois, avant d'ouvrir la page au public :

- Cloudflare Turnstile : ajouter le nom de domaine du site à la liste des domaines autorisés.
- Supabase, Authentication > URL Configuration : ajouter l'adresse de `discuter.html` aux Redirect URLs, pour l'e-mail de confirmation.

## Brancher l'IA

L'IA répond en mode démo tant que `apiUrl` est vide, en haut de `discuter.html`. Le format attendu y est décrit. La page envoie le jeton du compte dans l'en-tête `Authorization`, et le serveur doit le vérifier avant de répondre.

Ne jamais mettre de clé secrète dans ce dépôt ni dans les pages : elles sont publiques. Seule la clé « publishable » de Supabase peut y être.
