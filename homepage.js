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
  const image = button.previousElementSibling;
  let index = 0;
  button.addEventListener('click', () => {
    index = (index + 1) % photos.length;
    image.src = PH[photos[index]];
  });
}
