const menue = document.querySelector('#mobilmenue');
const menueOeffnen = document.querySelector('#menue-oeffnen');

if (menue && menueOeffnen && typeof menue.show === 'function') {
  document.documentElement.classList.add('menue-bereit');

  menueOeffnen.addEventListener('click', () => {
    if (menue.open) {
      menue.close();
      return;
    }
    menue.show();
    menueOeffnen.setAttribute('aria-expanded', 'true');
  });

  menue.addEventListener('close', () => menueOeffnen.setAttribute('aria-expanded', 'false'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menue.open) {
      menue.close();
    }
  });
  menue.addEventListener('click', (event) => {
    if (event.target.closest('nav a')) {
      menue.close();
    }
  });
}
