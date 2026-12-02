for (const image of document.querySelectorAll('[data-photo]')) {
  const name = image.dataset.photo;
  image.src = name === 'crest' ? window.CREST : PH[name];
}

const menu = document.querySelector('.menu');
const links = document.querySelector('#main-menu');
const navigation = document.querySelector('.navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
  links.classList.toggle('is-open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (!navigation.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

for (const button of document.querySelectorAll('[data-photos]')) {
  const photos = button.dataset.photos.split(' ');
  const image = button.parentElement.querySelector("img");
  let index = 0;
  button.addEventListener('click', () => {
    index = (index + 1) % photos.length;
    image.src = PH[photos[index]];
  });
}

const sports = [...document.querySelectorAll('.sport')];
const wide = matchMedia('(min-width: 761px)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');

function selectSport(active) {
  for (const sport of sports) {
    sport.classList.toggle('is-active', sport === active);
    sport.querySelector('.sport-select').setAttribute('aria-pressed', String(sport === active));
  }
}

for (const sport of sports) {
  const select = sport.querySelector('.sport-select');
  select.addEventListener('click', () => selectSport(sport));
  sport.addEventListener('pointerenter', event => {
    if (wide.matches && hover.matches && event.pointerType === 'mouse') selectSport(sport);
  });
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const count = document.querySelector('#nation-count');
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const start = performance.now();
    function countUp(now) {
      const progress = Math.min(1, (now - start) / 850);
      count.textContent = Math.round(40 * (1 - (1 - progress) ** 3));
      if (progress < 1 && motion.matches) requestAnimationFrame(countUp);
      else count.textContent = '40';
    }
    requestAnimationFrame(countUp);
  }, { threshold: 0.6 });
  observer.observe(count);
}
