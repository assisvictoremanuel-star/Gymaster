// Bonecos em 3D: cada arquivo tem 30 posições do movimento, e a tela passa por elas no ritmo de uma série
// começo = posição de onde o movimento parte (1 = braços ou pernas esticados)
const ANIMACOES = {
  'Supino reto com barra': { id: 'supino', comeco: 1, volta: 'Desça devagar até o peito', forca: 'Empurre para cima, soltando o ar' },
  'Rosca simultânea com halteres': { id: 'rosca', comeco: 0, volta: 'Desça devagar, sem balançar', forca: 'Suba com o cotovelo parado, soltando o ar' },
  'Tríceps na polia com barra': { id: 'triceps', comeco: 0, volta: 'Volte devagar, com o cotovelo parado', forca: 'Empurre até esticar, soltando o ar' },
  'Leg press': { id: 'leg', comeco: 1, volta: 'Desça até o joelho fazer 90 graus', forca: 'Empurre sem travar o joelho, soltando o ar' }
};
const POSICOES = 30, COLUNAS = 6, LADO = 560;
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
    const inicio = c.t0, [e, fase] = ver === 'auto' ? momento((agora - inicio) / 1000) : [ver === '0' ? a.comeco : 1 - a.comeco, a.comeco === +ver ? 'forca' : 'volta'];
    const p = e * (POSICOES - 1), chave = f.src + p.toFixed(2);
    if (c.feito === chave) return;
    c.feito = chave;
    const x = c.getContext('2d'), k = f.naturalWidth / COLUNAS, um = n => x.drawImage(f, n % COLUNAS * k, Math.floor(n / COLUNAS) * k, k, k, 0, 0, LADO, LADO), base = Math.floor(p);
    x.globalAlpha = 1; um(base);
    if (p > base) { x.globalAlpha = p - base; um(base + 1); }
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
