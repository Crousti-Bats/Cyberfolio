# 🛡️ Cyberfolio - Axel Girard

Bienvenue sur le dépôt de mon portfolio professionnel. Ce projet présente mes compétences techniques et mes travaux réalisés au cours de ma formation à Guardia Cybersecurity School.

## 🚀 À propos du projet

Ce portfolio a été conçu pour être à la fois léger, sécurisé et facilement hébergeable. Initialement développé avec un backend PHP et une base de données MySQL, il a été migré vers une architecture 100 % statique pour permettre un déploiement sur GitHub Pages.

## 🛠️ Stack Technique

- **Frontend** : HTML5, CSS3 (design responsive, aucune dépendance externe)
- **Dynamisme** : JavaScript (ES2020+), limité à l'apparition des cartes au défilement et au vérificateur de mot de passe
- **Hébergement** : GitHub Pages

## 🎨 Direction artistique

Interface sombre inspirée de *Detroit: Become Human* (lignes fines, coins en équerre, majuscules espacées), avec trois clins d'œil discrets : LED qui pulse, photo « scannée » au chargement (CSS pur) et cartes qui se reconstruisent au défilement. Tout le contenu reste visible sans JavaScript, et le réglage « réduire les animations » est respecté.

```
index.html                  Page d'accueil
assets/js/reveal.js         Apparition des cartes au défilement
pages/projet-cyberfolio.html
pages/projet-isr.html
pages/projet-devsecops.html
pages/projet-osint.html
pages/projet-retro-conception.html
pages/projet-chat-chiffre.html
pages/projet-centreon.html
pages/projet-cyberindus.html
assets/css/style.css        Feuille de style unique
assets/js/hibp.js           Vérificateur Pwned Passwords
assets/img/  assets/cv/
.well-known/security.txt    Contact sécurité (RFC 9116)
.nojekyll                   Publie .well-known/ sur GitHub Pages
```

## 🔒 Focus Cybersécurité

Dans une démarche de "Security by Design", ce portfolio évite les vulnérabilités liées aux bases de données dynamiques (comme les injections SQL) en utilisant une structure de fichiers statiques, réduisant ainsi la surface d'attaque.

- **Content Security Policy stricte** sur chaque page (`default-src 'none'`) : aucun script ni style inline, aucune ressource tierce. Seuls les scripts du site sont autorisés, et l'accueil n'a le droit à aucune connexion réseau.
- **Zéro tiers** : pas de Google Fonts, de CDN ni de traceur. La seule origine externe autorisée est l'API Pwned Passwords, et uniquement sur la page qui l'utilise.
- **Aucun `innerHTML`** : le contenu dynamique est inséré via `textContent`.
- **`rel="noopener noreferrer"`** sur les liens externes, et `Referrer-Policy: no-referrer`.

### Vérificateur Pwned Passwords

- Le mot de passe **ne quitte jamais le navigateur** : il est haché en SHA-1 localement (`crypto.subtle`), et seuls les 5 premiers caractères du hachage sont envoyés à l'API (*k-anonymity*).
- **Padding** (`Add-Padding: true`) : toutes les réponses ont la même taille, donc observer le trafic ne révèle rien sur le préfixe.
- **Pourquoi SHA-1 ?** C'est le format imposé par l'API. Les collisions SHA-1 n'ont pas d'impact ici : le hash sert d'index de recherche, pas de stockage ni de signature.
- **Fail-closed** : si l'API est injoignable, le site n'affirme jamais que le mot de passe est sûr.
- Le champ est vidé après chaque vérification. Sans JavaScript, le formulaire reste désactivé (et `form-action 'none'` bloque tout envoi).

## ▶️ Lancer en local

`crypto.subtle` demande un contexte sécurisé, donc il faut passer par un serveur local plutôt que d'ouvrir le fichier directement :

```
python -m http.server 8000
```

Puis ouvrir http://localhost:8000.
