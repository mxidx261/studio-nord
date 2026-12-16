const menue = document.querySelector('#mobilmenue');
const menueOeffnen = document.querySelector('#menue-oeffnen');

if (menue && menueOeffnen && typeof menue.showModal === 'function') {
  const schmalesDisplay = window.matchMedia('(max-width: 42rem)');
  document.documentElement.classList.add('menue-bereit');

  menueOeffnen.addEventListener('click', () => {
    if (menue.open) {
      menue.close();
      return;
    }
    if (schmalesDisplay.matches) menue.show();
    else menue.showModal();
    menueOeffnen.setAttribute('aria-expanded', 'true');
  });

  menue.addEventListener('close', () => menueOeffnen.setAttribute('aria-expanded', 'false'));
  schmalesDisplay.addEventListener('change', () => {
    if (menue.open) menue.close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menue.open && schmalesDisplay.matches) {
      menue.close();
    }
  });
  menue.addEventListener('click', (event) => {
    if (event.target.closest('nav a')) {
      menue.close();
      return;
    }
    if (event.target !== menue || schmalesDisplay.matches) return;
    const rect = menue.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom) menue.close();
  });
}
