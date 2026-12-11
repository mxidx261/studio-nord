const menue = document.querySelector('#mobilmenue');
const menueOeffnen = document.querySelector('#menue-oeffnen');

if (menue && menueOeffnen && typeof menue.showModal === "function") {
  document.documentElement.classList.add('menue-bereit');
  menueOeffnen.addEventListener('click', () => {
    menue.showModal();
    menueOeffnen.setAttribute('aria-expanded', 'true');
  });
  menue.addEventListener('close', () => menueOeffnen.setAttribute('aria-expanded', 'false'));
  menue.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]')) {
      menue.close();
      return;
    }
    if (event.target !== menue) return;
    const rect = menue.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom) menue.close();
  });
  window.matchMedia('(max-width: 62rem)').addEventListener('change', (event) => {
    if (!event.matches && menue.open) menue.close();
  });
}
