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

// Redirect with the conveyor loop animation (5 seconds)
const overlay = document.getElementById('redirect-overlay');

allCards.forEach(card => {
  card.addEventListener('click', () => {
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      window.location.href =
        'animation/watch.html?id=' + card.dataset.id +
        '&title=' + encodeURIComponent(card.dataset.title);
    }, 5000);
  });
});

// Reset the overlay if the user returns with the browser back button
window.addEventListener('pageshow', () => {
  overlay.classList.remove('show');
  document.body.style.overflow = '';
});