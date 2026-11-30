// Hide Card Number — https://github.com/elfen/hide-card-number
// Copyright (c) 2026 Matthieu (elfen). MIT License, see LICENSE.

// Masque visuellement les champs de carte bancaire. La valeur réelle du champ
// n'est jamais modifiée : le texte du champ est rendu transparent et une
// surcouche (non cliquable) affiche la version masquée par-dessus.
(() => {
  const MASK = '•';
  const TEXT_TYPES = new Set(['', 'text', 'tel', 'number', 'search']);
  // Libellés des champs dans les langues européennes. Comparaison sans
  // accents ni casse ; un espace accepte « », « _ », « . », « - » ou rien
  // (donc « card number » reconnaît aussi cardNumber, card-number…).
  const TERMS = {
    number: [
      'card num', '(?<!a)cc num', 'card no\\b',
      'numéro de carte', 'numéro de la carte', 'n° de carte', 'n° carte', 'numero cb', 'numero de cb', // fr
      'número de tarjeta', 'número de la tarjeta', // es
      'número do cartão', 'número de cartão', // pt
      'numero carta', 'numero della carta', 'numero di carta', // it
      'karten nummer', 'karten nr', // de
      'kaart nummer', 'card nummer', // nl
      'kort nummer', 'kortanúmer', // da, sv, no, is
      'kortin numero', 'kortti numero', // fi
      'numer karty', 'nr karty', // pl
      'číslo karty', // cs, sk
      'kártyaszám', 'kártya száma', // hu
      'numărul cardului', 'număr card', 'număr de card', 'nr card', // ro
      'номер на карта', // bg
      'αριθμός κάρτας', // el
      'broj kartice', 'број картице', // hr, sr
      'številka kartice', // sl
      'kortelės numer', // lt
      'kartes numur', // lv
      'kaardi numb', // et
      'uimhir chárta', // ga
      'numru tal kard', // mt
      'kart numara', 'kartı numara', 'karti numara', 'kart no\\b', // tr
      'номер карт', // ru, uk
    ],
    cvc: [
      'cvc', 'cvv', 'cvn', 'csc', 'security code', 'card code', 'card verification',
      'code de sécurité', 'cryptogramme', // fr
      'código de seguridad', // es
      'código de segurança', // pt
      'codice di sicurezza', // it
      'sicherheitscode', 'prüfnummer', 'prüfziffer', // de
      'beveiligingscode', 'veiligheidscode', // nl
      'sikkerhedskode', 'kontrolcifre', 'sikkerhetskode', 'säkerhetskod', 'kontrollsiff', // da, no, sv
      'öryggisnúmer', // is
      'turvakoodi', 'tarkistusnumero', 'tarkistuskoodi', 'tarkistenumero', // fi
      'kod bezpieczeństwa', // pl
      'bezpečnostní kód', 'bezpečnostný kód', // cs, sk
      'biztonsági kód', 'ellenőrző kód', // hu
      'cod de securitate', // ro
      'код за сигурност', // bg
      'κωδικός ασφαλείας', // el
      'sigurnosni kod', 'сигурносни код', // hr, sr
      'varnostna koda', // sl
      'saugos kod', // lt
      'drošības kod', // lv
      'turvakood', // et
      'cód slándála', // ga
      'kodiċi tas sigurtà', // mt
      'güvenlik kodu', // tr
      'код безопасности', 'код безпеки', // ru, uk
    ],
    exp: [
      'expir', 'exp date', 'exp month', 'exp year', 'cc exp', 'card exp', 'valid thru', 'valid until',
      // Placeholders MM/AA… (le lookahead exclut JJ/MM/AAAA d'une date de naissance)
      'mm / yy(?!y)', 'mm / aa(?!a)', 'mm / jj(?!j)', 'mm / rr(?!r)', 'kk / vv(?!v)',
      'caducidad', 'vencimiento', // es
      'validade', // pt
      'scadenza', // it, mt
      'ablaufdatum', 'gültig bis', 'gueltig bis', 'verfall', // de
      'vervaldatum', 'geldig tot', // nl
      'udløbsdato', 'utløpsdato', 'utgångsdatum', 'gildistími', 'gyldig til', 'giltig till', // da, no, sv, is
      'voimassaolo', 'voimassa asti', 'vanhenemis', // fi
      'data ważności', 'ważna do', // pl
      'platnost do', 'datum platnosti', 'platnost karty', 'platná do', 'platný do', // cs, sk
      'lejárat', // hu
      'валидност', // bg
      'λήξη', // el
      'datum isteka', 'датум истека', 'vrijedi do', 'važi do', 'важи до', // hr, sr
      'veljavnost', // sl
      'galioja iki', 'galiojimo data', 'galiojimo laik', // lt
      'derīguma termiņ', 'derīga līdz', // lv
      'kehtiv kuni', 'kehtivus', 'kehtib kuni', 'aegumis', // et
      'dáta éaga', // ga
      'son kullanma', // tr
      'срок действия', 'термін дії', 'дійсна до', // ru, uk
    ],
  };
  const normalize = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const toRegex = (terms) =>
    new RegExp(terms.map((t) => normalize(t).replace(/ /g, '[\\s_.\\-]*')).join('|'), 'u');
  const NUMBER_HINT = toRegex(TERMS.number);
  const CVC_HINT = toRegex(TERMS.cvc);
  const EXP_HINT = toRegex(TERMS.exp);
  const STYLE_PROPS = ['color', '-webkit-text-fill-color', 'caret-color'];

  const tracked = new Map(); // input -> { kind, overlay, text, saved, color }

  const digitsOf = (v) => v.replace(/\D/g, '');

  function luhn(d) {
    let sum = 0;
    for (let i = 0; i < d.length; i++) {
      let n = +d[d.length - 1 - i];
      if (i % 2) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
    }
    return sum % 10 === 0;
  }

  function isCompleteNumber(d) {
    const expected = /^3[47]/.test(d) ? 15 : 16; // Amex : 15 chiffres
    return d.length >= expected && luhn(d);
  }

  function kindOf(input) {
    const ac = (input.getAttribute('autocomplete') || '').toLowerCase();
    if (ac.includes('cc-number')) return 'number';
    if (ac.includes('cc-csc')) return 'cvc';
    if (ac.includes('cc-exp')) return 'exp';
    const hint = normalize([
      input.name, input.id, input.placeholder, input.title,
      input.getAttribute('aria-label'),
      input.getAttribute('data-elements-stable-field-name'), // Stripe
      ...[...(input.labels || [])].map((l) => l.textContent),
    ].join(' '));
    if (NUMBER_HINT.test(hint)) return 'number';
    if (CVC_HINT.test(hint)) return 'cvc';
    if (EXP_HINT.test(hint)) return 'exp';
    // Champ sans indice : on le reconnaît à son contenu (numéro valide).
    const v = input.value;
    if (/^[\d\s-]+$/.test(v)) {
      const d = digitsOf(v);
      if (d.length >= 13 && d.length <= 19 && luhn(d)) return 'number';
    }
    return null;
  }

  // Découpe la valeur en caractères. Chaque chiffre reçoit son rang (d) et
  // son bloc de 4 chiffres (b) ; un séparateur placé entre deux chiffres du
  // même bloc (le « / » de « 12/28 ») appartient à ce bloc.
  function segments(v) {
    const segs = [];
    let n = 0;
    for (const c of v) {
      if (c >= '0' && c <= '9') { segs.push({ c, d: n, b: Math.floor(n / 4) }); n++; }
      else segs.push({ c, d: null, b: null });
    }
    for (let i = 1; i < segs.length - 1; i++) {
      const prev = segs[i - 1].b;
      if (segs[i].b === null && prev !== null && prev === segs[i + 1].b) segs[i].b = prev;
    }
    return { segs, total: n };
  }

  // Quels chiffres restent visibles sans survol :
  // - numéro : les 4 premiers, et les 4 derniers quand le numéro est complet
  //   ou quand le champ perd le focus (sinon chaque chiffre tapé
  //   s'afficherait au passage) ;
  // - CVV et date : aucun.
  function visibleDigit(state, input, d, total) {
    if (state.kind !== 'number') return false;
    if (d < 4) return true;
    if (d < total - 4 || total < 12) return false;
    return document.activeElement !== input || isCompleteNumber(digitsOf(input.value));
  }

  function setInputHidden(state, input, hidden) {
    for (const p of STYLE_PROPS) {
      if (hidden) {
        input.style.setProperty(p, p === 'caret-color' ? state.color : 'transparent', 'important');
      } else {
        const [val, prio] = state.saved[p];
        if (val) input.style.setProperty(p, val, prio); else input.style.removeProperty(p);
      }
    }
  }

  function track(input, kind) {
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    overlay.appendChild(text);
    overlay.style.cssText =
      'position:fixed;pointer-events:none;overflow:hidden;display:none;' +
      'align-items:center;box-sizing:border-box;z-index:2147483647;' +
      'background:transparent;margin:0;';
    text.style.cssText = 'white-space:pre;';
    (document.body || document.documentElement).appendChild(overlay);

    const saved = {};
    for (const p of STYLE_PROPS) {
      saved[p] = [input.style.getPropertyValue(p), input.style.getPropertyPriority(p)];
    }
    const state = { kind, overlay, text, saved, color: getComputedStyle(input).color, hover: null };
    tracked.set(input, state);
    return state;
  }

  function untrack(input, state) {
    setInputHidden(state, input, false);
    state.overlay.remove();
    tracked.delete(input);
  }

  function render(input, state) {
    if (!input.isConnected) return untrack(input, state);
    const r = input.getBoundingClientRect();
    if (!input.value || r.width === 0 || r.height === 0) {
      state.overlay.style.display = 'none';
      setInputHidden(state, input, false);
      return;
    }
    const cs = getComputedStyle(input);
    const o = state.overlay.style;
    o.display = 'flex';
    o.left = r.left + 'px';
    o.top = r.top + 'px';
    o.width = r.width + 'px';
    o.height = r.height + 'px';
    o.padding = cs.padding;
    o.borderStyle = 'solid';
    o.borderColor = 'transparent';
    o.borderWidth = cs.borderWidth;
    o.font = cs.font;
    o.letterSpacing = cs.letterSpacing;
    o.color = state.color;
    o.justifyContent = { center: 'center', right: 'flex-end', end: 'flex-end' }[cs.textAlign] || 'flex-start';
    state.text.style.transform = `translateX(${-input.scrollLeft}px)`;
    // Chaque « • » prend la largeur d'un chiffre (1ch) pour que le curseur
    // du vrai champ reste aligné avec le texte affiché.
    // Le bloc survolé par la souris (state.hover) est affiché en clair.
    const { segs, total } = segments(input.value);
    state.text.replaceChildren(...segs.map(({ c, d, b }) => {
      const s = document.createElement('span');
      s.dataset.block = b === null ? '' : b;
      if (d !== null && b !== state.hover && !visibleDigit(state, input, d, total)) {
        s.style.cssText = 'display:inline-block;width:1ch;text-align:center;';
        s.textContent = MASK;
      } else {
        s.textContent = c;
      }
      return s;
    }));
    setInputHidden(state, input, true);
  }

  function handle(el) {
    if (!(el instanceof HTMLInputElement) || !TEXT_TYPES.has(el.getAttribute('type') || '')) return;
    let state = tracked.get(el);
    if (!state) {
      const kind = kindOf(el);
      if (!kind) return;
      state = track(el, kind);
    }
    render(el, state);
  }

  let frame = 0;
  function renderAllSoon() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      for (const [input, state] of tracked) render(input, state);
    });
  }

  const onField = (e) => { handle(e.target); renderAllSoon(); };
  for (const type of ['input', 'change', 'focusin', 'focusout', 'keyup', 'click', 'select']) {
    document.addEventListener(type, onField, true);
  }
  // Survol : la surcouche ne reçoit pas la souris (pointer-events:none), on
  // regarde donc quel caractère affiché se trouve sous le pointeur du champ.
  function setHover(input, state, block) {
    if (state.hover === block) return;
    state.hover = block;
    render(input, state);
  }
  document.addEventListener('mousemove', (e) => {
    const state = tracked.get(e.target);
    if (!state) return;
    let block = null;
    for (const s of state.text.children) {
      const r = s.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX < r.right) {
        block = s.dataset.block === '' ? null : Number(s.dataset.block);
        break;
      }
    }
    setHover(e.target, state, block);
  }, true);
  // mouseleave (et non mouseout) : ne se déclenche qu'en sortant vraiment du
  // champ, pas en passant d'une zone interne du champ à une autre.
  document.addEventListener('mouseleave', (e) => {
    const state = tracked.get(e.target);
    if (state) setHover(e.target, state, null);
  }, true);
  document.addEventListener('scroll', renderAllSoon, { capture: true, passive: true });
  window.addEventListener('resize', renderAllSoon);
  // Valeurs remplies par la page sans événement (ex. préremplissage).
  setInterval(() => {
    for (const el of document.querySelectorAll('input')) if (el.value && !tracked.has(el)) handle(el);
    renderAllSoon();
  }, 1000);
})();
