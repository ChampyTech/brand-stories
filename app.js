const grid = document.querySelector('#brandGrid');
const searchInput = document.querySelector('#searchInput');
const clearSearch = document.querySelector('#clearSearch');
const brandCount = document.querySelector('#brandCount');
const emptyState = document.querySelector('#emptyState');
const errorState = document.querySelector('#errorState');
const overlay = document.querySelector('#storyOverlay');
const panel = document.querySelector('#storyPanel');
const closeStoryButton = document.querySelector('#closeStory');
const languageButtons = [...document.querySelectorAll('[data-language]')];

let brands = [];
let translations = {};
let language = 'en';
const LANGUAGE_STORAGE_KEY = 'brandStoriesLanguageV2';
let lastFocusedElement = null;

const palettes = [
    ['linear-gradient(135deg, #ffb52e 0%, #ed4e3d 100%)', '#fff'],
    ['linear-gradient(135deg, #e9447c 0%, #405ce8 100%)', '#fff'],
    ['linear-gradient(135deg, #5f9cf3 0%, #e7c84e 100%)', '#fff'],
    ['linear-gradient(135deg, #16b9a2 0%, #087d70 100%)', '#fff'],
    ['linear-gradient(135deg, #8265ef 0%, #d64d94 100%)', '#fff'],
    ['linear-gradient(135deg, #e74b58 0%, #a9193d 100%)', '#fff'],
    ['linear-gradient(135deg, #28b4d7 0%, #2460b9 100%)', '#fff']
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
    const key = normalize(name);
    const signatureMarks = {
        'aldi': 'AI', 'ikea': 'IK', '3m': '3M', 'at&t': 'AT', 'h&m': 'H&M',
        'bmw': 'BMW', 'dhl': 'DHL', 'ups': 'UPS', 'bbc': 'BBC', 'ibm': 'IBM', 'lg': 'LG'
    };
    if (signatureMarks[key]) return signatureMarks[key];
    const cleaned = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
    const firstWord = cleaned.split(/\s+/).filter(Boolean)[0];
    return (firstWord || name).slice(0, 1).toUpperCase();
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
    button.className = 'brand-card liquid-glass-card';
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
    const year = document.createElement('span');
    year.className = 'brand-year';
    year.textContent = brand.year ? String(brand.year) : '';
    if (!brand.year) year.hidden = true;
    top.append(monogram, year);

    const name = document.createElement('span');
    name.className = 'card-name';
    name.textContent = brand.name;
    const origin = document.createElement('span');
    origin.className = 'card-origin';
    origin.textContent = field(brand, 'origin');

    const footer = document.createElement('span');
    footer.className = 'card-footer';
    const category = document.createElement('span');
    category.className = 'card-category';
    category.textContent = field(brand, 'category');
    const discover = document.createElement('span');
    discover.className = 'card-discover';
    discover.append(document.createTextNode(t('discover')));
    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('viewBox', '0 0 24 24');
    chevron.setAttribute('fill', 'none');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.innerHTML = '<path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />';
    discover.append(chevron);
    footer.append(category, discover);

    button.append(top, name, origin, footer);
    button.addEventListener('click', () => openStory(brand, index, button));
    button.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        button.style.setProperty('--mx', `${x * 100}%`);
        button.style.setProperty('--my', `${y * 100}%`);
        const tiltX = (0.5 - y) * 4.2;
        const tiltY = (x - 0.5) * 4.2;
        button.style.transform = `perspective(1100px) translateY(-8px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.018)`;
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

let closeTimer = 0;

function animateModalFromCard(sourceEl, reverse = false) {
    const panelRect = panel.getBoundingClientRect();
    const cardRect = sourceEl ? sourceEl.getBoundingClientRect() : null;

    if (!cardRect || !panelRect.width || !panelRect.height) {
        panel.style.transform = reverse ? 'translateY(14px) scale(.96)' : '';
        panel.style.opacity = reverse ? '0' : '1';
        panel.classList.add('is-settled');
        return;
    }

    const cardCenterX = cardRect.left + cardRect.width / 2;
    const cardCenterY = cardRect.top + cardRect.height / 2;
    const panelCenterX = panelRect.left + panelRect.width / 2;
    const panelCenterY = panelRect.top + panelRect.height / 2;

    const dx = cardCenterX - panelCenterX;
    const dy = cardCenterY - panelCenterY;
    const scaleX = Math.max(0.22, cardRect.width / panelRect.width);
    const scaleY = Math.max(0.22, cardRect.height / panelRect.height);

    panel.classList.remove('is-settled');
    panel.classList.add('is-animating');
    panel.style.transformOrigin = 'center center';

    if (!reverse) {
        panel.style.opacity = '0.35';
        panel.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scaleX}, ${scaleY})`;

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                panel.classList.remove('is-animating');
                panel.style.transition = 'transform .46s cubic-bezier(.16,1,.3,1), opacity .28s ease';
                panel.style.opacity = '1';
                panel.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
                panel.classList.add('is-settled');
            });
        });
    } else {
        panel.classList.remove('is-settled');
        panel.classList.remove('is-animating');
        panel.style.transition = 'transform .32s cubic-bezier(.32,.72,0,1), opacity .22s ease';
        panel.style.opacity = '0';
        panel.style.transform = `translate3d(${dx * 0.85}px, ${dy * 0.85}px, 0) scale(${scaleX * 0.92}, ${scaleY * 0.92})`;
    }
}

function openStory(brand, index, trigger) {
    window.clearTimeout(closeTimer);
    overlay.classList.remove('is-closing');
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
    const sourceUrl = typeof brand.url === 'string' ? brand.url.trim() : '';
    if (/^https?:\/\//i.test(sourceUrl)) {
        source.href = sourceUrl;
        source.hidden = false;
    } else {
        source.hidden = true;
        source.removeAttribute('href');
    }
    document.querySelector('#modalSourceLabel').textContent = t('source');
    closeStoryButton.setAttribute('aria-label', t('closeStory'));
    closeStoryButton.title = t('closeStory');

    panel.scrollTop = 0;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    animateModalFromCard(trigger, false);
    window.setTimeout(() => panel.focus({ preventScroll: true }), 60);
}

function closeStory() {
    if (!overlay.classList.contains('is-open') || overlay.classList.contains('is-closing')) return;
    overlay.classList.add('is-closing');
    animateModalFromCard(lastFocusedElement, true);

    closeTimer = window.setTimeout(() => {
        overlay.classList.remove('is-open', 'is-closing');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        panel.style.transform = '';
        panel.style.opacity = '';
        panel.style.transition = '';
        panel.classList.remove('is-settled', 'is-animating');
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus({ preventScroll: true });
        }
    }, 260);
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
    languageButtons.forEach((button) => {
        const active = button.dataset.language === language;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* Storage may be disabled. */ }
    filterBrands();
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
closeStoryButton.addEventListener('click', closeStory);

overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeStory();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeStory();
});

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
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage === 'it' || savedLanguage === 'en') language = savedLanguage;
} catch { /* Use English when storage is unavailable. */ }
init();
