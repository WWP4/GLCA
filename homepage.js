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

const hero = document.querySelector('.hero');
const stage = hero.querySelector('.hero-stage');
let pendingFrame = 0;
function updateDay() {
  pendingFrame = 0;
  const distance = hero.offsetHeight - stage.offsetHeight;
  const progress = Math.min(1, Math.max(0, (navigation.offsetHeight - hero.getBoundingClientRect().top) / Math.max(1, distance)));
  hero.style.setProperty('--hero-size', 1 - progress * .503);
  hero.style.setProperty('--hero-copy', Math.max(0, 1 - progress * 3));
  hero.style.setProperty('--sheet-offset', (1 - progress) * 12 + '%');
  hero.querySelector('.hero-content').inert = progress > .4;
}
function scheduleDay() {
  if (motion.matches && !pendingFrame) pendingFrame = requestAnimationFrame(updateDay);
}
function setDayMotion() {
  hero.classList.toggle('day-moving', motion.matches);
  cancelAnimationFrame(pendingFrame);
  pendingFrame = 0;
  if (motion.matches) scheduleDay();
  else {
    hero.style.removeProperty('--hero-copy');
    hero.querySelector('.hero-content').inert = false;
  }
}
setDayMotion();
motion.addEventListener('change', setDayMotion);
window.addEventListener('scroll', scheduleDay, { passive: true });
window.addEventListener('resize', scheduleDay);

for (const sport of sports) {
  let start;
  sport.addEventListener('touchstart', event => {
    start = event.touches[0];
  }, { passive: true });
  sport.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const next = sport.querySelector('.next-photo');
      const steps = dx < 0 ? 1 : next.dataset.photos.split(' ').length - 1;
      for (let i = 0; i < steps; i++) next.click();
    }
    start = undefined;
  }, { passive: true });
}
