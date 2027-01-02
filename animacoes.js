// Bonecos em 3D: cada arquivo tem de 24 a 30 posições do movimento, e a tela passa por elas no ritmo de uma série
// começo = posição de onde o movimento parte (1 = braços ou pernas esticados)
const ANIMACOES = {
  'Supino reto com barra': { id: 'supino', comeco: 1, volta: 'Desça devagar até o peito', forca: 'Empurre para cima, soltando o ar' },
  'Rosca simultânea com halteres': { id: 'rosca', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Tríceps na polia com barra': { id: 'triceps', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre até esticar, soltando o ar' },
  'Leg press': { id: 'leg', comeco: 1, volta: 'Desça até o joelho fazer 90 graus', forca: 'Empurre sem travar o joelho, soltando o ar' },
  'Supino inclinado com barra': { id: 'supino-inclinado', comeco: 1, volta: 'Desça até a parte de cima do peito', forca: 'Empurre para cima, soltando o ar' },
  'Supino reto com halteres': { id: 'supino-halteres', comeco: 1, volta: 'Desça até a linha do peito', forca: 'Empurre e aproxime os halteres' },
  'Flexão de braços': { id: 'flexao', comeco: 1, volta: 'Desça com o corpo reto', forca: 'Empurre o chão, soltando o ar' },
  'Supino na máquina': { id: 'supino-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Empurre para a frente, soltando o ar' },
  'Supino na máquina articulada': { id: 'supino-maquina', comeco: 0, volta: 'Volte devagar, sem soltar o peso', forca: 'Empurre para a frente, soltando o ar' },
  'Peck deck (voador)': { id: 'peck-deck', comeco: 0, volta: 'Abra devagar até sentir o peito esticar', forca: 'Feche à frente do peito, soltando o ar' },
  'Puxada frente na polia': { id: 'puxada-frente', comeco: 0, volta: 'Suba devagar até esticar os braços', forca: 'Puxe a barra até o peito, soltando o ar' },
  'Remada baixa na polia': { id: 'remada-baixa', comeco: 0, volta: 'Volte devagar, sem arredondar as costas', forca: 'Puxe até a barriga, juntando as escápulas' },
  'Levantamento terra': { id: 'terra', comeco: 0, volta: 'Desça a barra rente às pernas, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Terra romeno': { id: 'terra-romeno', comeco: 1, volta: 'Desça levando o quadril para trás, costas retas', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Stiff': { id: 'terra-romeno', comeco: 1, volta: 'Desça levando o quadril para trás, costas retas', forca: 'Suba contraindo o bumbum, soltando o ar' },
  'Desenvolvimento com halteres': { id: 'desenvolvimento-halteres', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Desenvolvimento sentado com halteres': { id: 'desenvolvimento-halteres', comeco: 0, volta: 'Desça até a altura das orelhas', forca: 'Empurre para cima, soltando o ar' },
  'Elevação lateral': { id: 'elevacao-lateral', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Suba até a altura dos ombros, soltando o ar' },
  'Rosca direta com barra': { id: 'rosca-barra', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Tríceps na corda': { id: 'triceps-corda', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre e abra a corda no final' },
  'Agachamento livre': { id: 'agachamento', comeco: 1, volta: 'Desça como se fosse sentar, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Agachamento profundo com barra': { id: 'agachamento', comeco: 1, volta: 'Desça como se fosse sentar, costas retas', forca: 'Empurre o chão e suba, soltando o ar' },
  'Afundo': { id: 'afundo', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Passada': { id: 'afundo', comeco: 1, volta: 'Desça até o joelho de trás quase tocar o chão', forca: 'Empurre com o pé da frente, soltando o ar' },
  'Cadeira extensora': { id: 'extensora', comeco: 0, volta: 'Desça devagar, sem soltar o peso', forca: 'Estique os joelhos, soltando o ar' },
  'Mesa flexora': { id: 'mesa-flexora', comeco: 0, volta: 'Desça devagar até quase esticar', forca: 'Dobre os joelhos trazendo o rolo ao bumbum' },
  'Elevação pélvica': { id: 'elevacao-pelvica', comeco: 0, volta: 'Desça o quadril devagar', forca: 'Suba o quadril apertando o bumbum' },
  'Panturrilha em pé': { id: 'panturrilha-pe', comeco: 0, volta: 'Desça o calcanhar até esticar', forca: 'Suba na ponta dos pés e segure' },
  'Abdominal reto': { id: 'abdominal', comeco: 0, volta: 'Desça devagar, sem puxar o pescoço', forca: 'Suba o tronco apertando a barriga' }
};
const COLUNAS = 6, LADO = 560;
const animacaoDe = nome => Object.hasOwn(ANIMACOES, nome) ? ANIMACOES[nome] : null;
const arquivoAnimacao = a => `anim/${a.id}-${dados.perfil?.sexo === 'm' ? 'mulher' : 'homem'}.webp?v=1`;
const bonecoDe = (nome, legenda = true) => { const a = animacaoDe(nome); return `<canvas class="boneco" width="${LADO}" height="${LADO}" data-boneco="${esc(nome)}" role="img" aria-label="Animação: ${esc(nome)}"></canvas>${legenda ? `<p class="frase" aria-hidden="true">${a.volta}</p>` : ''}`; };
// Volta em 2,1 s, para um instante, faz força em 1,3 s e para de novo
const TEMPOS = [2.1, .25, 1.3, .55], CICLO = TEMPOS.reduce((a, b) => a + b);
function momento(t) {
  t %= CICLO;
  const suave = x => x * x * (3 - 2 * x);
  if (t < TEMPOS[0]) return [1 - suave(t / TEMPOS[0]), 'volta'];
  if ((t -= TEMPOS[0]) < TEMPOS[1]) return [0, 'volta'];
  if ((t -= TEMPOS[1]) < TEMPOS[2]) return [suave(t / TEMPOS[2]), 'forca'];
  return [1, 'forca'];
}
// Movimentos que dão a volta, como correr e pedalar
const volteio = v => [v % 1, v % 1 < .5 ? 'forca' : 'volta'];
const folhas = new Map();
function folhaDe(url) {
  let i = folhas.get(url);
  if (!i) {
    i = new Image(); i.onerror = () => folhas.delete(url); i.src = url; folhas.set(url, i);
    // Só as duas últimas ficam na memória
    if (folhas.size > 2) folhas.delete(folhas.keys().next().value);
  }
  return i;
}
let quadroBoneco = 0, ultimoQuadro = 0;
// Quando a tela é refeita no meio do movimento, o boneco continua de onde estava
const ritmoBoneco = new Map();
function desenharBonecos(agora) {
  const telas = document.querySelectorAll('canvas[data-boneco]');
  if (!telas.length) { quadroBoneco = 0; return; }
  quadroBoneco = requestAnimationFrame(desenharBonecos);
  if (agora - ultimoQuadro < 30 && ![...telas].some(c => !c.t0)) return;
  ultimoQuadro = agora;
  telas.forEach(c => {
    // Com uma janela por cima, o da tela de trás descansa
    if (janela.open && !janela.contains(c)) return;
    const a = animacaoDe(c.dataset.boneco), f = folhaDe(arquivoAnimacao(a)), ver = c.closest('[data-ver]')?.dataset.ver || (calmo.matches ? '0' : 'auto');
    if (!f.complete || !f.naturalWidth) return;
    const qual = c.dataset.boneco + janela.contains(c), antes = ritmoBoneco.get(qual);
    if (!c.t0) {
      const segue = antes && agora - antes.visto < 500;
      c.t0 = segue ? antes.t0 : agora - (a.comeco ? 0 : TEMPOS[0] + TEMPOS[1]) * 1000;
      if (segue) c.style.transition = 'none';
    }
    ritmoBoneco.set(qual, { t0: c.t0, visto: agora });
    const inicio = c.t0, [e, fase] = ver === 'auto' ? (a.ciclo ? volteio((agora - inicio) / 1000 / a.ciclo) : momento((agora - inicio) / 1000)) : a.ciclo ? volteio(ver / 2) : [ver === '0' ? a.comeco : 1 - a.comeco, a.comeco === +ver ? 'forca' : 'volta'];
    const posicoes = Math.round(f.naturalHeight / (f.naturalWidth / COLUNAS)) * COLUNAS, p = e * (posicoes - (a.ciclo ? 0 : 1)), chave = f.src + p.toFixed(2);
    if (c.feito === chave) return;
    c.feito = chave;
    const x = c.getContext('2d'), k = f.naturalWidth / COLUNAS, um = n => x.drawImage(f, n % COLUNAS * k, Math.floor(n / COLUNAS) * k, k, k, 0, 0, LADO, LADO), base = Math.floor(p);
    x.globalAlpha = 1; um(base % posicoes);
    if (p > base) { x.globalAlpha = p - base; um((base + 1) % posicoes); }
    c.classList.add('pronto');
    const l = c.parentNode.querySelector('.frase');
    if (l && l.dataset.fase !== fase) { l.dataset.fase = fase; l.textContent = a[fase]; }
  });
}
const animarBonecos = () => {
  const novo = document.querySelector('canvas[data-boneco]:not(.pronto)');
  if (novo || !quadroBoneco) { cancelAnimationFrame(quadroBoneco); quadroBoneco = 0; if (novo) desenharBonecos(performance.now()); }
};
new MutationObserver(animarBonecos).observe(document.body, { childList: true, subtree: true });
// Sem sexo na ficha: escolhe o boneco ali mesmo
const escolherBoneco = nome => animacaoDe(nome) && !dados.perfil?.sexo ? `<div class="linha qual-boneco"><span class="cresce">Qual boneco?</span><div class="pilulas"><button data-a="sexoBoneco" data-v="h">Homem</button><button data-a="sexoBoneco" data-v="m">Mulher</button></div></div>` : '';
Object.assign(acoes, { sexoBoneco: d => { dados.perfil = { ...dados.perfil, sexo: d.v }; $('.qual-boneco', janela)?.remove(); } });
