(function(){
  /* Número de WhatsApp de Samira, con código de país y sin signos (ejemplo: 59171234567). */
  var WA_NUMBER = "";

  var gate = document.getElementById('gate');
  var env = document.getElementById('env');
  var bgm = document.getElementById('bgm');
  var musicBtn = document.getElementById('music');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var audioReady = false;

  document.body.classList.add('locked');

  /* Fotos: si el archivo existe cubre el marco; si no, queda el marco decorado. */
  Array.prototype.forEach.call(document.querySelectorAll('.frame img.photo'), function(img){
    function drop(){ if (img.parentNode) img.parentNode.removeChild(img); }
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0) drop();
  });

  var okAudio = function(){ audioReady = true; musicBtn.hidden = false; };
  bgm.addEventListener('loadedmetadata', okAudio); bgm.addEventListener('canplay', okAudio);
  if (bgm.readyState >= 1) okAudio();
  bgm.addEventListener('error', function(){ audioReady = false; musicBtn.hidden = true; });

  function setMusicState(){
    musicBtn.setAttribute('aria-label', bgm.paused ? 'Reproducir música' : 'Pausar música');
    musicBtn.style.opacity = bgm.paused ? '.6' : '1';
  }
  musicBtn.addEventListener('click', function(){
    if (bgm.paused) { bgm.play().catch(function(){}); } else { bgm.pause(); }
    setMusicState();
  });

  env.addEventListener('click', function(){
    if (gate.classList.contains('open')) return;
    gate.classList.add('open');
    if (audioReady) { bgm.play().then(setMusicState).catch(setMusicState); }
    setTimeout(function(){
      gate.classList.add('gone');
      document.body.classList.remove('locked');
      window.scrollTo(0,0);
    }, reduce ? 50 : 1700);
  });

  /* Cuenta regresiva: viernes 22 de enero de 2027, 17:00 (UTC-4) */
  var target = new Date('2027-01-22T17:00:00-04:00').getTime();
  var el = {d:document.getElementById('cd'),h:document.getElementById('ch'),m:document.getElementById('cm'),s:document.getElementById('cs')};
  function pad(n){ return n < 10 ? '0'+n : String(n); }
  function tick(){
    var diff = target - Date.now();
    if (diff <= 0) {
      document.getElementById('count').hidden = true;
      document.getElementById('countDone').hidden = false;
      return;
    }
    var s = Math.floor(diff/1000);
    el.d.textContent = Math.floor(s/86400);
    el.h.textContent = pad(Math.floor(s%86400/3600));
    el.m.textContent = pad(Math.floor(s%3600/60));
    el.s.textContent = pad(s%60);
  }
  tick(); setInterval(tick, 1000);

  /* Formulario de confirmación */
  var form = document.getElementById('rsvp');
  var result = document.getElementById('result');
  var preview = document.getElementById('msgPreview');
  var waLink = document.getElementById('waLink');
  var waNote = document.getElementById('waNote');
  var err = document.getElementById('err');
  var personasField = document.getElementById('personasField');
  /* Pases por invitado: 1 por defecto. Se puede cambiar en el enlace con ?pases=2 */
  var PASES = 1;
  try { var qp = parseInt(new URLSearchParams(location.search).get('pases'), 10); if (qp >= 1 && qp <= 10) PASES = qp; } catch (e) {}
  document.getElementById('paseN').textContent = PASES;
  document.getElementById('paseC').textContent = PASES;
  /* Nombre opcional en el enlace: ?invitado=Nombre+Apellido */
  try {
    var inv = (new URLSearchParams(location.search).get('invitado') || '').trim().slice(0, 40);
    if (inv) { var pg = document.getElementById('paseG'); pg.textContent = inv; pg.hidden = false; form.nombre.value = inv; }
  } catch (e) {}
  var lastMessage = '';

  form.addEventListener('change', function(){
    personasField.hidden = form.asiste.value === 'no';
  });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var nombre = form.nombre.value.trim();
    if (!nombre) { err.textContent = 'Escribe tu nombre para continuar.'; form.nombre.focus(); return; }
    err.textContent = '';
    var asiste = form.asiste.value === 'si';
    var n = PASES;
    var msg = 'Hola Samira, soy ' + nombre + '. ';
    msg += asiste
      ? 'Confirmo mi asistencia a tus XV años (viernes 22 de enero, 17:00, Salón Pandora) con ' + n + (n === 1 ? ' persona.' : ' personas.')
      : 'Lamentablemente no podré acompañarte en tus XV años, pero te mando un abrazo grande.';
    var extra = form.mensaje.value.trim();
    if (extra) msg += ' ' + extra;
    lastMessage = msg;
    preview.textContent = msg;

    if (WA_NUMBER) {
      waLink.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
      waLink.hidden = false;
      waNote.textContent = '';
    } else {
      waLink.hidden = true;
      waNote.textContent = 'Copia el mensaje y envíaselo a Samira por WhatsApp.';
    }
    form.hidden = true;
    result.hidden = false;
    result.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'});
  });

  document.getElementById('again').addEventListener('click', function(){
    result.hidden = true; form.hidden = false; form.nombre.focus();
  });

  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    function done(ok){
      copyBtn.textContent = ok ? 'Copiado' : 'Selecciona y copia el texto';
      if (!ok) { var r = document.createRange(); r.selectNodeContents(preview); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
      setTimeout(function(){ copyBtn.textContent = 'Copiar mensaje'; }, 2200);
    }
    try {
      navigator.clipboard.writeText(lastMessage).then(function(){ done(true); }, function(){ done(false); });
    } catch (x) { done(false); }
  });

  /* Fondo: burbujas y destellos (optimizado: 30fps, sprites precalculados, pausa fuera de vista) */
  var c = document.getElementById('sea'), g = c.getContext('2d');
  var fxc = document.getElementById('fx'), fg = fxc.getContext('2d');
  var W, H, bubbles = [], sparks = [], bursts = [], trails = [], running = true, last = 0, fxDirty = false;
  var small = Math.min(innerWidth, innerHeight) < 700;
  var tints = ['190,228,255','255,210,245','200,255,240','215,205,255'];
  function mk(sz, fn){ var s = document.createElement('canvas'); s.width = s.height = sz; fn(s.getContext('2d'), sz); return s; }
  var sprite = mk(64, function(x, n){
    var r = x.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.12,'rgba(225,246,255,.85)'); r.addColorStop(.4,'rgba(150,215,255,.18)'); r.addColorStop(1,'rgba(150,215,255,0)');
    x.fillStyle = r; x.fillRect(0,0,n,n);
    var hz = x.createLinearGradient(0,0,n,0); hz.addColorStop(0,'rgba(255,255,255,0)'); hz.addColorStop(.5,'rgba(255,255,255,.95)'); hz.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle = hz; x.fillRect(0,31,n,2);
    var vt = x.createLinearGradient(0,0,0,n); vt.addColorStop(0,'rgba(255,255,255,0)'); vt.addColorStop(.5,'rgba(255,255,255,.95)'); vt.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle = vt; x.fillRect(31,0,2,n);
  });
  var bubSprites = tints.map(function(t){
    return mk(64, function(x, n){
      var gr = x.createRadialGradient(24,22,3,32,32,30);
      gr.addColorStop(0,'rgba(255,255,255,.35)'); gr.addColorStop(1,'rgba('+t+',.07)');
      x.fillStyle = gr; x.beginPath(); x.arc(32,32,29,0,6.283); x.fill();
      x.strokeStyle = 'rgba('+t+',.6)'; x.lineWidth = 2; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(32,32,19,3.6,4.5); x.stroke();
    });
  });
  function size(){
    W = innerWidth; H = innerHeight;
    c.width = fxc.width = W; c.height = fxc.height = H;
  }
  function curveA(u){ return [W*(.86 - .55*u + .1*Math.sin(u*7)), H*(.18 + .72*u)]; }
  function curveB(u){ return [W*(.1 + .62*u + .1*Math.sin(u*6+1)), H*(.9 - .55*u)]; }
  function seed(){
    bubbles = []; sparks = []; trails = [];
    var nb = small ? 10 : 18, ns = small ? 16 : 28, nt = small ? 14 : 24, i, k;
    for (i=0;i<nb;i++) bubbles.push({x:Math.random()*W,y:Math.random()*H,r:3+Math.random()*10,v:.2+Math.random()*.55,ph:Math.random()*6.28,s:bubSprites[i%4]});
    for (i=0;i<ns;i++) sparks.push({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.3,ph:Math.random()*6.28,sp:.6+Math.random()*1.6,star:Math.random()<.3,sz:10+Math.random()*14});
    for (k=0;k<2;k++) for (i=0;i<nt;i++) trails.push({f:k?curveB:curveA,u:Math.random(),sp:.012+Math.random()*.03,off:(Math.random()-.5)*34,r:.6+Math.random()*1.5,ph:Math.random()*6.28});
  }
  function glint(ctx,x,y,r,a){ ctx.globalAlpha = a; ctx.drawImage(sprite, x-r, y-r, r*2, r*2); }
  function frame(t){
    if (!running) return;
    requestAnimationFrame(frame);
    if (t - last < 41) return;
    last = t;
    var k = t/1000, i, b, s, p;
    g.clearRect(0,0,W,H);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = '#d8f2ff';
    for (i=0;i<trails.length;i++){ p = trails[i];
      var u = (p.u + p.sp*k) % 1;
      var a0 = p.f(u), a1 = p.f(Math.min(u+.01,1)), dx = a1[0]-a0[0], dy = a1[1]-a0[1], l = Math.sqrt(dx*dx+dy*dy)||1;
      var px = a0[0] - dy/l*p.off, py = a0[1] + dx/l*p.off;
      var al = Math.sin(u*Math.PI) * (.25 + .75*Math.abs(Math.sin(k*2 + p.ph)));
      if (p.r > 1.2) glint(g, px, py, 7, al*.7);
      else { g.globalAlpha = al*.9; g.fillRect(px-p.r, py-p.r, p.r*2, p.r*2); }
    }
    for (i=0;i<sparks.length;i++){ s = sparks[i];
      var a = .2 + .8*Math.abs(Math.sin(k*s.sp + s.ph));
      if (s.star) glint(g, s.x, s.y, s.sz*(.5+.5*a), a);
      else { g.globalAlpha = a; g.fillRect(s.x-s.r, s.y-s.r, s.r*2, s.r*2); }
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (i=0;i<bubbles.length;i++){ b = bubbles[i];
      b.y -= b.v*2; b.x += Math.sin(k + b.ph)*.5;
      if (b.y < -20) { b.y = H + 20; b.x = Math.random()*W; }
      g.drawImage(b.s, b.x-b.r, b.y-b.r, b.r*2, b.r*2);
    }
    if (bursts.length || fxDirty){
      fg.clearRect(0,0,W,H); fg.globalCompositeOperation = 'lighter'; fxDirty = bursts.length > 0;
      for (i=bursts.length-1;i>=0;i--){ var q = bursts[i];
        q.life -= .03; if (q.life <= 0) { bursts.splice(i,1); continue; }
        q.x += q.vx*2; q.y += q.vy*2; q.vy += .1;
        glint(fg, q.x, q.y, q.r*q.life + 4, Math.max(q.life,0));
      }
      fg.globalAlpha = 1;
    }
  }
  function start(){ if (reduce || running === true) return; running = true; requestAnimationFrame(frame); }
  function stop(){ running = false; }
  document.addEventListener('visibilitychange', function(){ if (document.hidden) stop(); else start(); });
  addEventListener('pointerdown', function(e){
    if (reduce || !running) return;
    for (var i=0;i<10;i++){
      var ang = Math.random()*6.283, sp = 1+Math.random()*3;
      bursts.push({x:e.clientX,y:e.clientY,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-1.2,r:7+Math.random()*9,life:1});
    }
    fxDirty = true;
  }, {passive:true});
  var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ small = Math.min(innerWidth, innerHeight) < 700; size(); seed(); }, 250); });
  /* Rayos de luz: se dibujan una sola vez como imagen (en vez de un degradado animado) */
  (function(){
    var sh = document.querySelector('.shafts'); if (!sh) return;
    var s = document.createElement('canvas'); s.width = 240; s.height = 480; var x = s.getContext('2d');
    var beams = [[.05,.14,.1],[.22,.3,.07],[.4,.5,.12],[.62,.7,.07],[.8,.92,.1]];
    beams.forEach(function(b){
      var gr = x.createLinearGradient(0,0,0,480); gr.addColorStop(0,'rgba(190,235,255,'+(b[2]*1.6)+')'); gr.addColorStop(.8,'rgba(150,215,255,0)');
      x.fillStyle = gr; x.beginPath(); x.moveTo(b[0]*240,0); x.lineTo(b[1]*240,0); x.lineTo((b[1]+.14)*240,480); x.lineTo((b[0]+.02)*240,480); x.closePath(); x.fill();
    });
    sh.style.backgroundImage = 'url(' + s.toDataURL('image/png') + ')';
  })();
  size(); seed();
  if (reduce) { frame(40); running = false; } else { requestAnimationFrame(frame); }

  /* Pausa las animaciones CSS de lo que no se ve */
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle('offscreen', !e.isIntersecting); }); }, {rootMargin:'120px 0px'});
    document.querySelectorAll('header.hero, main section, section.wrap, footer').forEach(function(n){ io.observe(n); });
  }
})();