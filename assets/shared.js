/**
 * PHATHANBO Knowledge Center - Shared Core Utilities
 * Centralized theme, dark mode persistence, and helpers
 */

// 1. Initialize Theme immediately to prevent flash
(function() {
    try {
        const savedTheme = localStorage.getItem('phathanbo_theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    } catch(e) {
        console.warn('Theme init error:', e);
    }
})();

// 2. Global Dark Mode Toggle with LocalStorage persistence
function toggleDarkMode() {
    const html = document.documentElement;
    const isDark = html.classList.toggle('dark');
    try {
        localStorage.setItem('phathanbo_theme', isDark ? 'dark' : 'light');
    } catch(e) {}
    updateThemeIcons(isDark);
}

function updateThemeIcons(isDark) {
    if (isDark === undefined) {
        isDark = document.documentElement.classList.contains('dark');
    }
    const sunIcons = document.querySelectorAll('#sunIcon, .sun-icon');
    const moonIcons = document.querySelectorAll('#moonIcon, .moon-icon');
    sunIcons.forEach(el => el.classList.toggle('hidden', !isDark));
    moonIcons.forEach(el => el.classList.toggle('hidden', isDark));
}

// 3. Global Mobile Menu Toggle
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (menu) {
        menu.classList.toggle('hidden');
    }
}

// 4. SHA-256 Hasher for client-side comparisons
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Update icons on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    updateThemeIcons();
});
