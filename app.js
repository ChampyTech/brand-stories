const grid = document.querySelector('#brandGrid');
const searchInput = document.querySelector('#searchInput');
const clearSearch = document.querySelector('#clearSearch');
const brandCount = document.querySelector('#brandCount');
const emptyState = document.querySelector('#emptyState');
const errorState = document.querySelector('#errorState');
const overlay = document.querySelector('#storyOverlay');
const panel = document.querySelector('#storyPanel');
const languageButtons = [...document.querySelectorAll('[data-language]')];

let brands = [];
let translations = {};
let language = 'it';
let lastFocusedElement = null;

const palettes = [
  ['rgba(194,240,106,.12)', '#d9efb2'],
  ['rgba(117,169,235,.14)', '#c7dcff'],
  ['rgba(235,163,117,.13)', '#ffd7bd'],
  ['rgba(191,147,235,.14)', '#e3ceff'],
  ['rgba(118,208,183,.13)', '#c2f2e3'],
  ['rgba(232,133,162,.13)', '#ffd0de'],
  ['rgba(226,203,119,.13)', '#f4e8b3']
];

function t(key) {
  return translations[language]?.[key] ?? translations.it?.[key] ?? key;
}

function field(brand, key) {
  return language === 'en' ? (brand.en?.[key] ?? brand[key] ?? '') : (brand[key] ?? '');
}

function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getMonogram(name) {
  const cleaned = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length > 1) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return (words[0] || name).slice(0, 2).toUpperCase();
}

function getPalette(index) {
  return palettes[index % palettes.length];
}

function updateCount(shown, total = brands.length) {
  const countWord = total === 1 ? t('brand') : t('brands');
  if (shown === total) {
    brandCount.textContent = `${total} ${countWord}`;
  } else {
    brandCount.textContent = `${shown} / ${total} ${t('brands')}`;
  }
}

function createCard(brand, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'brand-card';
  button.setAttribute('aria-label', `${t('openStory')} ${brand.name}`);
  button.dataset.name = brand.name;
  const [background, ink] = getPalette(index);
  button.style.setProperty('--brand-bg', background);
  button.style.setProperty('--brand-ink', ink);
  button.style.setProperty('--card-glow', background);

  const top = document.createElement('span');
  top.className = 'card-top';
  const monogram = document.createElement('span');
  monogram.className = 'brand-monogram';
  monogram.textContent = getMonogram(brand.name);
  const arrow = document.createElement('span');
  arrow.className = 'card-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  top.append(monogram, arrow);

  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = brand.name;
  const origin = document.createElement('span');
  origin.className = 'card-origin';
  origin.textContent = field(brand, 'origin');
  const category = document.createElement('span');
  category.className = 'card-category';
  category.textContent = field(brand, 'category');

  button.append(top, name, origin, category);
  button.addEventListener('click', () => openStory(brand, index, button));
  button.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    button.style.setProperty('--mx', `${x * 100}%`);
    button.style.setProperty('--my', `${y * 100}%`);
    const tiltX = (0.5 - y) * 5.2;
    const tiltY = (x - 0.5) * 5.2;
    button.style.transform = `perspective(1000px) translateY(-9px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.025)`;
  });
  button.addEventListener('pointerleave', () => {
    button.style.transform = '';
  });
  return button;
}

function render(list) {
  grid.replaceChildren();
  const fragment = document.createDocumentFragment();
  list.forEach((brand) => {
    const originalIndex = brands.indexOf(brand);
    fragment.append(createCard(brand, originalIndex));
  });
  grid.append(fragment);
  emptyState.hidden = list.length !== 0;
  grid.hidden = list.length === 0;
  updateCount(list.length);
}

function filterBrands() {
  const query = normalize(searchInput.value);
  clearSearch.hidden = query.length === 0;
  if (!query) {
    render(brands);
    return;
  }
  const results = brands.filter((brand) => {
    const english = brand.en || {};
    const haystack = normalize([
      brand.name,
      brand.category, brand.origin, brand.story, brand.fact, brand.tag,
      english.category, english.origin, english.story, english.fact, english.tag
    ].join(' '));
    return haystack.includes(query);
  });
  render(results);
}

function openStory(brand, index, trigger) {
  lastFocusedElement = trigger || document.activeElement;
  const [background, ink] = getPalette(index);
  panel.style.setProperty('--brand-bg', background);
  panel.style.setProperty('--brand-ink', ink);
  document.querySelector('#modalCategory').textContent = field(brand, 'category');
  document.querySelector('#modalMonogram').textContent = getMonogram(brand.name);
  document.querySelector('#modalBrandName').textContent = brand.name;
  document.querySelector('#modalOrigin').textContent = field(brand, 'origin');
  document.querySelector('#modalStory').textContent = field(brand, 'story');

  const factSection = document.querySelector('#modalFactSection');
  const fact = field(brand, 'fact');
  factSection.hidden = !fact;
  document.querySelector('#modalFact').textContent = fact;

  const source = document.querySelector('#modalSource');
  source.href = brand.url;
  document.querySelector('#modalSourceLabel').textContent = t('source');

  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  window.setTimeout(() => panel.focus({ preventScroll: true }), 40);
}

function closeStory() {
  if (!overlay.classList.contains('is-open')) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus({ preventScroll: true });
  }
}

function applyLanguage(nextLanguage) {
  if (!['it', 'en'].includes(nextLanguage)) return;
  language = nextLanguage;
  document.documentElement.lang = language;
  document.title = t('title');
  document.querySelector('meta[name="description"]').content = t('description');
  document.querySelector('#eyebrowText').textContent = t('eyebrow');
  document.querySelector('#headingLine1').textContent = t('headingLine1');
  document.querySelector('#headingLine2').textContent = t('headingLine2');
  document.querySelector('#introCopy').textContent = t('intro');
  searchInput.placeholder = t('searchPlaceholder');
  searchInput.setAttribute('aria-label', t('searchLabel'));
  clearSearch.setAttribute('aria-label', t('clearSearch'));
  document.querySelector('#emptyTitle').textContent = t('emptyTitle');
  document.querySelector('#emptyText').textContent = t('emptyText');
  document.querySelector('#errorTitle').textContent = t('errorTitle');
  document.querySelector('#errorText').textContent = t('errorText');
  document.querySelector('#footerText').textContent = t('footer');
  document.querySelector('#storyLabel').textContent = t('originLabel');
  document.querySelector('#storySectionTitle').textContent = t('storySectionTitle');
  document.querySelector('#factSectionTitle').textContent = t('factSectionTitle');
  document.querySelector('#modalIndex').textContent = t('storyIndex');
  languageButtons.forEach((button) => {
    const active = button.dataset.language === language;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  try { localStorage.setItem('brandStoriesLanguage', language); } catch { /* Storage may be disabled. */ }
  filterBrands();
  // Refresh an already-open story in the newly selected language.
  const openName = document.querySelector('#modalBrandName').textContent;
  if (overlay.classList.contains('is-open') && openName) {
    const activeBrand = brands.find((brand) => brand.name === openName);
    if (activeBrand) openStory(activeBrand, brands.indexOf(activeBrand), lastFocusedElement);
  }
}

async function init() {
  try {
    const [brandsResponse, translationsResponse] = await Promise.all([
      fetch('./brands.json', { cache: 'no-cache' }),
      fetch('./translations.json', { cache: 'no-cache' })
    ]);
    if (!brandsResponse.ok) throw new Error(`brands.json: HTTP ${brandsResponse.status}`);
    if (!translationsResponse.ok) throw new Error(`translations.json: HTTP ${translationsResponse.status}`);
    const [data, languageData] = await Promise.all([brandsResponse.json(), translationsResponse.json()]);
    if (!Array.isArray(data)) throw new Error('brands.json must contain an array.');
    translations = languageData;
    brands = data.slice().sort((a, b) => a.name.localeCompare(b.name, language === 'it' ? 'it' : 'en', { sensitivity: 'base' }));
    render(brands);
    applyLanguage(language);
  } catch (error) {
    console.error('Error while loading the brand stories:', error);
    brandCount.textContent = '0';
    errorState.hidden = false;
    grid.hidden = true;
  }
}

searchInput.addEventListener('input', filterBrands);
clearSearch.addEventListener('click', () => {
  searchInput.value = '';
  filterBrands();
  searchInput.focus();
});
languageButtons.forEach((button) => button.addEventListener('click', () => applyLanguage(button.dataset.language)));

overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeStory();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeStory();
});

// Ambient glow follows the pointer; it stays inactive on touch devices.
const cursorGlow = document.querySelector('.cursor-glow');
let pointerFrame = 0;
let pointerX = 0;
let pointerY = 0;
window.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  document.body.classList.add('pointer-active');
  if (pointerFrame) return;
  pointerFrame = window.requestAnimationFrame(() => {
    cursorGlow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
    pointerFrame = 0;
  });
}, { passive: true });
window.addEventListener('pointerleave', () => document.body.classList.remove('pointer-active'));

try {
  const savedLanguage = localStorage.getItem('brandStoriesLanguage');
  if (savedLanguage === 'it' || savedLanguage === 'en') language = savedLanguage;
} catch { /* Use Italian when storage is unavailable. */ }
init();
