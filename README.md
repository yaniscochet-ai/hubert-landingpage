# Hubert AI

Site de Hubert, l'assistant IA de LE HUB (HUB CORP).

- `index.html` : la landing page.
- `discuter.html` : la page de discussion.
- `lib/` : pdf.js 3.11.174 (licence Apache 2.0), qui affiche et lit les cours en PDF.

## Brancher l'IA et la connexion

La page de discussion est en mode démo tant que `apiUrl` et `loginUrl` sont vides, en haut de `discuter.html`. Le format attendu y est décrit.

Ne jamais mettre de clé API dans ce dépôt ni dans les pages : elles sont publiques. La clé doit rester sur un serveur, qui vérifie aussi que la personne est connectée.
