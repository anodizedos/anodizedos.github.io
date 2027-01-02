(function () {
  var doc = document, root = doc.documentElement, $ = function (q) { return doc.querySelector(q) }, all = function (q) { return [].slice.call(doc.querySelectorAll(q)) };
  function get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function put(k, v) { try { localStorage.setItem(k, v) } catch (e) { } }

  // light or dark: the same switch as in the bar of the system
  function look(v) { root.dataset.look = v; if (toneel) beeld() }
  $('#look').onclick = function () { var v = root.dataset.look === 'dark' ? 'light' : 'dark'; put('look', v); look(v) };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) { if (!get('look')) look(e.matches ? 'dark' : 'light') });

  // the links of the page, behind a button on the phone
  var menu = $('#menu'), pagina = $('#pagina');
  function klap(o) { menu.setAttribute('aria-expanded', o); pagina.classList.toggle('open', o) }
  menu.onclick = function () { klap(menu.getAttribute('aria-expanded') !== 'true') };
  pagina.onclick = function (e) { if (e.target.closest('a')) klap(false) };
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pagina.classList.contains('open')) { klap(false); menu.focus() } });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.balk')) klap(false) });

  // language: the choice is remembered; a first visit to the front page follows the browser
  var taal = $('#taal');
  function ga(l) { location.href = R + (l === 'en' ? '' : l + '/') + B + (location.protocol === 'file:' ? 'index.html' : '') + location.hash }
  taal.onchange = function () { put('taal', taal.value); ga(taal.value) };
  if (L === 'en' && !get('taal') && !location.hash) { var w = (navigator.language || 'en').slice(0, 2); put('taal', 'en'); if (w !== 'en' && taal.querySelector('[value="' + w + '"]')) { put('taal', w); ga(w) } }

  // the page with the versions has only the bar and text
  var toneel = $('.toneel'); if (!toneel) return;

  // the machine: which part, how close. Points are fractions of the photo
  var machine = $('.machine'), stop = 'start', kleur = get('kleur') || 'copper';
  var P = { start: [.5, .507, 0], cpu: [.56, .60, 1.28], gpu: [.70, .40, 2.3], fan: [.235, .415, 2.1], disk: [.31, .262, 1.95] };
  function plaats() {
    var smal = innerWidth <= 860, W = toneel.clientWidth, H = toneel.clientHeight - (smal ? 30 : 0), w = Math.min(W * (smal ? .8 : .9), H * (smal ? 1.02 : .92) / 1.05), h = w * 1532 / 1280, p = P[stop], s = p[2] || 1;
    if (p[2]) s = Math.max(s, smal ? s : W / w * (s > 1.5 ? 1.06 : .9));
    var x = W / 2 - p[0] * w * s, y = H / 2 - p[1] * h * s;
    // on a small screen: the whole case in the middle when it fits, otherwise no empty strip beside it (the case is 3% to 97% of the photo)
    if (smal) { var b = w * s; x = b * .94 <= W ? (W - b) / 2 : Math.min(-.03 * b, Math.max(W - .97 * b, x)) }
    machine.style.setProperty('--w', w + 'px'); machine.style.setProperty('--x', x + 'px'); machine.style.setProperty('--y', y + 'px'); machine.style.setProperty('--s', s);
  }
  function verf() {
    var n = stop === 'start' || stop === 'cpu' ? 'cpu-' + (stop === 'cpu' ? 'copper' : kleur) : stop;
    all('.laag').forEach(function (i) { var a = i.dataset.laag === n; if (a && !i.src) i.src = i.dataset.src; i.classList.toggle('aan', a) });
    all('.staal').forEach(function (b) { b.setAttribute('aria-pressed', b.value === kleur) });
  }
  function naar(s) { if (s === stop) return; stop = s; toneel.dataset.stop = s; plaats(); verf() }
  toneel.classList.add('stil'); plaats();
  requestAnimationFrame(function () { requestAnimationFrame(function () { toneel.classList.remove('stil') }) });
  setTimeout(verf, 450); setTimeout(function () { all('.laag').forEach(function (i) { if (!i.src) i.src = i.dataset.src }) }, 2600);
  addEventListener('resize', function () { toneel.classList.add('stil'); plaats(); requestAnimationFrame(function () { toneel.classList.remove('stil') }) });
  var kijk, mq = matchMedia('(max-width:860px)');
  function volg() {   // again when a tablet is turned
    if (kijk) kijk.disconnect();
    kijk = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) naar(e.target.dataset.stop) }) }, { rootMargin: mq.matches ? '-72% 0px -27% 0px' : '-50% 0px -49% 0px' });
    all('.verhaal article').forEach(function (a) { kijk.observe(a) });
  }
  volg(); if (mq.addEventListener) mq.addEventListener('change', volg);
  all('.staal').forEach(function (b) { b.onclick = function () { kleur = b.value; put('kleur', kleur); verf() } });

  // the desktop: one screen, the dock chooses what is on it
  var knoppen = all('.dok button'), nu = knoppen[0].value;
  function beeld() {
    var d = root.dataset.look === 'dark', set = all('#beeld img[data-s="' + nu + '"]'), k = set.filter(function (i) { return i.dataset.look === (d ? 'dark' : 'light') })[0] || set[0];
    all('#beeld img').forEach(function (i) { if (i === k) { if (!i.src) i.src = i.dataset.src; (i.decode ? i.decode().catch(function () { }) : Promise.resolve()).then(function () { i.classList.toggle('aan', i.dataset.s === nu) }) } else i.classList.remove('aan') });
    knoppen.forEach(function (b) { var a = b.value === nu; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1 }); all('#uitleg p').forEach(function (p) { p.hidden = p.dataset.s !== nu });
  }
  knoppen.forEach(function (b, i) {
    b.onclick = function () { nu = b.value; beeld() };
    b.onkeydown = function (e) { var r = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (r) { var n = knoppen[(i + r + knoppen.length) % knoppen.length]; n.focus(); n.click(); e.preventDefault() } };
  });
  beeld();

  // will it run: only what MODELS.md says. Mark on a Mac or card: 1 = seen in the Dual Core, 2 = seen in the Quad (half speed), 3 = seen by another owner, in a Quad at full speed, 4 = seen by another owner, in a dual 2.0 of 2003
  var AGP = ['r9600', 'r9800', 'x800', 'x850', 'gf6800', 'fx5200', 'ander'], PCIE = ['x1900', 'hd5770', 'gf6600le', 'gf6600', 'gf7800', 'fx4500', 'ander'];
  var M = { dc20: ['dualcore', PCIE, 1], dc23: ['dualcore', PCIE], quad: ['quad', PCIE, 2], dual: ['dualproc', AGP, 4], single: ['single', AGP], imac04: ['single', ['fx5200i']], imac05: ['single', ['r9600i']], isight: ['single', ['x600i']], xserve: ['', ['r7000', 'ander']], g4: ['', []] };
  var K = { x1900: ['Radeon X1900', 'ati', 'x1900', 'x1900', 1], hd5770: ['Radeon HD 5770', 'ati', 'hd5770', 'hd5770', 1], gf6600le: ['GeForce 6600 LE', 'nvidia', '6600', '6600le', 1], gf6600: ['GeForce 6600', 'nvidia', '6600', '6600', 2], gf7800: ['GeForce 7800 GT', 'nvidia', '7800', '7800'], fx4500: ['Quadro FX 4500', 'nvidia', 'fx4500', 'fx4500', 3],
    r9600: ['Radeon 9600', 'ati', '9600', '9600', 4], r9800: ['Radeon 9800', 'ati', '9800', '9800'], x800: ['Radeon X800 XT', 'ati', 'x800', '9600'], x850: ['Radeon X850 XT', 'ati', 'x800', '9800'], gf6800: ['GeForce 6800', 'nvidia', '6800', '6800'], fx5200: ['GeForce FX 5200 Ultra', 'nvidia', 'fx5200', 'fx'],
    fx5200i: ['GeForce FX 5200 Ultra', 'nvidia', 'fx5200', 'fx'], r9600i: ['Radeon 9600', 'ati', '9600', 'imac05'], x600i: ['Radeon X600', 'ati', '9600', 'isight'], r7000: ['Radeon 7000', 'ati', '', 'xserve'], ander: ['', 'grijs', '', 'ander'] };
  var macK = $('#kies-mac'), kaartK = $('#kies-kaart'), keuze = $('#mac'), weg = get('figuren') === 'weg', knopF = $('#figuren');
  function duo(img, n) { if (n && !weg) { img.src = R + 'img/team/' + n + '.webp'; img.hidden = false } else { img.hidden = true; img.removeAttribute('src') } }
  function kaarten() { var l = M[macK.value][1]; kaartK.innerHTML = ''; l.forEach(function (c) { var o = doc.createElement('option'); o.value = c; o.textContent = K[c][0] || T.ander; kaartK.appendChild(o) }); $('#met').hidden = !l.length }
  function antwoord() {
    var m = M[macK.value], c = K[kaartK.value], nee = !m[1].length, o = nee ? 'nee' : m[2] && c[4] ? (m[2] === 2 && c[4] === 3 || m[2] === 4 && c[4] === 4 ? 'lezer' : m[2] !== c[4] ? 'beide' : m[2] === 1 ? 'ja' : 'half') : c[4] ? 'kaart' : m[2] ? 'mac' : 'misschien';
    $('#oordeel').textContent = T['o_' + o]; $('#toelichting').innerHTML = (nee ? T.u_g4 : T['u_' + c[3]]) + (macK.value === 'quad' ? ' ' + T.u_quad : '') + (o === 'ja' || o === 'half' || nee ? '' : ' ' + T.u_meld);
    keuze.dataset.merk = nee ? 'nee' : c[1]; var a = m[0], b = nee ? '' : c[2]; duo($('#duo1'), a); duo($('#duo2'), b); $('#duo').classList.toggle('alleen', !!a !== !!b); $('#duo').hidden = weg || (!a && !b); knopF.textContent = weg ? knopF.dataset.terug : knopF.dataset.weg; knopF.hidden = !a && !b;
  }
  macK.onchange = function () { kaarten(); antwoord() }; kaartK.onchange = antwoord; knopF.onclick = function () { weg = !weg; put('figuren', weg ? 'weg' : 'aan'); antwoord() };
  kaarten(); antwoord();
})();
