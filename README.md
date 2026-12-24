# Hubert AI

Site de Hubert, l'assistant IA de LE HUB (HUB CORP).

- `index.html` : la page de présentation.
- `discuter.html` : la plateforme (connexion, discussions, notebooks, créations, révisions).
- `hubert/` : ce qui fait marcher la plateforme.
  - `app.js` et `app.css` : l'interface.
  - `compte.css` : l'espace compte HUB CORP. Sa première partie est identique dans LE HUB : si tu la changes ici, change-la aussi là-bas.
  - `etude.js` : les outils qui marchent sans IA (recherche dans les cours, quiz, flashcards, fiches, cartes mentales).
  - `exemple.js` : le notebook d'exemple.
- `lib/` : pdf.js 3.11.174 (licence Apache 2.0), qui lit les cours en PDF, et supabase-js 2.121.0 (licence MIT), qui gère la connexion.

Après un changement dans `hubert/`, augmente le numéro `?v=` dans `discuter.html` pour que les navigateurs prennent la nouvelle version.

## Le compte HUB CORP

On se connecte à Hubert avec le compte HUB CORP. C'est le même compte que sur LE HUB : les deux sites utilisent le même projet Supabase. Le réglage est en haut de `discuter.html`, dans `compte`.

Le nom et la photo sont ceux du profil LE HUB (table `profiles`, photos dans `profile-photos`). Les changer dans Hubert les change aussi dans LE HUB.

À vérifier une fois, avant d'ouvrir la page au public :

- Cloudflare Turnstile : ajouter le nom de domaine du site à la liste des domaines autorisés.
- Supabase, Authentication > URL Configuration : ajouter l'adresse de `discuter.html` aux Redirect URLs, pour l'e-mail de confirmation.

## Où sont les données de l'élève

Discussions, cours et créations sont gardés dans le navigateur (IndexedDB, base `hubert`), séparés par compte. Ils ne suivent pas l'élève sur un autre appareil. Sans IA, aucun cours n'est envoyé.

## Brancher l'IA

Tant que `apiUrl` est vide, en haut de `discuter.html`, Hubert marche sans IA. Une fois `apiUrl` rempli, la page envoie en POST :

```
{ mode: "discussion", "quiz", "flashcards", "fiche" ou "carte",
  messages: [{ role: "user" ou "assistant", content: "..." }],
  extraits: [{ n: 1, source: "Mon cours.pdf", page: 2, texte: "..." }],
  options: { style: "normal", "simple", "etapes" ou "guide",
             niveau: "college", "lycee" ou "sup",
             nombre: 10, genre: "mixte", "qcm", "vf" ou "trous", sujet: "..." } }
```

Le serveur répond selon le mode :

```
discussion : { reponse: "Du texte en Markdown, qui cite un extrait avec [1]." }
quiz       : { questions: [{ q: "...", choix: ["...", "..."], bon: 0, pourquoi: "..." }] }
flashcards : { cartes: [{ q: "...", r: "..." }] }
fiche      : { texte: "## Titre\n- point" }
carte      : { titre: "...", branches: [{ titre: "...", points: ["..."] }] }
```

`messages` est vide quand la création est lancée hors d'une discussion. La page envoie le jeton du compte dans l'en-tête `Authorization`. Le serveur doit le vérifier avant de répondre, et renvoyer 401 s'il n'est pas valable.

Ne jamais mettre de clé secrète dans ce dépôt ni dans les pages : elles sont publiques. Seule la clé « publishable » de Supabase peut y être.
