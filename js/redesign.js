/* =============================================================
   SPECIAL CAR USADOS — Rediseño: carrusel, testimonios, galería
   Se carga al final de index.html, después de supabase.js y client.js.
   ============================================================= */

/* ── TESTIMONIOS ─────────────────────────────────────────────
   Edita esta lista para cambiar los testimonios.
   - photo:  foto del cliente o de la entrega (ruta en assets/ o URL https)
   - avatar: (opcional) foto pequeña de la cara del cliente
   - video:  (opcional) enlace de YouTube (watch, youtu.be o shorts)
             o un archivo .mp4 (ruta en assets/ o URL https)
   Usa fotos y videos de clientes solo con su autorización.
   ──────────────────────────────────────────────────────────── */
var TESTIMONIOS = [
  { name:'Juan Ramírez',   role:'Comprador de vehículo usado', stars:5,
    text:'Compré mi carro en Special CAR y el proceso fue muy sencillo. Me aprobaron el crédito en 2 días y me entregaron el vehículo en perfectas condiciones.',
    photo:'assets/sede1-2.JPG', avatar:'', video:'' },
  { name:'María Pérez',    role:'Cliente taller mecánico', stars:4,
    text:'El taller mecánico es bueno. Muy profesionales, pude ver con su aplicación todo lo que le hicieron al carro y los precios son muy justos. Volvería sin dudarlo.',
    photo:'assets/talleres.jpg', avatar:'', video:'' },
  { name:'Claudia Gómez',  role:'Contrato transporte escolar', stars:5,
    text:'Contraté el servicio de transporte empresarial y estoy muy satisfecha. Conductores responsables, vehículos en buen estado y siempre puntuales.',
    photo:'assets/sede1-3.JPG', avatar:'', video:'' },
  { name:'Wilson Pantano', role:'Retoma de vehículo usado', stars:4,
    text:'Vendí mi vehículo de forma rápida, segura y con un precio justo. Me despreocupé totalmente de los trámites legales y el pago fue inmediato.',
    photo:'assets/sede2-3.JPG', avatar:'', video:'' }
];

function _ytId(url) {
  var m = String(url||'').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? m[1] : null;
}
function _localOrHttp(u) {
  u = String(u||'');
  if (/^https?:\/\//i.test(u)) return escapeHtml(u);
  if (/^assets\/[\w\-. /]+$/i.test(u)) return escapeHtml(u);
  return '';
}

function renderTestimonios() {
  var grid = document.getElementById('testGrid');
  if (!grid) return;
  grid.innerHTML = TESTIMONIOS.map(function(t, i) {
    var stars = Math.max(1, Math.min(5, parseInt(t.stars) || 5));
    var initials = String(t.name||'').split(/\s+/).map(function(w){ return w.charAt(0); }).join('').slice(0,2).toUpperCase();
    var photo = _localOrHttp(t.photo);
    var hasVideo = !!(_ytId(t.video) || _localOrHttp(t.video));
    return '<article class="test-card test-media">'
      + '<div class="test-photo">'
      +   (photo ? '<img src="' + photo + '" alt="' + escapeHtml(t.name) + '" loading="lazy"/>' : '')
      +   (hasVideo ? '<button class="test-play" onclick="openTestimonyVideo(' + i + ')" aria-label="Ver video de ' + escapeHtml(t.name) + '"><em>▶ Video</em><span></span></button>' : '')
      + '</div>'
      + '<div class="test-body">'
      +   '<div class="test-stars" aria-label="' + stars + ' de 5 estrellas">' + '★'.repeat(stars) + '<span style="opacity:.25">' + '★'.repeat(5-stars) + '</span></div>'
      +   '<p class="test-text">“' + escapeHtml(t.text) + '”</p>'
      +   '<div class="test-author"><div class="test-avatar">'
      +     (_localOrHttp(t.avatar) ? '<img src="' + _localOrHttp(t.avatar) + '" alt=""/>' : escapeHtml(initials))
      +   '</div><div><div class="test-name">' + escapeHtml(t.name) + '</div><div class="test-role">' + escapeHtml(t.role) + '</div></div></div>'
      + '</div></article>';
  }).join('');
}

function openTestimonyVideo(i) {
  var t = TESTIMONIOS[i]; if (!t) return;
  var ov = document.getElementById('videoOverlay'), box = document.getElementById('videoBox');
  if (!ov || !box) return;
  var yt = _ytId(t.video);
  if (yt) box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Testimonio de ' + escapeHtml(t.name) + '"></iframe>';
  else box.innerHTML = '<video src="' + _localOrHttp(t.video) + '" controls autoplay playsinline></video>';
  ov.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeTestimonyVideo() {
  var ov = document.getElementById('videoOverlay'), box = document.getElementById('videoBox');
  if (box) box.innerHTML = '';             // detiene la reproducción
  if (ov) ov.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── HERO: carrusel de fotos ─────────────────────────────── */
var _hero = { idx:0, timer:null, n:0 };
function heroGo(i) {
  var slides = document.querySelectorAll('#heroSlides .hero-slide');
  var dots   = document.querySelectorAll('#heroDots .hero-dot');
  _hero.n = slides.length; if (!_hero.n) return;
  _hero.idx = (i + _hero.n) % _hero.n;
  slides.forEach(function(s,k){
    s.classList.toggle('active', k===_hero.idx);
    if (k===_hero.idx && s.loading === 'lazy') s.loading = 'eager';
  });
  dots.forEach(function(d,k){ d.classList.toggle('active', k===_hero.idx); });
  // precarga la siguiente
  var next = slides[(_hero.idx+1) % _hero.n]; if (next && next.loading === 'lazy') next.loading = 'eager';
}
function heroMove(d) { heroGo(_hero.idx + d); heroRestart(); }
function heroRestart() {
  clearInterval(_hero.timer);
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  _hero.timer = setInterval(function(){ heroGo(_hero.idx + 1); }, 6000);
}
function initHero() {
  var slides = document.querySelectorAll('#heroSlides .hero-slide');
  var dots = document.getElementById('heroDots');
  if (!slides.length || !dots) return;
  dots.innerHTML = '';
  slides.forEach(function(_,k){
    var b = document.createElement('button');
    b.className = 'hero-dot'; b.setAttribute('aria-label','Foto ' + (k+1));
    b.onclick = function(){ heroGo(k); heroRestart(); };
    dots.appendChild(b);
  });
  heroGo(0); heroRestart();
  var hero = document.querySelector('.hero-photo');
  if (hero) {
    hero.addEventListener('mouseenter', function(){ clearInterval(_hero.timer); });
    hero.addEventListener('mouseleave', heroRestart);
    // deslizar con el dedo en celular
    var x0 = null;
    hero.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    hero.addEventListener('touchend', function(e){
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) heroMove(dx < 0 ? 1 : -1); x0 = null;
    });
  }
}

/* ── FICHA: miniaturas bajo la foto principal ────────────── */
(function(){
  if (typeof openGallery !== 'function') return;
  var _orig = openGallery;
  openGallery = function(urls, el) {
    _orig(urls, el);
    if (!el || el.id !== 'detailGallery') return;
    el.classList.remove('has-thumbs');
    var list = urls || [];
    if (list.length < 2) return;
    var strip = document.createElement('div');
    strip.className = 'g-thumbs';
    strip.innerHTML = list.map(function(src,i){
      return '<button class="g-thumb' + (i===0?' active':'') + '" onclick="goSlide(' + i + ')" aria-label="Foto ' + (i+1) + '">'
        + '<img src="' + safeUrl(src) + '" alt="" loading="lazy"/></button>';
    }).join('');
    el.appendChild(strip);
    el.classList.add('has-thumbs');
  };
  var _origGo = goSlide;
  goSlide = function(n) {
    _origGo(n);
    var th = document.querySelectorAll('#detailGallery .g-thumb');
    th.forEach(function(t,i){ t.classList.toggle('active', i===n); });
    if (th[n] && th[n].scrollIntoView) th[n].scrollIntoView({block:'nearest', inline:'center'});
  };
})();

/* Teclado: flechas para la galería, Esc para cerrar */
document.addEventListener('keydown', function(e){
  var vid = document.getElementById('videoOverlay');
  if (e.key === 'Escape' && vid && vid.classList.contains('open')) { closeTestimonyVideo(); return; }
  var dm = document.getElementById('detailModal');
  if (dm && dm.classList.contains('open')) {
    if (e.key === 'ArrowRight' && typeof changeSlide==='function') changeSlide(1);
    if (e.key === 'ArrowLeft'  && typeof changeSlide==='function') changeSlide(-1);
    if (e.key === 'Escape' && typeof closeDetail==='function') closeDetail();
  }
});

/* Ocultar botones flotantes mientras la ficha está abierta */
(function(){
  function wrap(name, on){
    if (typeof window[name] !== 'function') return;
    var f = window[name];
    window[name] = function(){ var r = f.apply(this, arguments); document.body.classList.toggle('sc-modal-open', on); return r; };
  }
  wrap('openDetail', true); wrap('closeDetail', false);
  wrap('openTestimonyVideo', true); wrap('closeTestimonyVideo', false);
})();

renderTestimonios();
initHero();
