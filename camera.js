// Câmera com grade e foto anterior transparente, para repetir a mesma posição
let cam = null;

async function abrirCamera(angulo, dia) {
  fecharCamera();
  const anteriores = (await listaFotos()).filter(x => x.angulo === angulo);
  const perto = anteriores.filter(x => x.data < dia).at(-1) || anteriores.at(-1), guia = perto && { ...perto, img: await fotoInteira(perto.id) };
  const el = document.createElement('div');
  el.id = 'camera';
  el.innerHTML = `<div class="cam-topo"><button class="redondo" data-cam="fechar" aria-label="Fechar">${icone('fechar')}</button>
      <b>${ANGULOS[angulo]}</b><button class="redondo" data-cam="virar" aria-label="Virar câmera">${icone('virar')}</button></div>
    <div class="visor"><video autoplay playsinline muted></video>
      ${guia ? `<img class="guia" src="${guia.img}" alt="">` : ''}
      <div class="linhas"></div><div class="contagem"></div><p class="aviso">Abrindo a câmera…</p></div>
    <div class="cam-opcoes"><button class="mini marcado" data-cam="grade">${icone('grade')} Grade</button>
      ${guia ? `<button class="mini marcado" data-cam="guia">Foto de ${br(guia.data)}</button>` : ''}
      <button class="mini" data-cam="tempo">${icone('relogio')} <span>Timer desligado</span></button></div>
    <div class="cam-base"><label class="mini botao">${icone('imagem')} Galeria<input type="file" accept="image/*" data-ang="${angulo}" data-dia="${dia}" hidden></label>
      <button class="disparo" data-cam="tirar" aria-label="Tirar foto" disabled></button><span></span></div>`;
  document.body.append(el);
  cam = { el, angulo, dia, frente: false, espera: 0, stream: null, relogio: null };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-cam]');
    if (b) comandos[b.dataset.cam](b);
  });
  ligar();
}

async function ligar() {
  const atual = cam, video = atual.el.querySelector('video'), aviso = atual.el.querySelector('.aviso');
  const disparo = atual.el.querySelector('.disparo'), pedido = atual.pedido = (atual.pedido || 0) + 1;
  atual.stream?.getTracks().forEach(t => t.stop());
  disparo.disabled = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { facingMode: atual.frente ? 'user' : 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (cam !== atual || atual.pedido !== pedido) return stream.getTracks().forEach(t => t.stop());
    atual.stream = video.srcObject = stream;
    await video.play();
    atual.el.classList.toggle('espelho', atual.frente);
    aviso.textContent = ''; disparo.disabled = false;
  } catch {
    if (cam === atual) aviso.textContent = 'Não consegui abrir a câmera. Libere o acesso nos Ajustes do iPhone ou escolha uma foto da Galeria.';
  }
}

function fecharCamera() {
  if (!cam) return;
  clearInterval(cam.relogio);
  cam.stream?.getTracks().forEach(t => t.stop());
  cam.el.remove();
  cam = null;
}

async function capturar() {
  const atual = cam, video = atual.el.querySelector('video');
  // Recorta em 3:4, igual ao que aparece no visor
  const w = Math.min(video.videoWidth, video.videoHeight * 3 / 4), h = w * 4 / 3, c = document.createElement('canvas');
  c.width = Math.min(1200, Math.round(w)); c.height = Math.round(c.width * 4 / 3);
  c.getContext('2d').drawImage(video, (video.videoWidth - w) / 2, (video.videoHeight - h) / 2, w, h, 0, 0, c.width, c.height);
  try {
    await fotos('readwrite', s => s.put({ id: novoId(), data: atual.dia, angulo: atual.angulo, img: c.toDataURL('image/jpeg', .85) }));
    comparando = {};
  } catch (e) { return aviso('A foto não foi salva (pode faltar espaço): ' + e.message); }
  navigator.storage?.persist?.();
  fecharCamera(); desenhar();
}

const comandos = {
  fechar: fecharCamera,
  virar: () => { clearInterval(cam.relogio); cam.el.querySelector('.contagem').textContent = ''; cam.frente = !cam.frente; ligar(); },
  grade: b => { cam.el.querySelector('.linhas').hidden = !b.classList.toggle('marcado'); },
  guia: b => { cam.el.querySelector('.guia').hidden = !b.classList.toggle('marcado'); },
  tempo: b => {
    cam.espera = cam.espera === 0 ? 5 : cam.espera === 5 ? 10 : 0;
    $('span', b).textContent = cam.espera ? `Timer: ${cam.espera} s` : 'Timer desligado';
    b.classList.toggle('marcado', !!cam.espera);
  },
  tirar: () => {
    const atual = cam, visor = atual.el.querySelector('.contagem');
    clearInterval(atual.relogio);
    let s = atual.espera;
    if (!s) return capturar();
    visor.textContent = s;
    atual.relogio = setInterval(() => {
      visor.textContent = --s || '';
      if (!s) { clearInterval(atual.relogio); capturar(); }
    }, 1000);
  }
};

document.addEventListener('visibilitychange', () => { if (document.hidden) fecharCamera(); });
