// La categoria che si sta leggendo si riempie nella barra in alto.
(() => {
  const barra = document.querySelector('.indice'), voci = [...barra.querySelectorAll('a')];
  const parti = voci.map(v => document.querySelector(v.hash));
  let inCoda = false;
  function segna() {
    inCoda = false;
    const soglia = barra.getBoundingClientRect().bottom + innerHeight * .25;
    let k = 0;
    parti.forEach((p, i) => { if (p.getBoundingClientRect().top <= soglia) k = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) k = parti.length - 1;
    voci.forEach((v, i) => {
      if (i === k) v.setAttribute('aria-current', 'true'); else v.removeAttribute('aria-current');
    });
  }
  const chiedi = () => { if (!inCoda) { inCoda = true; requestAnimationFrame(segna); } };
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', chiedi);
  segna();
})();
