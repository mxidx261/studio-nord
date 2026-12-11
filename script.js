const trainerTermine = {
  mara: { 1: ['16:30', '17:30', '18:30'], 2: ['09:30', '11:00'], 3: ['16:00', '18:00', '19:00'], 5: ['16:30', '17:30', '18:30'], 6: ['09:00', '10:30', '12:00'] },
  lea: { 1: ['09:00', '10:30'], 2: ['16:00', '17:00', '18:00', '19:00'], 4: ['16:30', '17:30', '18:30'], 5: ['10:00', '11:30', '13:00'], 6: ['09:00', '10:00', '11:30'] },
  jonas: { 1: ['15:30', '16:30', '18:00', '19:30'], 2: ['10:00', '11:30'], 3: ['16:00', '17:00', '18:30', '19:30'], 5: ['15:30', '17:00', '18:30'], 6: ['10:00', '11:30', '13:00'] },
  emil: { 2: ['16:30', '17:30', '18:30', '19:30'], 3: ['10:00', '11:30'], 4: ['16:30', '18:00', '19:30'], 5: ['15:00', '16:00', '17:30'], 6: ['10:00', '11:00', '12:00'] },
};

function kalenderwert(datum) {
  return [datum.getFullYear(), datum.getMonth() + 1, datum.getDate()]
    .map((teil) => String(teil).padStart(2, '0')).join('-');
}

document.querySelectorAll('.trainer-buchung').forEach((formular) => {
  const tag = formular.elements.tag;
  const uhrzeit = formular.elements.uhrzeit;
  const buchen = formular.querySelector('button[type="submit"]');
  const aufheben = formular.querySelector('.trainer-storno');
  const meldung = formular.querySelector('.trainer-meldung');
  const schluessel = 'studio-nord-probetraining-' + formular.dataset.trainer;
  const person = formular.dataset.name;
  const heute = new Date();
  const bis = new Date(heute);
  bis.setDate(bis.getDate() + 28);
  tag.min = kalenderwert(heute);
  tag.max = kalenderwert(bis);

  let buchung = null;
  try {
    buchung = JSON.parse(localStorage.getItem(schluessel) ?? 'null');
  } catch {
    // Ohne Browserspeicher gilt eine Buchung nur für die aktuelle Ansicht.
  }

  const termine = () => {
    if (!tag.value || !tag.validity.valid) return [];
    const datum = new Date(tag.value + 'T12:00:00');
    return (trainerTermine[formular.dataset.trainer][datum.getDay()] ?? [])
      .filter((zeit) => new Date(tag.value + 'T' + zeit) > new Date());
  };

  function zeigeZeiten() {
    const zeiten = termine();
    const platzhalter = !tag.value
      ? 'Bitte zuerst einen Tag wählen'
      : zeiten.length ? 'Bitte eine Uhrzeit wählen' : 'Keine freien Beispielzeiten';
    uhrzeit.replaceChildren(new Option(platzhalter, ''));
    zeiten.forEach((zeit) => uhrzeit.add(new Option(zeit + ' Uhr', zeit)));
    uhrzeit.disabled = zeiten.length === 0;
    buchen.disabled = true;
  }

  function zeigeBuchung(nurAnsicht = false) {
    aufheben.hidden = !buchung;
    buchen.textContent = buchung ? "Termin ändern" : "Probebuchung speichern";
    if (!buchung) return;
    const datum = new Date(buchung.tag + 'T12:00:00').toLocaleDateString('de-DE', {
      weekday: 'long', day: 'numeric', month: 'long',
    });
    meldung.textContent = 'Probetraining mit ' + person + ' am ' + datum + ' um ' + buchung.zeit
      + ' Uhr ' + (nurAnsicht ? 'für diese Ansicht vorgemerkt.' : 'im Browser gespeichert.');
  }

  tag.addEventListener('change', zeigeZeiten);
  uhrzeit.addEventListener('change', () => { buchen.disabled = !uhrzeit.value; });
  formular.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!termine().includes(uhrzeit.value)) {
      zeigeZeiten();
      return;
    }
    buchung = { tag: tag.value, zeit: uhrzeit.value };
    try {
      localStorage.setItem(schluessel, JSON.stringify(buchung));
      zeigeBuchung();
    } catch {
      zeigeBuchung(true);
    }
  });
  aufheben.addEventListener('click', () => {
    try {
      localStorage.removeItem(schluessel);
    } catch {
      // Die Buchung dieser Ansicht kann trotzdem aufgehoben werden.
    }
    buchung = null;
    zeigeBuchung();
    meldung.textContent = 'Probebuchung aufgehoben.';
    tag.focus();
  });
  zeigeBuchung();
});


const kursKarten = document.querySelectorAll('.kurs-plan');
const kursSpeicher = 'studio-nord-kurstermine';
const reserviert = new Set();

try {
  const gespeichert = JSON.parse(localStorage.getItem(kursSpeicher) ?? '[]');
  if (Array.isArray(gespeichert)) gespeichert.forEach((termin) => reserviert.add(termin));
} catch {
  // Bei nicht verfügbarem Browserspeicher gilt die Auswahl nur für diese Ansicht.
}

kursKarten.forEach((kurs) => {
  const rueckmeldung = kurs.querySelector('.kurs-meldung');
  kurs.querySelectorAll('.kurs-buchen').forEach((knopf) => {
    const termin = knopf.dataset.termin;
    const beschriftung = knopf.getAttribute('aria-label');

    function aktualisiereKnopf() {
      const gebucht = reserviert.has(termin);
      knopf.setAttribute('aria-pressed', String(gebucht));
      knopf.setAttribute('aria-label', gebucht ? beschriftung + ' aufheben' : beschriftung);
      knopf.textContent = gebucht ? 'Aufheben' : 'Probebuchung';
    }

    aktualisiereKnopf();
    knopf.addEventListener('click', () => {
      const gebucht = reserviert.has(termin);
      if (gebucht) {
        reserviert.delete(termin);
      } else {
        reserviert.add(termin);
      }
      aktualisiereKnopf();
      const zeit = knopf.closest('li').querySelector('strong').textContent;
      const meldung = 'Probebuchung für ' + kurs.dataset.kurs + ' (' + zeit + ') ';
      try {
        localStorage.setItem(kursSpeicher, JSON.stringify([...reserviert]));
        rueckmeldung.textContent = meldung + (gebucht ? 'aufgehoben.' : 'im Browser gespeichert.');
      } catch {
        rueckmeldung.textContent = meldung + (gebucht ? 'aufgehoben.' : 'für diese Ansicht vorgemerkt.');
      }
    });
  });
});


const kontaktFormular = document.querySelector('#kontakt-form');
if (kontaktFormular) {
  const frage = kontaktFormular.elements.frage;
  frage.addEventListener('input', () => frage.setCustomValidity(''));

  kontaktFormular.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = frage.value.trim();
    if (!text) {
      frage.setCustomValidity('Bitte gib eine Frage ein.');
      frage.reportValidity();
      return;
    }
    const betreff = encodeURIComponent('Frage an Studio Nord');
    const nachricht = encodeURIComponent('Hallo Studio Nord,\r\n\r\n' + text.replace(/\r?\n/g, '\r\n') + '\r\n\r\nViele Grüße');
    window.location.href = 'mailto:' + kontaktFormular.dataset.empfaenger + '?subject=' + betreff + '&body=' + nachricht;
  });
}
