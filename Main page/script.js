// Tabs
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

function showTab(name) {
  const panel = document.getElementById(name);
  if (!panel) return;
  tabButtons.forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  tabPanels.forEach(p => p.classList.toggle('active', p === panel));
}

// Only buttons switch tabs; links (Features, About) navigate normally
document.querySelectorAll('button.tab-btn[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => showTab(btn.dataset.tab));
});

// Open the Contact tab when arriving via index.html#contact
if (location.hash === '#contact') showTab('contact');

// Cards, load more, and search
const allCards = document.querySelectorAll('#news-section .card');
const loadMoreBtn = document.getElementById('load-more');
const searchBar = document.getElementById('search-bar');
const perPage = 3;
let visibleCount = perPage;

function updateCards() {
  allCards.forEach((card, i) => {
    card.style.display = '';
    card.classList.toggle('hidden', i >= visibleCount);
  });
  loadMoreBtn.style.display = visibleCount >= allCards.length ? 'none' : 'block';
}

loadMoreBtn.addEventListener('click', () => {
  visibleCount += perPage;
  updateCards();
});

searchBar.addEventListener('input', () => {
  const term = searchBar.value.toLowerCase().trim();

  if (term === '') {
    updateCards();
    return;
  }

  allCards.forEach(card => {
    const matches = card.textContent.toLowerCase().includes(term);
    card.classList.remove('hidden');
    card.style.display = matches ? '' : 'none';
  });
  loadMoreBtn.style.display = 'none';
});

updateCards();

// Random loading animations, played when "Read more" is clicked (5 seconds)
const overlay = document.getElementById('redirect-overlay');
const stage = document.getElementById('loader-stage');
const loaderText = document.getElementById('loader-text');

const helixDots = Array.from({ length: 12 }, (_, n) => `<i style="--i:${n}"></i>`).join('');

const loaders = [
  // 1. Original conveyor
  `<span class="conveyor" role="status"><span class="track" aria-hidden="true">░░░░░░░░░░</span><span class="block b1" aria-hidden="true">█</span><span class="block b2" aria-hidden="true">▓</span><span class="block b3" aria-hidden="true">▒</span></span>`,

  // 2. Search: magnifier sweeping over documents
  `<div class="ld ld-search"><svg viewBox="0 0 120 100">
    <rect x="14" y="14" width="40" height="30" rx="4" fill="#3a86ff"/><rect x="62" y="10" width="44" height="26" rx="4" fill="#1e5bff"/>
    <rect x="20" y="56" width="36" height="30" rx="4" fill="#00e5ff"/><rect x="66" y="52" width="40" height="36" rx="4" fill="#00ffc8"/>
    <g class="mag"><circle cx="0" cy="0" r="16" fill="rgba(255,190,11,.25)" stroke="#ffbe0b" stroke-width="5"/>
    <line x1="12" y1="12" x2="28" y2="28" stroke="#ffbe0b" stroke-width="7" stroke-linecap="round"/></g></svg></div>`,

  // 3. Around the world: spinning globe with orbiting satellite
  `<div class="ld ld-globe"><svg viewBox="0 0 100 100"><defs><clipPath id="gc"><circle cx="50" cy="50" r="34"/></clipPath></defs>
    <circle cx="50" cy="50" r="34" fill="#0b3d6b"/>
    <g clip-path="url(#gc)" fill="none" stroke="#00ffc8" stroke-width="1.6">
      <ellipse class="mer m1" cx="50" cy="50" rx="34" ry="34"/><ellipse class="mer m2" cx="50" cy="50" rx="34" ry="34"/><ellipse class="mer m3" cx="50" cy="50" rx="34" ry="34"/>
      <line x1="10" y1="34" x2="90" y2="34"/><line x1="10" y1="50" x2="90" y2="50"/><line x1="10" y1="66" x2="90" y2="66"/></g>
    <circle cx="50" cy="50" r="34" fill="none" stroke="#3a86ff" stroke-width="3"/>
    <g class="orbit"><circle cx="50" cy="6" r="4.5" fill="#ffbe0b"/></g></svg></div>`,

  // 4. Social media: bouncing reaction bubbles
  `<div class="ld ld-social"><span style="--c:#00e5ff">🔥</span><span style="--c:#3a86ff">👍</span><span style="--c:#00ffc8">💬</span><span style="--c:#ffbe0b">⭐</span></div>`,

  // 5. Right arrows chasing each other
  `<div class="ld ld-arrows"><i></i><i></i><i></i><i></i><i></i></div>`,

  // 6. Triple counter-rotating rings
  `<div class="ld ld-rings"><b></b><b></b><b></b><u></u></div>`,

  // 7. Crane lifting a block
  `<div class="ld ld-crane"><svg viewBox="0 0 160 120"><defs><clipPath id="cc"><rect x="0" y="22" width="160" height="100"/></clipPath></defs>
    <rect x="0" y="108" width="160" height="12" fill="#3a86ff"/>
    <rect x="74" y="22" width="8" height="86" fill="#ffbe0b"/><rect x="62" y="12" width="50" height="10" fill="#ffbe0b"/>
    <rect x="14" y="20" width="100" height="4" fill="#7dffb3"/><rect x="108" y="16" width="14" height="14" fill="#00e5ff"/>
    <g class="trolley"><rect x="-5" y="24" width="10" height="5" fill="#00ffc8"/></g>
    <g clip-path="url(#cc)"><g class="load"><line x1="0" y1="-80" x2="0" y2="0" stroke="#e6f1ff" stroke-width="1.5"/>
    <rect x="-11" y="0" width="22" height="14" fill="#1e5bff" stroke="#fff" stroke-width="1.5"/></g></g></svg></div>`,

  // 8. Rainbow bouncing dots
  `<div class="ld ld-dots"><i></i><i></i><i></i><i></i><i></i></div>`,

  // 9. Solar system orbit
  `<div class="ld ld-orbit"><s></s><b style="--r:30px;--t:1.2s;--c:#00ffc8"></b><b style="--r:50px;--t:2s;--c:#00e5ff"></b><b style="--r:68px;--t:3s;--c:#3a86ff"></b></div>`,

  // 10. Equalizer
  `<div class="ld ld-eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,

  // 11. Radar ripples
  `<div class="ld ld-ripple"><i></i><i></i><i></i><b></b></div>`,

  // 12. Wave grid
  `<div class="ld ld-grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,

  // 13. DNA helix
  `<div class="ld ld-helix">${helixDots}</div>`,

  // 14. Terminal typing
  `<div class="ld ld-term"><div><span>&gt; decrypting feed_</span></div></div>`,

  // 15. Shimmering progress bar
  `<div class="ld ld-bar"><i></i></div>`,

  // 16. Pac-man chomping
  `<div class="ld ld-pac"><div class="pac"></div><div class="pdots"></div></div>`
];

const messages = [
  'Opening video...', 'Decrypting the feed...', 'Tuning into the signal...',
  'Warming up the lab...', 'Fetching the story...', 'Almost there...', 'Loading the good stuff...'
];

let lastLoader = -1;
let redirecting = false;

function pickRandom(list, avoid) {
  let n;
  do { n = Math.floor(Math.random() * list.length); } while (list.length > 1 && n === avoid);
  return n;
}

// Only the "Read more" buttons start the loading animation and redirect
document.querySelectorAll('#news-section .card button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (redirecting) return;
    redirecting = true;

    const card = btn.closest('.card');
    lastLoader = pickRandom(loaders, lastLoader);
    stage.innerHTML = loaders[lastLoader];
    loaderText.textContent = messages[Math.floor(Math.random() * messages.length)];
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      window.location.href =
        '../animation/watch.html?id=' + card.dataset.id +
        '&title=' + encodeURIComponent(card.dataset.title);
    }, 5000);
  });
});

// Reset the overlay if the user returns with the browser back button
window.addEventListener('pageshow', () => {
  redirecting = false;
  overlay.classList.remove('show');
  stage.innerHTML = '';
  document.body.style.overflow = '';
});