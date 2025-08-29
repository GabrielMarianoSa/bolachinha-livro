/* ========= Conteúdo das páginas ========= */
const PAGES = [
  { title: "Cap. 1 — O chapéu sumiu! (pág. 1)", img: "assets/cap1-img1.png", alt: "Bolachinha surpreso na porta da casinha", text: "Era manhã na Floresta Mágica. O sol brilhava dourado e os passarinhos cantavam. Bolachinha Feliz espreguiçou-se… e levou as mãos à cabeça.", interactive: true },
  { title: "Cap. 1 — O chapéu sumiu! (pág. 2)", img: "assets/cap1-img2.png", alt: "Amigos chegando e trilha de farelos", text: "“Ué… cadê meu chapéu laranja mágico?” Procuraram por toda parte, nada! Ele chamou os amigos: Melodia, Pipoca, Tico e o pet Cookie." },

  { title: "Cap. 2 — Floresta das Risadas (pág. 3)", img: "assets/cap2-img1.png", alt: "Portal de árvores sorridentes", text: "Na entrada, árvores com rostinhos sorridentes bloquearam o caminho e disseram: “Só passa quem nos fizer rir!”", interactive: true },
  { title: "Cap. 2 — Floresta das Risadas (pág. 4)", img: "assets/cap2-img2.png", alt: "Tentativas engraçadas e Tico caindo", text: "Melodia tocou, Pipoca fez caretas… nada. Tico tropeçou e caiu de pernas pro ar. As árvores riram tanto que abriram o portão mágico!" },

  { title: "Cap. 3 — Rio Gelatinoso (pág. 5)", img: "assets/cap3-img1.png", alt: "Rio de gelatina colorida", text: "Do outro lado, um rio feito de gelatina brilhava como arco-íris. Tico tentou atravessar e ficou preso até o joelho!" },
  { title: "Cap. 3 — Rio Gelatinoso (pág. 6)", img: "assets/cap3-img2.png", alt: "Notas musicais e ponte de gelatina", text: "Notas musicais flutuavam no ar. Melodia tocou a sequência certa e a gelatina virou uma ponte colorida. Todos atravessaram felizes.", interactive: true },

  { title: "Cap. 4 — Vila dos Brinquedos (pág. 7)", img: "assets/cap4-img1.png", alt: "Vila feita de brinquedos", text: "Chegaram a uma vila mágica: cavalinhos, blocos e bonecos vivos. Um urso de pelúcia gigante apareceu com um chapéu de mágico." },
  { title: "Cap. 4 — Vila dos Brinquedos (pág. 8)", img: "assets/cap4-img2.png", alt: "Urso com 3 caixas, resposta da Pipoca", text: "“Resolva a charada!” — disse o urso, mostrando três caixas. Pipoca respondeu: “É um biscoito!” A caixa amarela revelou a chave mágica." },

  { title: "Cap. 5 — Fábrica de Biscoitos (pág. 9)", img: "assets/cap5-img1.png", alt: "Chegada à fábrica de biscoitos", text: "A estrada levou à Fábrica de Biscoitos. Chaminés soltavam fumaça doce em forma de corações. O cheirinho era delicioso!" },
  { title: "Cap. 5 — Fábrica de Biscoitos (pág. 10)", img: "assets/cap5-img2.png", alt: "Chapéu preso e festa com biscoitos", text: "O chapéu do Bolachinha estava preso numa máquina. Cookie puxou a alavanca, tudo parou e eles festejaram com biscoitos mágicos voando pelo ar!", interactive: true },

  { title: "O que aprendemos hoje?", img: "assets/valores.png", alt: "Ícones de amizade, compartilhar, criatividade e alegria", text: "Amizade 🤝 • Compartilhar 🍪 • Criatividade 🎨 • Alegria 😄. Obrigado por ler! Créditos na próxima página." },
  { title: "Créditos & Próximas aventuras", img: "assets/creditos.png", alt: "Agradecimentos e teaser", text: "Em breve: novas aventuras do Bolachinha Feliz e sua turma! 🌈🍪" },
];

/* ========= Elementos ========= */
const bookEl = document.getElementById('book');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnRestart = document.getElementById('btnRestart');
const btnNarrate = document.getElementById('btnNarrate');
const toggleSound = document.getElementById('toggleSound');
const toggleNarration = document.getElementById('toggleNarration');
const toggleReading = document.getElementById('toggleReading');
const lottieStarsEl = document.getElementById('lottieStars');

/* ========= Render ========= */
function renderPages() {
  bookEl.innerHTML = "";
  PAGES.forEach((pg, i) => {
    const side = i % 2 === 0 ? "left" : "right";
    const section = document.createElement('section');
    section.className = `page ${side}`;
    section.dataset.index = String(i);

    section.innerHTML = `
      <div class="content">
        <h2>${pg.title}</h2>
        <div class="imgbox" data-interactive="${!!pg.interactive}">
          ${pg.img
            ? `<img src="${pg.img}" alt="${pg.alt || ''}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'placeholder',textContent:'Imagem em ${pg.img} não encontrada'}))">`
            : `<div class="placeholder">(Espaço para imagem)</div>`}
        </div>
        <p>${pg.text}</p>
      </div>
    `;
    bookEl.appendChild(section);
  });

  // z-index
  const stack = Array.from(document.querySelectorAll('.page'));
  stack.forEach((pg, i) => pg.style.zIndex = String(stack.length - i));

  // clique nas imagens interativas
  document.querySelectorAll('.imgbox[data-interactive="true"]').forEach(box => {
    box.style.cursor = 'pointer';
    box.addEventListener('click', () => {
      playClick();
      playStars();
      popConfettiSmall();
      try { if (soundEnabled && cheerSound) cheerSound.play(); } catch (e) {}
    });
  });
}
renderPages();

/* ========= Estado ========= */
const pages = () => Array.from(document.querySelectorAll('.page'));
let currentIndex = Number(localStorage.getItem('bf_currentIndex') || 0);
let soundEnabled = true;
let narrationEnabled = true;

/* ========= Sons (Howler) ========= */
let flipSound, clickSound, cheerSound;
const notes = {};

// debug de áudio
function attachHowlerDebug(h) {
  if (!h) return;
  h.on('loaderror', (id, err) => console.warn('[AUDIO loaderror]', err));
  h.on('playerror', (id, err) => console.warn('[AUDIO playerror]', err));
}

window.addEventListener('load', () => {
  try {
    flipSound  = new Howl({ src: ['assets/page-flip.mp3', 'assets/page-flip.MP3'], volume: 0.45 });
    clickSound = new Howl({ src: ['assets/click.mp3',     'assets/click.MP3'],     volume: 0.35 });
    attachHowlerDebug(flipSound); attachHowlerDebug(clickSound);
  } catch (e) { console.warn('Howler (flip/click) falhou:', e); }

  try {
    notes.do = new Howl({ src: ['assets/notes/do.mp3'], volume: 0.6 });
    notes.re = new Howl({ src: ['assets/notes/re.mp3'], volume: 0.6 });
    notes.mi = new Howl({ src: ['assets/notes/mi.mp3'], volume: 0.6 });
    notes.fa = new Howl({ src: ['assets/notes/fa.mp3'], volume: 0.6 });
    attachHowlerDebug(notes.do); attachHowlerDebug(notes.re);
    attachHowlerDebug(notes.mi); attachHowlerDebug(notes.fa);
  } catch (e) { console.warn('Howler (notes) falhou:', e); }

  try {
    cheerSound = new Howl({ src: ['assets/sfx/yeah.mp3'], volume: 0.6 });
    attachHowlerDebug(cheerSound);
  } catch (e) { console.warn('Howler (sfx) falhou:', e); }

  // preferências
  const savedRead = localStorage.getItem('bf_readingMode') === '1';
  toggleReading.checked = savedRead;
  document.body.classList.toggle('reading-mode', savedRead);

  const savedNarr = localStorage.getItem('bf_narration');
  narrationEnabled = savedNarr === null ? true : savedNarr === '1';
  toggleNarration.checked = narrationEnabled;

  loadLottieOnce();
});

/* ========= Desbloqueio de áudio (1º gesto do usuário) ========= */
let audioUnlocked = false;
function unlockAudioOnce() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  try {
    if (clickSound) {
      clickSound.mute(true);
      clickSound.play();
      clickSound.once('play', () => {
        clickSound.stop();
        clickSound.mute(false);
        console.log('[AUDIO] desbloqueado');
      });
    }
  } catch (e) {
    console.warn('Falha ao desbloquear áudio:', e);
  }
}
window.addEventListener('pointerdown', unlockAudioOnce, { once: true, passive: true });
window.addEventListener('keydown',      unlockAudioOnce, { once: true });

/* ========= Funções de som ========= */
function playFlip() { if (soundEnabled && flipSound) flipSound.play(); }
function playClick() { if (soundEnabled && clickSound) clickSound.play(); }
function playNote(name) {
  if (!soundEnabled) return;
  const howl = notes[name];
  if (howl) howl.play();
}

/* ========= Narrador ========= */
function speak(text) {
  try {
    window.speechSynthesis.cancel();
    if (!narrationEnabled) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR'; u.rate = 1; u.pitch = 1;
    speechSynthesis.speak(u);
  } catch (e) { console.warn('Narração não suportada.', e); }
}
function narrateCurrentPage() {
  if (!narrationEnabled) return;
  const all = pages();
  const pg = all[Math.min(currentIndex, all.length - 1)];
  if (!pg) return;
  const title = pg.querySelector('h2')?.textContent || '';
  const text = pg.querySelector('p')?.textContent || '';
  speak(`${title}. ${text}`);
}

/* ========= Lottie (só estrelas) ========= */
let lottieStars;
function loadLottieOnce() {
  if (!window.lottie) return;
  if (!lottieStars) {
    lottieStars = lottie.loadAnimation({
      container: lottieStarsEl,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: 'assets/lottie/stars.json'
    });
  }
}
function playStars() {
  if (!lottieStars) return;
  lottieStarsEl.classList.add('active');
  lottieStars.goToAndPlay(0, true);
  lottieStars.addEventListener('complete', () => lottieStarsEl.classList.remove('active'), { once: true });
}

/* ========= Confete ========= */
function celebrate() {
  if (typeof confetti === 'function') {
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
  }
  playStars();
  try { if (cheerSound && soundEnabled) cheerSound.play(); } catch (e) {}
}
function popConfettiSmall(){
  if (typeof confetti === 'function') {
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
  }
}

/* ========= View / Navegação ========= */
function updateView() {
  const all = pages();
  all.forEach((pg, i) => pg.classList.toggle('flipped', i < currentIndex));
  btnPrev.disabled = currentIndex === 0;
  btnNext.disabled = currentIndex >= all.length;
  if (currentIndex === all.length) celebrate();
  localStorage.setItem('bf_currentIndex', String(currentIndex));
}
function nextPage(){ if (currentIndex < pages().length){ currentIndex++; updateView(); playFlip(); } }
function prevPage(){ if (currentIndex > 0){ currentIndex--; updateView(); playFlip(); } }
function restart(){ currentIndex = 0; updateView(); playClick(); }

/* ========= Eventos ========= */
btnNext.addEventListener('click', nextPage);
btnPrev.addEventListener('click', prevPage);
btnRestart.addEventListener('click', restart);
btnNarrate.addEventListener('click', () => { playClick(); narrateCurrentPage(); });

toggleSound.addEventListener('change', e => { soundEnabled = e.target.checked; });

toggleNarration.addEventListener('change', (e) => {
  narrationEnabled = e.target.checked;
  localStorage.setItem('bf_narration', narrationEnabled ? '1' : '0');
  if (!narrationEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  btnNarrate.toggleAttribute('disabled', !narrationEnabled);
});

/* Modo leitura */
toggleReading.addEventListener('change', (e) => {
  const on = e.target.checked;
  document.body.classList.toggle('reading-mode', on);
  localStorage.setItem('bf_readingMode', on ? '1' : '0');
});

/* Teclado */
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') nextPage();
  if (e.key === 'ArrowLeft') prevPage();
  if (e.key === 'Home') restart();
  if (e.key.toLowerCase() === 'n') narrateCurrentPage();
  if (e.key === '1') playNote('do');
  if (e.key === '2') playNote('re');
  if (e.key === '3') playNote('mi');
  if (e.key === '4') playNote('fa');
});

/* Gestos touch */
let startX = null;
document.querySelector('.stage').addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
}, { passive: true });
document.querySelector('.stage').addEventListener('touchend', (e) => {
  if (startX === null) return;
  const endX = e.changedTouches[0].clientX;
  const dx = endX - startX;
  const threshold = 40;
  if (dx < -threshold) nextPage();
  if (dx > threshold) prevPage();
  startX = null;
}, { passive: true });

/* Música — botões */
document.querySelectorAll('.key').forEach(btn => {
  btn.addEventListener('click', () => playNote(btn.dataset.note));
});

/* GSAP */
window.addEventListener('load', () => {
  if (window.gsap) {
    gsap.to('.brand .logo', { y: 0, opacity: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' });
    gsap.to('.brand .title', { y: 0, opacity: 1, duration: 0.7, delay: 0.1, ease: 'back.out(1.7)' });

    document.querySelectorAll('.btn, .key').forEach(btn => {
      btn.addEventListener('mouseenter', () => gsap.to(btn, { scale: 1.05, duration: 0.15 }));
      btn.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1.00, duration: 0.15 }));
    });
  }
  updateView();
});
