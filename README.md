# Rocket League Hub (static)

Site statique (HTML/CSS/JS pur) inspiré d'une app e-sport, prêt à déposer sur GitHub Pages sans build.

## Déploiement (GitHub Pages → Branch)
1. Crée un dépôt public.
2. Uploade **tout** le contenu de ce dossier (index.html, style.css, app.js, /data, /assets).
3. Settings → Pages → **Source: Deploy from a branch** → **Branch: main** → **Folder: /** → Save.
4. Attends ~1 minute, puis clique sur **Visit site**.

## Personnalisation
- Nom/branding : `assets/img/rlh-badge.svg`
- Équipes/roster : `data/teams.json`
- Matchs : `data/matches.json` (status: "upcoming" | "past"; game: "RL")
- Carrousel, vidéos, shop : `data/promos.json`, `data/videos.json`, `data/shop.json`

> Remplace les images par tes propres visuels libres de droits. Ce projet est *inspiré* d'interfaces e-sport, sans reproduction de marques/logos tiers.
