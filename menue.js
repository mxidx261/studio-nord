const menue = document.querySelector('#mobilmenue');
const menueOeffnen = document.querySelector('#menue-oeffnen');

if (menue && menueOeffnen && typeof menue.show === 'function') {
  document.documentElement.classList.add('menue-bereit');

  async function menueSchliessen() {
    if (!menue.open || menue.classList.contains('menue-schliesst')) return;

    menue.classList.add('menue-schliesst');
    const animationen = menue.getAnimations();
    if (animationen.length) {
      await Promise.allSettled(animationen.map(animation => animation.finished));
    }

    menue.close();
    menue.classList.remove('menue-schliesst');
  }

  menue.addEventListener('submit', event => {
    event.preventDefault();
    menueSchliessen();
  });

  menueOeffnen.addEventListener('click', () => {
    if (menue.open) {
      menueSchliessen();
      return;
    }
    menue.show();
    menueOeffnen.setAttribute('aria-expanded', 'true');
  });

  menue.addEventListener('close', () => menueOeffnen.setAttribute('aria-expanded', 'false'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menue.open) {
      menueSchliessen();
    }
  });
  menue.addEventListener('click', (event) => {
    if (event.target.closest('nav a')) {
      menueSchliessen();
    }
  });
}
