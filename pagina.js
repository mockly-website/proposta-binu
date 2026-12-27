(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const nomi = ['vino', 'distillati', 'cucina'];
  const frasi = {
    vino: 'Una vasta scelta di vini, da bere con i taglieri o con i piatti della cucina.',
    distillati: 'Una selezione di distillati e un’ampia scelta di drink, dai classici a quelli di Binu.',
    cucina: 'Taglieri, bruschette e piatti da condividere o da godersi con calma.'
  };
  const scena = $('.scena'), pelo = $('.pelo path'), frase = $('.frase'), fila = $('.fila');
  const foto = Object.fromEntries(nomi.map(n => [n, $(`[data-scena=${n}]`)]));
  const bottoni = Object.fromEntries(nomi.map(n => [n, $(`[data-parola=${n}]`)]));
  const figure = $$('figure', fila);
  let attiva = 'vino', corsa = 0, inVista = true;

  new IntersectionObserver(v => { inVista = v[0].isIntersecting; }).observe(scena);

  // La superficie bianca sotto la foto: ondeggia quando il liquido arriva, poi torna piatta.
  function superficie(forza, t) {
    let d = 'M0 40';
    for (let x = 0; x <= 100; x += 4) {
      const y = 39 - forza * (15 + 9 * Math.sin(x / 9 + t * 7) + 5 * Math.sin(x / 5 - t * 5));
      d += `L${x} ${y.toFixed(2)}`;
    }
    pelo.setAttribute('d', d + 'L100 40Z');
  }

  function ferma(n) {
    cancelAnimationFrame(corsa);
    nomi.forEach(k => {
      foto[k].classList.toggle('su', k === n);
      foto[k].classList.remove('versa');
      foto[k].style.clipPath = '';
      foto[k].toggleAttribute('aria-hidden', false);
      if (k !== n) foto[k].setAttribute('aria-hidden', 'true');
    });
  }

  // La foto nuova scende dall'alto: prima il getto, poi il fronte che si allarga.
  function versa(n, prima) {
    ferma(prima);
    superficie(0, 0);
    const im = foto[n];
    if (calmo.matches || !inVista) { ferma(n); return; }
    im.style.clipPath = 'polygon(0 0,0 0,0 0)';
    im.classList.add('versa');
    const getto = { vino: 82, distillati: 50, cucina: 38 }[n];
    const durata = 1150, coda = 1100;
    let inizio;
    const passo = ora => {
      inizio ??= ora;
      const ms = ora - inizio, p = Math.min(ms / durata, 1);
      if (p < 1) {
        const punti = ['0% 0%', '100% 0%'];
        for (let x = 100; x >= 0; x -= 2.5) {
          const vicino = Math.exp(-((x - getto) ** 2) / (60 + 5000 * p * p));
          const fronte = 128 * p * p + 150 * p * (1 - p * .4) * vicino;
          const onda = 3.5 * Math.sin(x / 7 + ms / 110) * Math.sin(p * Math.PI);
          punti.push(`${x}% ${Math.max(0, Math.min(101, fronte + onda)).toFixed(2)}%`);
        }
        im.style.clipPath = `polygon(${punti.join(',')})`;
      } else if (im.classList.contains('versa')) {
        ferma(n);
      }
      const s = ms - durata * .55;
      if (s > 0) superficie(Math.min(s / 250, 1) * Math.max(0, 1 - s / coda) ** 2, s / 1000);
      if (ms < durata + coda) corsa = requestAnimationFrame(passo);
      else superficie(0, 0);
    };
    corsa = requestAnimationFrame(passo);
  }

  function scegli(n) {
    if (n === attiva) return;
    const prima = attiva;
    attiva = n;
    nomi.forEach(k => bottoni[k].setAttribute('aria-pressed', k === n));
    frase.textContent = Lingua.t(frasi[n]);
    foto[n].decode().catch(() => {}).then(() => { if (attiva === n) versa(n, prima); });
  }

  // Scorrendo le foto, la parola del momento si riempie come un bicchiere.
  // Su telefono la foto si ferma al centro, su computer al margine sinistro (come nel CSS).
  const largo = matchMedia('(min-width: 900px)');
  const fine = () => fila.scrollWidth - fila.clientWidth;
  const centro = f => Math.min(fine(), largo.matches
    ? f.offsetLeft - parseFloat(getComputedStyle(fila).paddingLeft)
    : f.offsetLeft + f.offsetWidth / 2 - fila.clientWidth / 2);
  const vicina = () => {
    let k = 0, m = Infinity;
    figure.forEach((f, i) => { const d = Math.abs(centro(f) - fila.scrollLeft); if (d < m - 1) { m = d; k = i; } });
    return k;
  };
  const [avanti, indietro] = [$('[data-passo="1"]'), $('[data-passo="-1"]')];
  let destinazione = null, attesa = 0;

  function livelli() {
    const i = vicina(), cap = figure[i].dataset.cap;
    if (destinazione === null) scegli(cap);
    const gruppo = figure.filter((f, k) => f.dataset.cap === attiva && (k === 0 || centro(f) > centro(figure[k - 1]) + 1));
    const posto = Math.max(0, gruppo.indexOf(figure[i]));
    nomi.forEach(k => {
      const liv = k === attiva ? .55 + .45 * posto / Math.max(1, gruppo.length - 1) : 0;
      bottoni[k].firstElementChild.style.setProperty('--liv', liv.toFixed(3));
    });
    indietro.disabled = i === 0;
    avanti.disabled = fila.scrollLeft >= fine() - 2;
  }
  const vaiA = i => fila.scrollTo({ left: centro(figure[i]), behavior: calmo.matches ? 'auto' : 'smooth' });

  let inCoda = false;
  fila.addEventListener('scroll', () => {
    if (inCoda) return;
    inCoda = true;
    requestAnimationFrame(() => {
      inCoda = false;
      if (destinazione !== null && Math.abs(centro(figure[destinazione]) - fila.scrollLeft) < 4) destinazione = null;
      livelli();
    });
  }, { passive: true });
  const libera = () => { destinazione = null; };
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(e => fila.addEventListener(e, libera, { passive: true }));

  function vaiCapitolo(n) {
    const i = figure.findIndex(f => f.dataset.cap === n);
    destinazione = i;
    clearTimeout(attesa);
    attesa = setTimeout(() => { destinazione = null; livelli(); }, 1500);
    scegli(n);
    vaiA(i);
    livelli();
  }
  nomi.forEach(n => bottoni[n].addEventListener('click', () => vaiCapitolo(n)));
  $$('[data-passo]').forEach(b => b.addEventListener('click', () => {
    libera();
    vaiA(Math.max(0, Math.min(figure.length - 1, vicina() + Number(b.dataset.passo))));
  }));
  fila.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    (e.key === 'ArrowRight' ? avanti : indietro).click();
  });

  const menu = $('#menu'), apri = $('.apri');
  apri.addEventListener('click', () => { menu.showModal(); apri.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => apri.setAttribute('aria-expanded', 'false'));
  $('.chiudi').addEventListener('click', () => menu.close());
  $$('a[href^="#"]', menu).forEach(a => a.addEventListener('click', () => {
    menu.close();
    if (a.dataset.vai) vaiCapitolo(a.dataset.vai);
  }));
  matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches && menu.open) menu.close(); });

  addEventListener('lingua', () => { frase.textContent = Lingua.t(frasi[attiva]); livelli(); });
  frase.textContent = Lingua.t(frasi[attiva]);
  addEventListener('resize', livelli);
  requestAnimationFrame(livelli);
})();
