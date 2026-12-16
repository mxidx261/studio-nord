const menue = document.querySelector('#mobilmenue');
const menueOeffnen = document.querySelector('#menue-oeffnen');
const menueSchliessenKnopf = document.querySelector('#menue-schliessen');

if (menue && menueOeffnen && menueSchliessenKnopf && typeof menue.show === 'function') {
  document.documentElement.classList.add('menue-bereit');

  const ohneAnimation = window.matchMedia('(prefers-reduced-motion: reduce)');
  let schliessTimeout;

  function menueSchliessenBeenden() {
    window.clearTimeout(schliessTimeout);
    menue.close();
    menue.classList.remove('menue-schliesst');
  }

  function menueSchliessen() {
    if (!menue.open || menue.classList.contains('menue-schliesst')) return;
    if (ohneAnimation.matches) {
      menueSchliessenBeenden();
      return;
    }

    menue.classList.add('menue-schliesst');
    schliessTimeout = window.setTimeout(menueSchliessenBeenden, 1100);
  }

  menue.addEventListener('animationend', event => {
    if (event.target === menue && event.animationName === 'mobilmenue-ausschieben') {
      menueSchliessenBeenden();
    }
  });
  menueSchliessenKnopf.addEventListener('click', menueSchliessen);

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
