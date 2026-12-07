/**
 * Lightweight bilingual support (English default + Spanish toggle).
 * Persists preference in localStorage so it carries across index.html and room.html.
 */
const LANG_KEY = 'aframe-museum-lang';
const SUPPORTED = ['en', 'es'];

let currentLang = loadLang();

function loadLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch { /* private mode */ }
  return 'en';
}

export function getLang() {
  return currentLang;
}

/** Resolves a `{ en, es }` map (or returns a plain string as-is) */
export function pick(value, lang = currentLang) {
  if (value && typeof value === 'object' && ('en' in value || 'es' in value)) {
    return value[lang] ?? value.en ?? value.es;
  }
  return value;
}

export function syncLangUi(lang = currentLang) {
  document.documentElement.lang = lang;
  const btn = document.getElementById('langBtn');
  if (btn) {
    btn.textContent = lang === 'en' ? '🌐 EN' : '🌐 ES';
    btn.title = lang === 'en' ? 'Switch language to Español (L)' : 'Cambiar idioma a English (L)';
  }
  const st8 = document.querySelector('#hud [data-station="7"]');
  if (st8) {
    st8.innerHTML = lang === 'en' ? '<b>8</b>Realistic Museum' : '<b>8</b>Museo Real';
  }
  syncHudToggleLabel(lang);
}

export function syncHudToggleLabel(lang = currentLang) {
  const tog = document.getElementById('hudToggle');
  if (!tog) return;
  const hidden = document.body.classList.contains('hud-hidden');
  if (lang === 'es') {
    tog.textContent = hidden ? '👁 Mostrar HUD' : '✕ Ocultar HUD';
    tog.title = hidden ? 'Mostrar HUD (H)' : 'Ocultar HUD (H)';
  } else {
    tog.textContent = hidden ? '👁 Show HUD' : '✕ Hide HUD';
    tog.title = hidden ? 'Show HUD (H)' : 'Hide HUD (H)';
  }
}

export function setLang(lang) {
  if (!SUPPORTED.includes(lang)) return currentLang;
  currentLang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* private mode */ }
  syncLangUi(lang);
  window.dispatchEvent(new CustomEvent('museum-lang-changed', { detail: { lang } }));
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'en' ? 'es' : 'en');
}
