// Vérificateur Pwned Passwords — tout se passe dans le navigateur.
// Seuls les 5 premiers caractères du SHA-1 sont envoyés à l'API (k-anonymity).
// Aucun innerHTML : tout le texte est inséré via textContent.
'use strict';

(() => {
    const API_URL = 'https://api.pwnedpasswords.com/range/';
    const TIMEOUT_MS = 8000;
    const MAX_LENGTH = 256;

    const form = document.getElementById('hibp-form');
    const fieldset = document.getElementById('hibp-fieldset');
    const input = document.getElementById('password_checker');
    const toggle = document.getElementById('hibp-toggle');
    const submit = document.getElementById('hibp-submit');
    const result = document.getElementById('hibp-result');

    if (!form || !fieldset || !input || !toggle || !submit || !result) return;

    // --- Affichage du résultat ---
    function showResult(kind, title, lines) {
        const box = document.createElement('div');
        box.className = `alert alert--${kind}`;

        const strong = document.createElement('strong');
        strong.className = 'alert-title';
        strong.textContent = title;
        box.appendChild(strong);

        for (const line of lines) {
            const p = document.createElement('p');
            p.textContent = line;
            box.appendChild(p);
        }
        result.replaceChildren(box);
    }

    // --- SHA-1 en hexadécimal majuscule (format attendu par l'API) ---
    async function sha1Hex(text) {
        const buffer = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase();
    }

    // --- Appel à l'API RANGE : renvoie le nombre d'apparitions (0 si absent) ---
    async function countPwned(password) {
        const hash = await sha1Hex(password);
        const prefix = hash.slice(0, 5);
        const suffix = hash.slice(5);

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
            const response = await fetch(API_URL + prefix, {
                method: 'GET',
                headers: { 'Add-Padding': 'true' },
                mode: 'cors',
                credentials: 'omit',
                cache: 'no-store',
                referrerPolicy: 'no-referrer',
                signal: controller.signal
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const body = await response.text();
            for (const line of body.split(/\r?\n/)) {
                const [lineSuffix, count] = line.split(':');
                if (lineSuffix === suffix) return Number.parseInt(count, 10) || 0;
            }
            return 0;
        } finally {
            clearTimeout(timer);
        }
    }

    // --- Afficher / masquer le mot de passe ---
    toggle.addEventListener('click', () => {
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        toggle.textContent = visible ? 'Masquer' : 'Afficher';
        toggle.setAttribute('aria-pressed', String(visible));
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const password = input.value;
        if (password.length === 0 || password.length > MAX_LENGTH) {
            showResult('warn', 'Erreur de saisie', ['Veuillez entrer un mot de passe.']);
            input.focus();
            return;
        }

        submit.disabled = true;
        submit.textContent = 'Vérification…';
        result.replaceChildren();

        try {
            const count = await countPwned(password);
            if (count > 0) {
                showResult('danger', 'DANGER !', [
                    `Ce mot de passe a été trouvé ${count.toLocaleString('fr-FR')} fois dans des fuites de données.`,
                    'Changez-le immédiatement !'
                ]);
            } else {
                showResult('ok', 'SÉCURISÉ !', [
                    "Ce mot de passe n'a pas été trouvé dans les fuites.",
                    "Cela ne garantit pas qu'il soit robuste : privilégiez une phrase de passe longue et unique."
                ]);
            }
        } catch {
            showResult('warn', 'Vérification impossible', [
                "Le service Pwned Passwords n'a pas pu être contacté. Réessayez plus tard."
            ]);
        } finally {
            input.value = '';
            input.type = 'password';
            toggle.textContent = 'Afficher';
            toggle.setAttribute('aria-pressed', 'false');
            submit.disabled = false;
            submit.textContent = 'Vérifier le mot de passe';
        }
    });

    if (!window.isSecureContext || !window.crypto || !crypto.subtle) {
        showResult('warn', 'Vérification impossible', [
            'Cette page doit être servie en HTTPS pour utiliser le vérificateur.'
        ]);
        return;
    }

    fieldset.disabled = false;
})();
