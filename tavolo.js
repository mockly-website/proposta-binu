// Richiesta del tavolo: prepara la frase da dire al telefono, non invia nulla.
(() => {
  const $ = s => document.querySelector(s);
  const modulo = $('#modulo'), numero = $('#persone'), giorno = $('#giorno'), ora = $('#ora');
  const detto = $('#detto'), tradotto = $('#tradotto'), avviso = $('#avviso'), nota = $('#nota-giorno');
  const voglie = [...modulo.querySelectorAll('[name=voglia]')];
  const [meno, piu] = modulo.querySelectorAll('[data-persone]');
  const MAX = 20;
  let quanti = 2;

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const data = () => { const [a, m, g] = giorno.value.split('-').map(Number); return new Date(a, m - 1, g, 12); };
  const scritta = l => new Intl.DateTimeFormat(l, { weekday: 'long', day: 'numeric', month: 'long' }).format(data());
  const manca = testo => { const s = document.createElement('span'); s.className = 'manca'; s.textContent = testo; return s; };

  function frase(l) {
    const it = l === 'it', v = voglie.filter(x => x.checked).map(x => x.value), nome = document.createElement('strong');
    nome.textContent = 'Binu';
    const scopo = v.includes('bere') ? (it ? ', solo per bere' : ', just for drinks')
      : v.length === 2 ? (it ? ', per taglieri e piatti della cucina' : ', for boards and dishes from the kitchen')
      : v[0] === 'taglieri' ? (it ? ', per un tagliere' : ', for a board')
      : v[0] === 'cucina' ? (it ? ', per mangiare i piatti della cucina' : ', to eat from the kitchen') : '';
    const persone = quanti === 1 ? (it ? 'una persona' : 'one person') : `${quanti} ${it ? 'persone' : 'people'}`;
    return [it ? 'Buonasera, chiamo per ' : 'Good evening, I’m calling for ', nome,
      it ? `: vorrei un tavolo per ${persone}, ` : `: I’d like a table for ${persone}, `,
      giorno.value ? scritta(it ? 'it-IT' : 'en-GB') : manca(it ? 'che giorno' : 'which day'), it ? ' alle ' : ' at ',
      ora.value || manca(it ? 'che ora' : 'what time'), `${scopo}.`];
  }
  function aggiorna() {
    numero.textContent = quanti;
    numero.style.setProperty('--liv', Math.min(1, .3 + quanti * .07).toFixed(2));
    meno.disabled = quanti === 1;
    piu.disabled = quanti === MAX;
    detto.replaceChildren(...frase('it'));
    tradotto.replaceChildren(...frase('en'));
    nota.textContent = giorno.value && data().getDay() === 0 ? Lingua.t('La domenica risultano chiusi: chiedete al telefono.') : '';
  }
  function errore(campo, testo) {
    [giorno, ora].forEach(c => { c.removeAttribute('aria-invalid'); });
    avviso.textContent = testo ? Lingua.t(testo) : '';
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  }

  [meno, piu].forEach(b => b.addEventListener('click', () => {
    quanti = Math.max(1, Math.min(MAX, quanti + Number(b.dataset.persone)));
    aggiorna();
  }));
  // «Solo bere» esclude il resto; taglieri e cucina stanno insieme.
  voglie.forEach(v => v.addEventListener('change', () => {
    if (v.checked) voglie.forEach(x => { if (x !== v && (v.value === 'bere' || x.value === 'bere')) x.checked = false; });
    aggiorna();
  }));
  [giorno, ora].forEach(c => c.addEventListener('change', () => { errore(); aggiorna(); }));
  $('#chiama').addEventListener('click', e => {
    const oggi = iso(new Date());
    const [campo, testo] = !giorno.value ? [giorno, 'Manca il giorno.'] : giorno.value < oggi ? [giorno, 'Scegliete un giorno da oggi in poi.'] : !ora.value ? [ora, 'Manca l’ora.'] : [];
    if (campo) e.preventDefault();
    errore(campo, testo);
  });
  modulo.addEventListener('submit', e => e.preventDefault());
  addEventListener('lingua', () => { errore(); aggiorna(); });
  addEventListener('pageshow', aggiorna);
  giorno.min = iso(new Date());
  aggiorna();
})();
