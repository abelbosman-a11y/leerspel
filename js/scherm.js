// Scherm: renders screens from spel state and turns taps into spel actions.
// Kept thin: every rule lives in the spel module.
(function () {
  'use strict';

  const { maakSpel, maakGeheugenOpslag } = window.Leerspel;
  const WOORD_PLAATJES = 'img/woorden/';
  const PAUZE_NA_GOED = 1400; // ms the happy animation shows before the next woord
  const PAUZE_NA_MIS = 900; // ms wrong tegels stay marked before they go back

  const spel = maakSpel({
    woordenlijst: window.WOORDENLIJST,
    opslag: maakGeheugenOpslag(),
    random: Math.random,
  });
  const scherm = document.getElementById('scherm');

  function maak(tag, klasse, eigenschappen = {}) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    Object.assign(el, eigenschappen);
    return el;
  }

  function teken() {
    const t = spel.toestand();
    scherm.replaceChildren();
    scherm.classList.remove('goed', 'voorgedaan');
    if (t.fase === 'woord') tekenWoord(t);
    else if (t.fase === 'klaar') tekenEinde();
  }

  function tekenWoord(t) {
    // In the herhaalstapel the dots turn blue and get a ↻ in front: the extra part of the ronde.
    const voortgang = maak('div', t.inHerhaalstapel ? 'voortgang herhaal' : 'voortgang');
    if (t.inHerhaalstapel) voortgang.append(maak('span', 'herhaal-teken', { textContent: '↻' }));
    for (let i = 1; i <= t.aantalWoorden; i++) {
      const klasse = i < t.positie ? 'stip klaar' : i === t.positie ? 'stip nu' : 'stip';
      voortgang.append(maak('span', klasse));
    }

    const plaatje = maak('img', 'plaatje', { src: WOORD_PLAATJES + t.woord.plaatje, alt: '', draggable: false });

    const vakjes = maak('div', 'vakjes');
    for (const vakje of t.vakjes) {
      if (vakje) {
        const knop = maak('button', 'vakje vol', { textContent: vakje.klank, type: 'button', disabled: t.voorgedaan });
        knop.addEventListener('click', () => {
          spel.haalTegelTerug(vakje.tegelId);
          teken();
        });
        vakjes.append(knop);
      } else {
        vakjes.append(maak('div', 'vakje'));
      }
    }

    const tegels = maak('div', 'tegels');
    for (const tegel of t.tegels) {
      const knop = maak('button', tegel.geplaatst ? 'tegel weg' : 'tegel', {
        textContent: tegel.klank,
        type: 'button',
        disabled: tegel.geplaatst || t.voorgedaan,
      });
      knop.addEventListener('click', () => {
        spel.plaatsTegel(tegel.id);
        teken();
      });
      tegels.append(knop);
    }

    scherm.append(voortgang, plaatje, vakjes, tegels, t.voorgedaan ? verderKnop() : okKnop(t));
    if (t.voorgedaan) scherm.classList.add('voorgedaan');
  }

  function okKnop(t) {
    const ok = maak('button', 'ok', { textContent: '✓', type: 'button', disabled: !t.okMogelijk });
    ok.setAttribute('aria-label', 'Klaar');
    ok.addEventListener('click', () => {
      const antwoord = spel.drukOk();
      if (antwoord.uitkomst === 'goed') vier();
      else if (antwoord.uitkomst === 'opnieuw' || antwoord.uitkomst === 'voorgedaan') {
        markeerEnWacht(antwoord.verkeerdeVakjes);
      }
    });
    return ok;
  }

  // After the correct woord was shown: the speler taps → to go on.
  function verderKnop() {
    const verder = maak('button', 'verder', { textContent: '→', type: 'button' });
    verder.setAttribute('aria-label', 'Verder');
    verder.addEventListener('click', () => {
      spel.volgendWoord();
      teken();
    });
    return verder;
  }

  // Mark the wrong vakjes for a moment, then redraw: the spel already sent those tegels back
  // (or, after the second try, filled in the correct woord).
  function markeerEnWacht(verkeerdeVakjes) {
    const vakjes = scherm.querySelectorAll('.vakje');
    for (const i of verkeerdeVakjes) vakjes[i].classList.add('mis');
    scherm.querySelectorAll('button').forEach((b) => (b.disabled = true));
    setTimeout(teken, PAUZE_NA_MIS);
  }

  function vier() {
    scherm.classList.add('goed');
    scherm.querySelectorAll('button').forEach((b) => (b.disabled = true));
    strooiSterren();
    setTimeout(() => {
      spel.volgendWoord();
      teken();
    }, PAUZE_NA_GOED);
  }

  function strooiSterren() {
    const laag = maak('div', 'sterren');
    const plaatje = scherm.querySelector('.plaatje').getBoundingClientRect();
    const x = plaatje.left + plaatje.width / 2;
    const y = plaatje.top + plaatje.height / 2;
    for (let i = 0; i < 12; i++) {
      const hoek = (i / 12) * Math.PI * 2;
      const afstand = 120 + Math.random() * 80;
      const ster = maak('span', 'ster', { textContent: i % 2 ? '⭐' : '✨' });
      ster.style.left = x + 'px';
      ster.style.top = y + 'px';
      ster.style.setProperty('--dx', Math.cos(hoek) * afstand + 'px');
      ster.style.setProperty('--dy', Math.sin(hoek) * afstand + 'px');
      laag.append(ster);
    }
    document.body.append(laag);
    setTimeout(() => laag.remove(), 1200);
  }

  function tekenEinde() {
    const einde = maak('div', 'einde');
    einde.append(maak('img', 'plaatje', { src: 'img/beloning/feest.png', alt: '', draggable: false }));
    const opnieuw = maak('button', 'opnieuw', { textContent: '↻', type: 'button' });
    opnieuw.setAttribute('aria-label', 'Nog een keer');
    opnieuw.addEventListener('click', () => {
      spel.startRonde(1);
      teken();
    });
    einde.append(opnieuw);
    scherm.append(einde);
  }

  spel.startRonde(1);
  teken();
})();
