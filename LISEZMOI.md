# CBJET-45 — émulateur MCC

Outil de révision personnel et non officiel, construit d'après le mémento stagiaire MAT-FC.

## Contenu du dossier
- `index.html` : la page de l'application
- `data.js`, `sim.js`, `ui.js`, `disp.js`, `crew.js`, `fms.js`, `skin.css` : simulateur, cockpit, leçons, jeux
- `fmc.js` : FMC façon Boeing 737 (CDU complet, base de navigation d'entraînement)
- `vd.js` : entraîneur « Vol développé » (PF / PM, l'ordinateur joue l'autre pilote)
- `aural.js` : alarmes sonores (d'après les sons du simulateur MAT-FC), GPWS, voix PF/PM
- `tko.js` : « S'entraîner au décollage » (rejeu + litanie)
- `net.js` : « Session à deux » (code à 6 caractères, connexion directe entre les deux ordinateurs)
- `sw.js`, `manifest.webmanifest`, `icon-*.png` : installation sur l'écran d'accueil et hors ligne
- `config.js`, `cloud.js`, `firestore.rules` : comptes Firebase, optionnels (laisser `config.js` tel quel si vous n'en voulez pas)
- `.nojekyll` : fichier vide utile à GitHub Pages, à garder

## Mise en ligne sur GitHub Pages (une seule fois)
1. Créez un compte sur github.com.
2. Cliquez sur **+** (en haut à droite), puis **New repository**. Donnez-lui un nom (par exemple `cbjet45`) et cliquez sur **Create repository**.
3. Sur la page du dépôt, cliquez sur **uploading an existing file**. Glissez **tout le contenu** de ce dossier (les fichiers, pas le dossier lui-même), puis cliquez sur **Commit changes**.
4. Allez dans **Settings**, puis **Pages**. Dans **Source**, choisissez **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis cliquez sur **Save**.
5. Après une ou deux minutes, l'adresse s'affiche : `https://VOTRE-NOM.github.io/cbjet45/`. C'est le lien à envoyer aux copains.

## Mettre à jour
Dans le dépôt, cliquez sur **Add file**, puis **Upload files**. Glissez les fichiers modifiés et cliquez sur **Commit changes**. Chacun reçoit la nouvelle version au chargement suivant de la page (rechargez deux fois si l'ancienne s'affiche encore).

## Attention : visibilité
Avec un compte gratuit, un site GitHub Pages est **public**, même si le dépôt est privé : toute personne qui a ou devine l'adresse peut l'ouvrir, et le site peut finir dans les moteurs de recherche. Le contenu reprend le mémento de l'école. Si vous voulez éviter tout souci, deux solutions :
- **Fichier seul** : envoyer `CBJET45 MCC.html` directement aux copains. Il fonctionne sans site, y compris pour la session à deux.
- **Site protégé** : héberger le dossier sur Cloudflare Pages (gratuit) et activer **Cloudflare Access** pour n'autoriser que vos adresses e-mail (un code est envoyé par mail à chaque connexion).

## Session à deux
- L'un clique sur **Session à deux**, puis **Créer une session**, et transmet le code.
- L'autre clique sur **Rejoindre** et saisit ce code.
- Chacun choisit PF ou PM. Les phases se lancent depuis **Vol développé**.
- Chaque binôme a son propre code : plusieurs sessions tournent en même temps sans interférer.
- Il faut Internet. La connexion est directe (WebRTC) ; un serveur public PeerJS sert seulement à mettre les deux ordinateurs en relation.
