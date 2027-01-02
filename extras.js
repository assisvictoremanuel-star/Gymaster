// Recursos extras: descanso com som, tela acesa, dias da semana, resumo, medidas,
// calendário, músculos na semana, proteína e água, guia, cartão para compartilhar e backup com senha.
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const diaSemana = () => (new Date().getDay() + 6) % 7;
const isoDe = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const inicioSemana = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - diaSemana()); return isoDe(d); };
const treinosDeHoje = () => dados.treinos.filter(t => t.dias?.includes(diaSemana()));
const milhar = n => Math.round(n).toLocaleString('pt-BR');

/* ---------- som do descanso ---------- */
let audio, bipes = [];
// O iPhone só libera o som depois de um toque
function ligarAudio() {
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* sem som neste aparelho */ }
}
function bipar(ms) {
  try {
    return [0, .25, .5].map(t => {
      const o = audio.createOscillator(), g = audio.createGain(), quando = audio.currentTime + ms / 1000 + t;
      o.frequency.value = t === .5 ? 1320 : 880;
      g.gain.setValueAtTime(.4, quando); g.gain.exponentialRampToValueAtTime(.001, quando + .18);
      o.connect(g).connect(audio.destination); o.start(quando); o.stop(quando + .2);
      return o;
    });
  } catch { return []; }
}
let fimSom = 0;
function agendarSom(ms) { ligarAudio(); pararSom(); fimSom = Date.now() + ms; bipes = bipar(ms); }
// Fora do app o relógio do som para: na volta, acerta o aviso com a hora certa
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !fimSom) return;
  const resta = fimSom - Date.now();
  resta > 0 ? agendarSom(resta) : pararSom();
});
function pararSom() { fimSom = 0; bipes.forEach(o => { try { o.stop(); o.disconnect(); } catch { } }); bipes = []; }

/* ---------- tela acesa durante o treino ---------- */
let trinco = null, pedindo = false;
async function telaAcesa() {
  const quer = aba === 'treino' && !!aberto && !document.hidden;
  try {
    if (quer && !trinco && !pedindo && navigator.wakeLock) {
      pedindo = true;
      trinco = await navigator.wakeLock.request('screen');
      trinco.addEventListener('release', () => { trinco = null; });
    } else if (!quer && trinco) { const t = trinco; trinco = null; await t.release(); }
  } catch { /* o aparelho recusou; segue normal */ }
  pedindo = false;
}
document.addEventListener('visibilitychange', telaAcesa);

/* ---------- recordes e resumo do treino ---------- */
const maiorAntes = (nome, data) => Math.max(0, ...dados.registros.filter(r => r.nome === nome && r.data < data).map(r => r.carga || 0));
const recorde = (nome, data = hoje()) => {
  const r = dados.registros.find(r => r.nome === nome && r.data === data), antes = maiorAntes(nome, data);
  return antes > 0 && r?.carga > antes;
};
function sessao(id) {
  let s = dados.sessoes.find(s => s.data === hoje() && s.treino === id);
  if (!s) dados.sessoes.push(s = { data: hoje(), treino: id, inicio: Date.now(), fim: 0 });
  // Abriu e não anotou nada por 30 min: o treino ainda não tinha começado
  else if (!s.ativo && !s.fim && Date.now() - s.inicio > 18e5) s.inicio = Date.now();
  return s;
}
function numeros(registros) {
  const series = registros.flatMap(r => r.series || []);
  return { series: series.length, volume: series.reduce((t, s) => t + (s.kg || 0) * (s.reps || 0), 0) };
}
function resumoDe(t) {
  const regs = t.itens.map(i => deHoje(i.nome)).filter(Boolean), s = dados.sessoes.find(s => s.data === hoje() && s.treino === t.id);
  return { ...numeros(regs), feitos: regs.length, minutos: s?.fim || s?.ativo ? Math.max(1, Math.round(minutosSessao(s))) : 0,
    recordes: t.itens.filter(i => recorde(i.nome)).map(i => i.nome) };
}
// O número sobe até o valor final
function contar(el, fim) {
  if (calmo.matches || !fim) return;
  let t0 = 0;
  const passo = t => { const p = Math.min(1, Math.max(0, (t - t0) / 700)); el.textContent = milhar(fim * (1 - (1 - p) ** 3)); if (p < 1 && el.isConnected) requestAnimationFrame(passo); };
  // Espera a janela assentar
  el.textContent = '0'; setTimeout(() => { t0 = performance.now(); requestAnimationFrame(passo); }, 340);
}
function mostrarResumo(acabou) {
  const t = treinoAberto(), r = resumoDe(t), feitos = t.itens.filter(i => deHoje(i.nome)), total = t.itens.every(completo);
  // Compara com a última vez só quando todos os exercícios feitos têm séries anotadas antes
  const antes = feitos.every(i => anterior(i.nome)?.series?.length) ? numeros(feitos.map(i => anterior(i.nome))).volume : 0;
  const dif = antes && r.volume ? Math.round((r.volume / antes - 1) * 100) : 0, plural = (n, um, varios) => n === 1 ? um : varios;
  // Os músculos acendem um a um quando o treino termina
  const musc = feitos.map(i => musculosDe(i.nome)).filter(Boolean), p = [...new Set(musc.flatMap(m => m[0]))], sec = new Set(musc.flatMap(m => m[1]));
  const cor = k => { const n = p.indexOf(k); return n >= 0 ? { cor: COR_PRINCIPAL, extra: acabou === true ? `class="acende" style="animation-delay:${380 + n * 90}ms"` : '' } : sec.has(k) ? COR_SECUNDARIO : null; };
  abrir(`<div class="fim"><div class="cresce"><span class="rotulo">${total ? 'Treino concluído' : `${r.feitos} de ${t.itens.length} exercícios`}</span><h2>${esc(t.nome)}</h2><span class="fatos">${[r.minutos && `${r.minutos} min`, r.series && `${r.series} ${plural(r.series, 'série', 'séries')}`, `${r.feitos} ${plural(r.feitos, 'exercício', 'exercícios')}`].filter(Boolean).join(' · ')}</span></div><button class="redondo" data-a="cartaoTreino" aria-label="Compartilhar">${icone('enviar')}</button></div>
    <div class="palco palco-resumo">${recorte(feitos.map(i => i.nome), true, cor)}</div>
    <div class="kg-total"><b>${r.volume ? milhar(r.volume) : r.series || r.feitos}</b><small>${r.volume ? 'kg levantados' : r.series ? plural(r.series, 'série feita', 'séries feitas') : plural(r.feitos, 'exercício feito', 'exercícios feitos')}</small>${dif ? `<em class="${dif > 0 ? 'subiu' : ''}">${Math.abs(dif)}% a ${dif > 0 ? 'mais' : 'menos'} que na última vez</em>` : ''}</div>
    ${r.recordes.length ? `<div class="recordes"><h3>${plural(r.recordes.length, 'Recorde de carga', 'Recordes de carga')}</h3>${r.recordes.map(n => `<div class="linha"><span class="cresce">${esc(n)}</span><b><s>${fmt(maiorAntes(n, hoje()))}</s> → ${fmt(deHoje(n).carga)} kg</b></div>`).join('')}</div>` : ''}
    ${legendaMusculos(feitos.map(i => i.nome))}
    ${feitos.length ? `<h3>O que você fez</h3><div class="feitos-lista">${feitos.map(i => `<div class="linha">${foto(i.nome, 'bolinha')}<div class="cresce"><b>${esc(i.nome)}</b><small>${(deHoje(i.nome).series || []).map(s => serieTexto(s).replace(/ /g, '\u00a0')).join(' · ') || 'Feito'}</small></div></div>`).join('')}</div>` : ''}
    <div class="rodape"><button class="principal largo" data-a="${acabou === true ? 'concluir' : 'fechar'}">${acabou === true ? 'Concluir' : emAndamento()?.treino === t.id ? 'Voltar ao treino' : 'Fechar'}</button>${acabou === true && desfazer ? '<button class="link desfaz" data-a="desfazerSerie">Desfazer última série</button>' : ''}</div>`);
  if (acabou === true && r.volume) contar($('.kg-total b', janela), r.volume);
}

/* ---------- treino cronometrado ---------- */
const emAndamento = () => dados.sessoes.find(s => s.ativo && s.data === hoje() && dados.treinos.some(t => t.id === s.treino));
const relogioTexto = ms => {
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), dois = n => String(n).padStart(2, '0');
  return `${h ? h + ':' + dois(Math.floor(s / 60) % 60) : Math.floor(s / 60)}:${dois(s % 60)}`;
};
function encerrarTreino() {
  dados.sessoes.forEach(s => { if (s.ativo) { s.ativo = false; s.fim = Date.now(); } });
  clearInterval(relogio); pararSom(); descansoEl.hidden = true;
}
function cartaoCronometro(t) {
  return emAndamento()?.treino !== t.id && t.itens.length ? `<button class="principal largo iniciar ${t.itens.some(x => deHoje(x.nome)) ? 'discreto' : ''}" data-a="iniciarTreino">Iniciar treino</button>` : '';
}
// Faixa com o tempo do treino, presa no topo
function barraTreino() {
  const s = emAndamento();
  // No próprio treino o tempo fica no cabeçalho dele
  if (!s || aba === 'treino' && aberto === s.treino) return '';
  const passou = Date.now() - s.inicio;
  return `<div class="cronometro"><div class="linha"><div><b id="cronometro" data-crono>${relogioTexto(passou)}</b><small>${s.meta ? `de ${s.meta} min` : 'de treino'}</small></div>
    <button class="mini" data-a="finalizarTreino">Finalizar</button></div>
    ${s.meta ? `<div class="barra"><i id="cronometro-barra" style="width:${Math.min(100, passou / (s.meta * 6e4) * 100)}%"></i></div>` : ''}</div>`;
}
// Dentro das janelas: tempo do treino e descanso ficam presos no topo
const faixa = Object.assign(document.createElement('div'), { className: 'faixa' });
function ajustarFaixa() {
  if (!janela.open) { faixa.remove(); document.querySelector('nav').before(descansoEl); return; }
  const s = emAndamento();
  faixa.innerHTML = s && !$('.kg-total', janela) ? `<p>Treino <b data-crono>${relogioTexto(Date.now() - s.inicio)}</b></p>` : '';
  // Ajustes, metas e fotos não têm nada a ver com o descanso
  if (aba === 'treino') faixa.append(descansoEl); else document.querySelector('nav').before(descansoEl);
  const fixo = janela.querySelector('.fixo');
  if (fixo) fixo.append(faixa); else janela.querySelector('.alca').after(faixa);
}
janela.addEventListener('close', ajustarFaixa);
let ultimoPasso = 0;
setInterval(() => {
  const s = emAndamento(), el = $('#cronometro');
  if (!s) { ultimoPasso = 0; return; }
  const passou = Date.now() - s.inicio, alvo = s.meta * 6e4;
  // Avisa só no instante em que o tempo escolhido é atingido
  if (alvo && ultimoPasso && ultimoPasso < alvo && passou >= alvo) { bipar(0); aviso(`Você completou ${s.meta} minutos de treino`); }
  ultimoPasso = passou;
  document.querySelectorAll('[data-crono]').forEach(c => { c.textContent = relogioTexto(passou); });
  if (el) {
    const barra = $('#cronometro-barra');
    if (barra) barra.style.width = `${Math.min(100, passou / alvo * 100)}%`;
  }
}, 1000);

/* ---------- corpo vivo e níveis ---------- */
// Em branco, para o verde significar só o treino de hoje. Acende quando treina e apaga com os dias
const ESTADOS = { recuperando: ['#f2f2f2', 'Em recuperação', 'treinou hoje ou ontem'], pronto: ['#9c9c9c', 'Descansado', 'há 2 a 6 dias'], esquecido: [null, 'Sem treino recente', 'há 7 dias ou mais, ou nunca'] };
// Estado e pontos de cada músculo, calculados do que já foi anotado
function corpoAtual() {
  const m = Object.fromEntries(Object.keys(NOMES_MUSCULOS).map(k => [k, { xp: 0, ultimo: '' }])), maiores = {};
  [...dados.registros].sort((a, b) => a.data.localeCompare(b.data)).forEach(r => {
    const mus = musculosDe(r.nome);
    if (!mus) return;
    const series = r.series?.length || 1, recordeDeCarga = maiores[r.nome] > 0 && r.carga > maiores[r.nome];
    maiores[r.nome] = Math.max(maiores[r.nome] || 0, r.carga || 0);
    mus[0].forEach(k => { if (!m[k]) return; m[k].xp += series * 10 + (recordeDeCarga ? 30 : 0); m[k].ultimo = r.data; });
    mus[1].forEach(k => { if (m[k]) m[k].xp += series * 5; });
  });
  for (const x of Object.values(m)) {
    const dias = x.ultimo ? Math.round((Date.parse(hoje()) - Date.parse(x.ultimo)) / DIA) : null;
    x.dias = dias;
    x.estado = dias === null || dias >= 7 ? 'esquecido' : dias < 2 ? 'recuperando' : 'pronto';
    // Nível 2 com 50 pontos, 3 com 200, 4 com 450...
    x.nivel = Math.floor(Math.sqrt(x.xp / 50)) + 1;
    const base = 50 * (x.nivel - 1) ** 2, prox = 50 * x.nivel ** 2;
    x.falta = prox - x.xp;
    x.pct = (x.xp - base) / (prox - base) * 100;
  }
  return m;
}
const figuraViva = m => desenhoCorpo(k => m[k] && ESTADOS[m[k].estado][0], 'Músculos: ' + Object.entries(m).filter(([, x]) => x.estado !== 'esquecido').map(([k, x]) => `${NOMES_MUSCULOS[k]} ${ESTADOS[x.estado][1]}`).join(', '));
const legendaViva = () => `<div class="legendas">${Object.values(ESTADOS).map(([cor, nome]) => `<span><i style="background:${cor || COR_BASE}"></i>${nome}</span>`).join('')}</div>`;
// Treino de hoje que começou e não terminou
const pelaMetade = () => dados.treinos.find(t => dados.sessoes.some(s => s.data === hoje() && s.treino === t.id && (s.fim || s.ativo)) && t.itens.some(i => parteDe(i) > 0) && !t.itens.every(completo));
// O treino que mais pega músculos descansados ou esquecidos
function sugestao(m) {
  const meio = pelaMetade();
  if (meio) return { t: meio, meio: true, texto: `Falta terminar <b>${esc(meio.nome)}</b>.` };
  const notas = dados.treinos.filter(t => t.itens.length).map(t => {
    const alvos = [...new Set(t.itens.flatMap(i => musculosDe(i.nome)?.[0] || []))].filter(k => m[k]);
    const livres = alvos.filter(k => m[k].estado !== 'recuperando');
    const pontos = alvos.reduce((s, k) => s + (m[k].estado === 'esquecido' ? 2 : m[k].estado === 'pronto' ? 1.5 : -2), 0) / (alvos.length || 1);
    return { t, pontos, livres };
  }).sort((a, b) => b.pontos - a.pontos);
  if (!notas.length) return { texto: 'Monte um treino na aba Montar para receber sugestões.' };
  const melhor = notas[0];
  if (melhor.pontos <= 0) return { texto: 'Os músculos dos seus treinos ainda estão se recuperando. Hoje vale descansar.' };
  return { t: melhor.t, texto: `Sugestão: <b>${esc(melhor.t.nome)}</b>, para ${melhor.livres.slice(0, 3).map(k => NOMES_MUSCULOS[k].toLowerCase()).join(', ')}.` };
}
// Com treino marcado para hoje, a sugestão vira só uma alternativa
const textoSugestao = s => s.t && !s.meio && treinosDeHoje().length && !treinosDeHoje().includes(s.t) ? `Também dá para treinar <b>${esc(s.t.nome)}</b> hoje.` : s.t ? '' : s.texto;
function cartaoCorpo() {
  const m = corpoAtual(), s = sugestao(m);
  const todos = Object.values(m), livres = todos.filter(x => x.estado !== 'recuperando').length, treinou = todos.some(x => x.xp);
  return `<h2>Seu corpo</h2><button class="vivo" data-a="verCorpo" aria-label="Ver detalhes dos músculos">${figuraViva(m)}
    <span class="cresce">${(x => x && `<span class="sugestao">${x}</span>`)(treinou || !dados.treinos.length ? textoSugestao(s) : 'Anote um treino para o corpo acender.')}
    ${treinou ? `<small>${livres === todos.length ? 'Todos os músculos descansados' : `${todos.length - livres} de ${todos.length} músculos em recuperação`}</small>` : ''}</span>${icone('seta')}</button>`;
}
const niveis = () => Object.fromEntries(Object.entries(corpoAtual()).map(([k, x]) => [k, x.nivel]));

/* ---------- arrastar para mudar a ordem ---------- */
{
  let g = null;
  const arrumar = () => {
    if (!g) return;
    // Conta também o quanto a página rolou desde que a linha foi pega
    const dy = Math.max(-g.topos[g.de], Math.min(g.topos.at(-1) - g.topos[g.de], g.y - g.y0 + scrollY - g.rol0));
    // Troca quando a borda da linha passa do meio da vizinha
    const cima = g.topos[g.de] + dy, baixo = cima + g.alt[g.de], centro = i => g.topos[i] + g.alt[i] / 2;
    g.para = g.de + g.topos.filter((t, i) => i > g.de && baixo > centro(i)).length - g.topos.filter((t, i) => i < g.de && cima < centro(i)).length;
    g.linhas.forEach((l, i) => {
      const desce = i >= g.para && i < g.de, sobe = i <= g.para && i > g.de;
      l.style.transform = i === g.de ? `translateY(${dy}px)` : desce ? `translateY(${g.alt[g.de]}px)` : sobe ? `translateY(${-g.alt[g.de]}px)` : '';
    });
  };
  // Perto das bordas, a lista rola sozinha
  const rolar = () => {
    if (!g) return;
    const v = g.y < 110 ? -7 : g.y > innerHeight - 150 ? 7 : 0;
    if (v) { scrollBy(0, v); arrumar(); }
    requestAnimationFrame(rolar);
  };
  const largar = async vale => {
    if (!g) return;
    const { de, para, linhas } = g, l = treinoAberto()?.itens; g = null;
    if (vale && l && de !== para) { l.splice(para, 0, l.splice(de, 1)[0]); salvar(); await desenhar(); aviso(`${l[para].nome}: agora é o ${para + 1}º`); }
    else linhas.forEach(x => { x.style.transform = ''; x.classList.remove('levada', 'solta'); });
  };
  document.addEventListener('pointerdown', e => {
    const p = e.target.closest?.('.punho');
    if (!p || g || !e.isPrimary || e.button) return;
    const linhas = [...p.closest('.sequencia').children], de = Number(p.dataset.i), base = linhas[0].offsetTop;
    g = { linhas, de, para: de, y0: e.clientY, y: e.clientY, rol0: scrollY, topos: linhas.map(l => l.offsetTop - base), alt: linhas.map(l => l.offsetHeight) };
    linhas.forEach((l, i) => l.classList.add(i === de ? 'levada' : 'solta'));
    try { p.setPointerCapture(e.pointerId); } catch { /* segue sem prender o dedo */ }
    requestAnimationFrame(rolar);
  });
  document.addEventListener('pointermove', e => { if (g && e.isPrimary) { g.y = e.clientY; arrumar(); } });
  document.addEventListener('pointerup', e => { if (e.isPrimary) largar(true); });
  document.addEventListener('pointercancel', () => largar(false));
  // No teclado, as setas movem a linha
  document.addEventListener('keydown', async e => {
    if (!e.target.matches?.('.punho') || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const v = e.key === 'ArrowUp' ? -1 : 1, i = Number(e.target.dataset.i);
    acoes.mover({ i, v }); salvar(); await desenhar();
    document.querySelectorAll('.punho')[Math.max(0, Math.min(treinoAberto().itens.length - 1, i + v))]?.focus();
  });
}

/* ---------- continuar a série ---------- */
// A partir do último exercício anotado hoje: a série que falta ou o próximo exercício
function pendente() {
  const s = dados.sessoes.filter(s => s.data === hoje() && s.exercicio).sort((a, b) => b.fim - a.fim)[0];
  const t = s && dados.treinos.find(t => t.id === s.treino), i = t ? t.itens.findIndex(x => x.nome === s.exercicio) : -1;
  if (i < 0) return null;
  if (completo(t.itens[i])) {
    const j = proximo(t, i);
    return j < 0 ? null : { t, i: j, it: t.itens[j], feitas: deHoje(t.itens[j].nome)?.series?.length || 0, novo: true };
  }
  const it = t.itens[i], feitas = deHoje(it.nome)?.series?.length;
  return feitas ? { t, i, it, feitas } : null;
}
const continuar = Object.assign(document.createElement('button'), { className: 'continuar principal', hidden: true });
continuar.dataset.a = 'continuar';
document.querySelector('nav').before(continuar);
// No início, o destaque já traz o botão de continuar deste treino
function ajustarContinuar() {
  const p = pendente(), mostra = !!p && !(aba === 'treino' && (aberto === p.t.id || $('.heroi[data-id]')?.dataset.id === p.t.id));
  continuar.hidden = !mostra;
  document.body.classList.toggle('tem-continuar', mostra);
  if (mostra) continuar.innerHTML = `<span class="cresce">${p.novo ? 'Próximo exercício' : 'Continuar série'}<small>${esc(p.it.nome)}${p.feitas ? ` · ${p.feitas} de ${alvoSeries(p.it)} feitas` : ''}</small></span>${icone('seta')}`;
}

/* ---------- imagem para compartilhar (sem fotos do corpo e sem peso) ---------- */
function compartilharCartao({ titulo, sub = '', nomes = [], total, numeros: blocos, recordes = [] }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), fonte = (p, w = 800) => x.font = `${w} ${p}px -apple-system, system-ui, sans-serif`;
  const escreve = (texto, px, py, cor, tam, peso, max = 920, alinha = 'left') => { x.fillStyle = cor; fonte(tam, peso); x.textAlign = alinha; x.fillText(String(texto), px, py, max); };
  const caixa = (px, py, l, a, cor) => { x.fillStyle = cor; x.beginPath(); x.roundRect ? x.roundRect(px, py, l, a, 32) : x.rect(px, py, l, a); x.fill(); };
  x.fillStyle = '#000'; x.fillRect(0, 0, 1080, 1350);
  escreve('Gymaster', 540, 116, '#a3a3a3', 34, 600, 920, 'center');
  escreve(titulo, 540, 226, '#fafafa', 76, 800, 920, 'center');
  if (sub) escreve(sub, 540, 280, '#a3a3a3', 34, 600, 920, 'center');
  // O boneco de frente e de costas, com os músculos trabalhados acesos
  const achados = nomes.map(n => musculosDe(n)).filter(Boolean);
  const principais = new Set(achados.flatMap(m => m[0])), apoio = new Set(achados.flatMap(m => m[1]));
  [[FRENTE, NEUTRO_FRENTE, 258], [COSTAS, NEUTRO_COSTAS, 534]].forEach(([musculos, neutro, px]) => {
    x.save(); x.translate(px, 300); x.scale(1.44, 1.44);
    for (const espelho of [false, true]) {
      x.save();
      if (espelho) x.transform(-1, 0, 0, 1, 200, 0);
      const pinta = (d, cor) => { x.fillStyle = cor; x.fill(new Path2D(d)); };
      pinta(SILHUETA, COR_SILHUETA);
      x.strokeStyle = '#000'; x.lineWidth = 1;
      pinta(neutro, COR_NEUTRA);
      for (const [k, d] of Object.entries(musculos)) { pinta(d, principais.has(k) ? COR_PRINCIPAL : apoio.has(k) ? COR_SECUNDARIO : COR_BASE); x.stroke(new Path2D(d)); }
      pinta(CABECA, COR_NEUTRA);
      x.restore();
    }
    x.restore();
  });
  escreve(total, 540, 1042, '#fafafa', 170, 800, 920, 'center');
  escreve('kg levantados', 540, 1092, '#a3a3a3', 36, 600, 920, 'center');
  const largura = (920 - 20 * (blocos.length - 1)) / blocos.length;
  blocos.forEach(([v, n], i) => {
    const px = 80 + i * (largura + 20);
    caixa(px, 1116, largura, 128, '#121212');
    escreve(v, px + largura / 2, 1184, '#fafafa', 60, 800, largura - 20, 'center');
    escreve(n, px + largura / 2, 1222, '#a3a3a3', 28, 600, largura - 20, 'center');
  });
  recordes.slice(0, 2).forEach(([nome, antes, agora], i) => {
    const py = 1288 + i * 44;
    escreve(`Recorde: ${nome}`, 80, py, '#c6f24e', 32, 700, 640);
    escreve(`${antes} → ${agora} kg`, 1000, py, '#fafafa', 32, 800, 250, 'right');
  });
  const bin = atob(c.toDataURL('image/png').split(',')[1]);
  entregar(new File([Uint8Array.from(bin, ch => ch.charCodeAt(0))], 'gymaster.png', { type: 'image/png' }), () => aviso('Imagem pronta'));
}
function entregar(arq, feito) {
  if (navigator.canShare?.({ files: [arq] })) return navigator.share({ files: [arq] }).then(feito, e => { if (e.name !== 'AbortError') aviso('Não foi salvo: ' + e.message); });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(arq), download: arq.name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); feito();
}

/* ---------- calendário do mês ---------- */
let mesVisto = 0;
const mesInfo = () => {
  const d = new Date(); d.setDate(1); d.setHours(12); d.setMonth(d.getMonth() + mesVisto);
  const chave = isoDe(d).slice(0, 7), regs = dados.registros.filter(r => r.data.startsWith(chave));
  return { d, chave, regs, nome: d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }), treinados: new Set(regs.map(r => r.data)) };
};
function verMes() {
  const { d, chave, regs, nome, treinados } = mesInfo(), n = numeros(regs);
  const vazias = (d.getDay() + 6) % 7, total = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  abrir(`${topo('Calendário')}
    <div class="linha"><button class="redondo" data-a="mudarMes" data-v="-1" aria-label="Mês anterior">${icone('voltar')}</button><b class="mes">${nome}</b>
      <button class="redondo" data-a="mudarMes" data-v="1" aria-label="Próximo mês" ${mesVisto >= 0 ? 'disabled' : ''}>${icone('seta')}</button></div>
    <div class="calendario">${[...'STQQSSD'].map(l => `<small>${l}</small>`).join('')}${'<i></i>'.repeat(vazias)}${Array.from({ length: total }, (_, i) => {
      const iso = `${chave}-${String(i + 1).padStart(2, '0')}`;
      return `<span class="${treinados.has(iso) ? 'feito' : ''} ${iso === hoje() ? 'hoje' : ''}">${i + 1}</span>`;
    }).join('')}</div>
    <div class="numeros">${[[treinados.size, treinados.size === 1 ? 'dia treinado' : 'dias treinados'], [n.series, n.series === 1 ? 'série' : 'séries']].map(([v, t]) => `<div><b>${v}</b><small>${t}</small></div>`).join('')}</div>
    <button class="largo" data-a="cartaoMes">Compartilhar imagem do mês</button>`);
}

/* ---------- séries por grupo na semana ---------- */
function musculosDaSemana() {
  const desde = inicioSemana(), total = Object.fromEntries(Object.keys(EXERCICIOS).filter(g => g !== 'Cardio').map(g => [g, 0]));
  dados.registros.filter(r => r.data >= desde).forEach(r => { const g = grupoDe(r.nome); if (g in total) total[g] += r.series?.length || 1; });
  const maior = Math.max(20, ...Object.values(total));
  const feitos = Object.entries(total).filter(([, n]) => n), zerados = Object.keys(total).filter(g => !total[g]);
  return `${tituloAcao('Séries nesta semana', 'mes', 'calendario', 'Calendário de treinos')}<div class="volume" style="--de:${1000 / maior}%;--ate:${2000 / maior}%">${feitos.map(([g, n]) =>
    `<div class="grupo"><span>${g}</span><span class="barra"><i style="width:${n / maior * 100}%"></i></span><b>${n}</b></div>`).join('')}
    <p class="escala">${feitos.length ? '<i></i>' : ''}Referência: 10 a 20 séries por grupo</p>
    <p class="fraco">${feitos.length ? `Sem séries: ${zerados.join(', ').toLowerCase() || 'nenhum grupo'}.` : 'Nenhuma série anotada nesta semana.'}</p></div>`;
}

/* ---------- medidas do corpo ---------- */
const MEDIDAS = { braco: 'Braço', peito: 'Peito', cintura: 'Cintura', coxa: 'Coxa' };
const serieMedida = k => dados.medidas.filter(m => m[k] != null).map(m => ({ data: m.data, kg: m[k] }));
function tracinho(s) {
  if (s.length < 2) return '';
  const v = s.slice(-8).map(x => x.kg), min = Math.min(...v), alt = Math.max(...v) - min || 1;
  const p = v.map((n, i) => [4 + i / (v.length - 1) * 48, 24 - (n - min) / alt * 18]);
  return `<svg class="tracinho" viewBox="0 0 58 30" aria-hidden="true"><polyline points="${p.map(c => c.join(',')).join(' ')}"/><circle cx="${p.at(-1)[0]}" cy="${p.at(-1)[1]}" r="3.5"/></svg>`;
}
function cartaoMedidas() {
  const tem = dados.medidas.length;
  return `${tem ? tituloAcao('Medidas', 'medir', 'mais', 'Anotar medidas') : '<h2>Medidas</h2>'}<div class="medidas">${Object.entries(MEDIDAS).map(([k, nome]) => {
    const s = serieMedida(k), dif = s.length > 1 ? Math.round((s.at(-1).kg - s[0].kg) * 10) / 10 : 0;
    return `<button data-a="verMedida" data-k="${k}"><span class="cresce">${nome}</span>${tracinho(s)}<small>${s.length > 1 ? `${dif > 0 ? '+' : dif < 0 ? '−' : ''}${fmt(Math.abs(dif))}` : ''}</small><b>${s.length ? `${fmt(s.at(-1).kg)} <span>cm</span>` : '–'}</b></button>`;
  }).join('')}</div>${tem ? '' : '<button class="largo" data-a="medir">Anotar medidas</button>'}`;
}

/* ---------- proteína e água ---------- */
const pesoAtual = () => dados.pesos.at(-1)?.kg;
const metasDia = () => ({ prot: dados.metaNutri?.prot || (pesoAtual() ? Math.round(pesoAtual() * 1.6 / 5) * 5 : 100), agua: dados.metaNutri?.agua || (pesoAtual() ? Math.round(pesoAtual() * 35 / 100) * 100 : 2000) });
const nutriHoje = () => dados.nutri.find(n => n.data === hoje()) || { data: hoje(), prot: 0, agua: 0 };
function cartaoNutri() {
  const n = nutriHoje(), m = metasDia();
  const linha = (k, nome, un, passos) => `<div class="linha"><b>${nome}</b><small>${milhar(n[k])} de ${milhar(m[k])} ${un}</small></div>
    <div class="barra"><i style="width:${Math.min(100, n[k] / m[k] * 100)}%"></i></div>
    <div class="passo">${passos.map(v => `<button class="mini" data-a="somarDia" data-k="${k}" data-v="${v}">${v > 0 ? '+' : '−'}${Math.abs(v)} ${un}</button>`).join('')}</div>`;
  return `<h2>Hoje</h2><div class="nutri">${linha('prot', 'Proteína', 'g', [-10, 10, 30])}${linha('agua', 'Água', 'ml', [-250, 250, 500])}
    <button class="mini" data-a="metasDia">Mudar metas</button></div>`;
}

/* ---------- ritmo do peso ---------- */
function ritmo() {
  const p = dados.pesos, u = p.at(-1);
  const ref = u && [...p].reverse().find(x => Date.parse(u.data) - Date.parse(x.data) >= 21 * DIA);
  if (!ref) return '';
  const semanas = (Date.parse(u.data) - Date.parse(ref.data)) / DIA / 7, porSemana = (u.kg - ref.kg) / semanas;
  const meta = dados.perfil?.objetivo;
  // Quem quer secar ou manter não precisa do conselho de comer mais
  if (porSemana < .08 && meta && meta !== 'massa') return '';
  if (porSemana < .08) return `<p class="dica">Seu peso quase não subiu nas últimas ${Math.round(semanas)} semanas. Para ganhar massa, tente comer um pouco mais.</p>`;
  if (porSemana > .6) return '<p class="dica">Seu peso está subindo rápido. Parte disso pode ser gordura; vale comer um pouco menos.</p>';
  return '';
}

/* ---------- guia ---------- */
const GUIA = [
  ['Frequência', 'Treine cada grupo muscular cerca de 2 vezes por semana e deixe pelo menos um dia de descanso para ele.'],
  ['Séries e repetições', 'Comece com 3 séries de 8 a 12 repetições. Termine a série sentindo que ainda faria mais 1 a 3 com boa execução.'],
  ['Quando subir a carga', 'Quando fizer o máximo de repetições em todas as séries, aumente um pouco a carga na próxima vez.'],
  ['Descanso', 'De 1 a 3 minutos entre séries. Exercícios grandes, como agachamento e supino, pedem mais.'],
  ['Som e tela', 'O aviso do descanso toca com o Gymaster aberto e o celular fora do modo silencioso. Se a tela apagar durante o treino, aumente o Bloqueio Automático nos Ajustes do iPhone.'],
  ['Comida e sono', 'Para ganhar massa, coma um pouco mais do que gasta, com proteína em várias refeições, e durma de 7 a 9 horas.'],
  ['Segurança', 'Aqueça antes, não force com dor e peça a um instrutor para conferir sua execução. Este guia é geral e não substitui um profissional.']
];

/* ---------- backup protegido por senha ---------- */
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s); };
const deB64 = s => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; };
async function chaveDe(senha, sal) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: 250000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function cifrar(texto, senha) {
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const dadosCifrados = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveDe(senha, sal), new TextEncoder().encode(texto)));
  return JSON.stringify({ cripto: 1, sal: b64(sal), iv: b64(iv), conteudo: b64(dadosCifrados) });
}
// Devolve o texto do backup; pede a senha se ele estiver protegido. null = desistiu
async function abrirBackup(texto) {
  let c; try { c = JSON.parse(texto); } catch { return texto; }
  if (c?.cripto !== 1) return texto;
  const senha = await dialogo(`<h2>Backup protegido</h2><p class="fraco">Digite a senha usada ao exportar.</p>
    <input id="senhaBk" type="password" required autocomplete="off" aria-label="Senha do backup">
    <button class="principal largo" value="ok">Abrir</button><button class="largo" value="" formnovalidate>Cancelar</button>`, () => $('#senhaBk').value);
  if (senha === null) return null;
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(c.iv) }, await chaveDe(senha, deB64(c.sal)), deB64(c.conteudo)));
  } catch { throw new Error('senha errada ou arquivo com defeito. Nada foi alterado.'); }
}
async function exportarBackup() {
  if (!await liberar()) return; // o backup contém as fotos
  const senha = await dialogo(`<h2>Proteger o backup?</h2><p class="fraco">Com senha, ninguém abre o arquivo sem ela. Se você esquecer, o backup não pode ser recuperado. Deixe vazio para salvar sem senha.</p>
    <input id="senhaBk" type="password" minlength="6" autocomplete="new-password" placeholder="Senha (6 ou mais) ou vazio" aria-label="Senha do backup">
    <button class="principal largo" value="ok">Continuar</button><button class="largo" value="" formnovalidate>Cancelar</button>`, () => $('#senhaBk').value);
  if (senha === null) return;
  aviso('Preparando o backup...');
  let texto = JSON.stringify({ dados, fotos: await todasFotos() });
  if (senha) texto = await cifrar(texto, senha);
  const arq = new File([texto], `gymaster-backup-${hoje()}.json`, { type: 'application/json' });
  // Um toque novo aqui: o iPhone só abre a janela de salvar logo depois de um toque
  if (!await confirmar('Backup pronto', senha ? 'Protegido com a sua senha.' : 'Sem senha: quem tiver o arquivo vê suas fotos.', 'Salvar arquivo', 'principal')) return;
  await entregar(arq, () => { marcar('gymaster-backup'); aviso('Backup feito'); desenhar(); });
}

/* ---------- ações ---------- */
/* ---------- aparelho ocupado ---------- */
// Mesmo músculo principal; primeiro os de outro equipamento
function alternativas(nome) {
  const alvo = musculosDe(nome)?.[0] || [], grupo = grupoDe(nome), eq = EQUIPAMENTO[nome];
  const lst = lista(), candidatos = lst[grupo] || [];
  return candidatos.filter(n => n !== nome && (!alvo.length || musculosDe(n)?.[0].some(k => alvo.includes(k))))
    .sort((a, b) => (EQUIPAMENTO[a] === eq) - (EQUIPAMENTO[b] === eq));
}
const linhaTroca = (it, i) => it.original
  ? `<button class="link troca" data-a="desfazerTroca" data-i="${i}">No lugar de ${esc(it.original)}. Desfazer</button>`
  : `<button class="link troca" data-a="ocupado" data-i="${i}">Aparelho ocupado?</button>`;
// A troca vale só no dia
function desfazerTrocasVencidas() {
  let mudou = false;
  dados.treinos.forEach(t => t.itens.forEach(i => { if (i.original && i.trocaDia !== hoje()) { i.nome = i.original; delete i.original; delete i.trocaDia; mudou = true; } }));
  if (mudou) salvar();
}

/* ---------- fotos dos treinos sem internet ---------- */
let fotosPedidas = '', fotosGuardadas = [0, 0];
const urlsDosTreinos = () => [...new Set(dados.treinos.flatMap(t => t.itens.map(i => i.nome)).filter(n => Object.hasOwn(PASTAS, n)).flatMap(n => [...[0, 1].map(k => `${BASE}${PASTAS[n]}/${k}.jpg`), ...(animacaoDe(n) ? [new URL(arquivoAnimacao(animacaoDe(n)), location.href).href] : [])]))];
async function guardarFotos() {
  if (!window.caches) return;
  const urls = urlsDosTreinos(), chave = urls.join();
  if (chave === fotosPedidas) return;
  fotosPedidas = chave;
  const c = await caches.open('gymaster-fotos');
  let ok = 0;
  for (const u of urls) {
    try {
      if (!await c.match(u, { ignoreVary: true })) { const r = await fetch(u, { mode: 'cors' }); if (!r.ok) continue; await c.put(u, r); }
      ok++;
    } catch { break; }
  }
  fotosGuardadas = [ok, urls.length];
  // Sem internet no meio: tenta de novo depois
  if (ok < urls.length) fotosPedidas = '';
  const el = $('#fotos-offline');
  if (el) el.textContent = textoFotos();
}
const textoFotos = () => { const [ok, n] = fotosGuardadas; return !n ? 'Monte um treino para guardar as fotos.' : ok >= n ? 'As fotos dos seus exercícios abrem sem internet.' : `Fotos guardadas: ${ok} de ${n}. Abra com internet para completar.`; };
addEventListener('online', () => guardarFotos());

Object.assign(acoes, {
  exportar: exportarBackup,
  diasTreino: () => {
    const t = treinoAberto();
    abrir(`${topo('Dias da semana')}<p class="fraco">Nos dias marcados, o app abre neste treino.</p>
      <div class="semana-dias">${DIAS.map((n, i) => `<button class="mini" aria-pressed="${!!t.dias?.includes(i)}" data-a="marcarDia" data-v="${i}">${n}</button>`).join('')}</div>
      <button class="principal largo" data-a="fechar">Pronto</button>`);
  },
  marcarDia: (d, b) => {
    const t = treinoAberto(), i = Number(d.v), tem = !t.dias?.includes(i);
    t.dias = tem ? [...(t.dias || []), i].sort() : t.dias.filter(x => x !== i);
    b.setAttribute('aria-pressed', tem);
  },
  mover: d => {
    const l = treinoAberto().itens, i = Number(d.i), j = i + Number(d.v);
    if (j < 0 || j >= l.length) return;
    if ($('#series', janela)) acoes.salvarItem(d);
    [l[i], l[j]] = [l[j], l[i]];
    if (janela.open) janela.close();
    aviso(`${l[j].nome}: agora é o ${j + 1}º`);
  },
  trocar: d => {
    const t = treinoAberto(), it = t.itens[d.i], g = grupoDe(it.nome) || 'Peito';
    abrir(`${topo('Trocar ' + it.nome)}<p class="fraco">Outros exercícios de ${esc(g)}. Séries, repetições e descanso continuam.</p>
      <div class="lista">${lista()[g].filter(n => !t.itens.some(x => x.nome === n)).map(n =>
        `<button data-a="trocarPor" data-i="${d.i}" data-n="${esc(n)}">${foto(n, 'bolinha')}<span class="cresce">${esc(n)}</span></button>`).join('')}</div>`);
  },
  trocarPor: d => { const it = treinoAberto().itens[d.i]; it.nome = d.n; delete it.original; delete it.trocaDia; janela.close(); },
  // Aparelho ocupado: outro exercício para o mesmo músculo, só hoje
  ocupado: d => {
    const t = treinoAberto(), it = t.itens[d.i], base = it.original || it.nome;
    const opcoes = alternativas(base).filter(n => n !== it.nome && !t.itens.some(x => x.nome === n || x.original === n)).slice(0, 12);
    abrir(`${topo('Aparelho ocupado')}<p class="fraco">Escolha outro para o lugar de ${esc(it.nome)}. Vale só hoje, com as mesmas séries.</p>
      <div class="lista">${opcoes.map(n => `<button data-a="trocarHoje" data-i="${d.i}" data-n="${esc(n)}">${foto(n, 'bolinha')}<span class="cresce">${esc(n)}<small>${esc(EQUIPAMENTO[n] || 'Criado por você')}</small></span></button>`).join('')
        || '<p class="fraco">Não achei outro parecido.</p>'}</div>`);
  },
  trocarHoje: d => {
    const it = treinoAberto().itens[d.i];
    it.original ||= it.nome; it.trocaDia = hoje(); it.nome = d.n;
    if (it.nome === it.original) { delete it.original; delete it.trocaDia; }
    janela.close();
  },
  desfazerTroca: d => { const it = treinoAberto().itens[d.i]; if (it.original) it.nome = it.original; delete it.original; delete it.trocaDia; janela.close(); },
  resumo: mostrarResumo,
  // Terminou: volta ao início, sem repetir o resumo em outra tela
  concluir: () => { aba = 'treino'; aberto = null; scrollTo(0, 0); janela.close(); },
  verCorpo: () => {
    const m = corpoAtual(), s = sugestao(m);
    const ordem = Object.entries(m).sort((a, b) => b[1].xp - a[1].xp);
    abrir(`${topo('Seu corpo')}<div class="passos">${figuraViva(m)}</div>${legendaViva()}<p class="fraco centro">Quanto mais aceso, mais recente o treino.</p>
      <p class="dica">${textoSugestao(s)}</p>
      ${s.t ? `<button class="principal largo" data-a="treinarSugestao" data-id="${s.t.id}">Abrir ${esc(s.t.nome)}</button>` : ''}
      <h3>Níveis</h3>${ordem.map(([k, x]) => `<div class="nivel"><div class="linha"><b>${NOMES_MUSCULOS[k]}</b><span class="tag">Nível ${x.nivel}</span></div>
        <span class="barra"><i style="width:${x.pct}%"></i></span>
        <small>${x.dias === null ? 'Ainda não treinado' : x.dias === 0 ? 'Treinado hoje' : x.dias === 1 ? 'Treinado ontem' : `Treinado há ${x.dias} dias`} · faltam ${x.falta} pontos</small></div>`).join('')}
      <p class="fraco">Cada série vale 10 pontos no músculo principal e 5 nos secundários. Bater seu recorde de carga dá mais 30. As cores são uma referência geral de descanso, não uma medida do seu corpo.</p>`);
  },
  treinarSugestao: d => { aba = 'treino'; aberto = d.id; janela.close(); scrollTo(0, 0); },
  continuar: () => {
    const p = pendente();
    if (!p) return;
    aba = 'treino'; aberto = p.t.id;
    acoes.registrar({ i: p.i });
  },
  iniciarTreino: () => abrir(`${topo('Iniciar treino')}<p class="fraco">Quanto tempo você quer treinar?</p>
    <div class="duas">${[30, 45, 60, 90].map(m => `<button class="largo" data-a="comecar" data-v="${m}">${m} minutos</button>`).join('')}</div>
    <button class="largo" data-a="comecar" data-v="0">Sem limite</button>`),
  comecar: d => {
    ligarAudio(); encerrarTreino(); desfazer = null; fecharAviso();
    // Recomeçar o mesmo treino não apaga o tempo que já tinha sido feito
    const mesma = s => s.data === hoje() && s.treino === aberto, soma = dados.sessoes.filter(s => mesma(s) && s.exercicio).reduce((t, s) => t + minutosSessao(s) * 6e4, 0);
    dados.sessoes = dados.sessoes.filter(s => !mesma(s));
    dados.sessoes.push({ data: hoje(), treino: aberto, inicio: Date.now(), fim: 0, meta: Number(d.v), soma, ativo: true });
    ultimoPasso = 1;
    janela.close(); scrollTo(0, 0);
  },
  finalizarTreino: () => {
    aba = 'treino'; aberto = emAndamento().treino;
    encerrarTreino(); desfazer = null; fecharAviso();
    // Nada anotado: não há o que resumir, e esse tempo não conta
    if (!treinoAberto().itens.some(x => deHoje(x.nome))) { dados.sessoes = dados.sessoes.filter(s => s.data !== hoje() || s.treino !== aberto); return aviso('Treino encerrado sem nenhuma série'); }
    mostrarResumo(true);
  },
  cartaoTreino: () => {
    const t = treinoAberto(), r = resumoDe(t), um = (n, s, p) => n === 1 ? s : p;
    compartilharCartao({ titulo: t.nome, sub: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }),
      nomes: t.itens.filter(i => deHoje(i.nome)).map(i => i.nome), total: milhar(r.volume),
      numeros: [...(r.minutos ? [[r.minutos, um(r.minutos, 'minuto', 'minutos')]] : []), [r.series, um(r.series, 'série', 'séries')], [r.feitos, um(r.feitos, 'exercício', 'exercícios')]],
      recordes: r.recordes.map(n => [n, fmt(maiorAntes(n, hoje())), fmt(deHoje(n).carga)]) });
  },
  mes: () => { mesVisto = 0; verMes(); },
  mudarMes: d => { mesVisto = Math.min(0, mesVisto + Number(d.v)); verMes(); },
  cartaoMes: () => {
    const { regs, nome, treinados } = mesInfo(), n = numeros(regs);
    compartilharCartao({ titulo: nome.replace(/^./, l => l.toUpperCase()), sub: 'Meu mês de treinos', nomes: regs.map(r => r.nome), total: milhar(n.volume),
      numeros: [[treinados.size, treinados.size === 1 ? 'dia treinado' : 'dias treinados'], [n.series, n.series === 1 ? 'série' : 'séries']] });
  },
  medir: () => {
    const m = dados.medidas.find(m => m.data === hoje()) || {};
    abrir(`${topo('Medidas de hoje')}<p class="fraco">Em centímetros. Meça sempre do mesmo jeito; pode deixar algum vazio.</p>
      <div class="duas">${Object.entries(MEDIDAS).map(([k, n]) => `<div><label for="md-${k}">${n}</label><input id="md-${k}" inputmode="decimal" value="${fmt(m[k])}"></div>`).join('')}</div>
      <div class="rodape"><button class="principal largo" data-a="salvarMedidas">Salvar</button></div>`);
  },
  salvarMedidas: () => {
    const m = { data: hoje() };
    for (const k in MEDIDAS) { const v = num($('#md-' + k).value); m[k] = v > 0 ? v : null; }
    if (!Object.keys(MEDIDAS).some(k => m[k] != null)) return aviso('Anote pelo menos uma medida');
    dados.medidas = [...dados.medidas.filter(x => x.data !== m.data), m];
    janela.close();
  },
  verMedida: d => {
    const s = serieMedida(d.k);
    abrir(`${topo(MEDIDAS[d.k])}${s.length ? grafico(s, 'Medida', 'cm') : '<p class="fraco">Nenhuma medida anotada ainda.</p>'}
      ${[...s].reverse().map(x => `<div class="linha registro"><small>${br(x.data)}</small><b>${fmt(x.kg)} cm</b></div>`).join('')}`);
  },
  alternarNutri: () => { dados.usaNutri = !dados.usaNutri; },
  somarDia: d => {
    const n = { ...nutriHoje() };
    n[d.k] = Math.max(0, n[d.k] + Number(d.v));
    dados.nutri = [...dados.nutri.filter(x => x.data !== n.data), n];
  },
  metasDia: () => {
    const m = metasDia();
    abrir(`${topo('Metas do dia')}<p class="fraco">A sugestão usa seu peso: 1,6 g de proteína e 35 ml de água por quilo.</p>
      <div class="duas"><div><label for="mProt">Proteína (g)</label><input id="mProt" inputmode="numeric" value="${m.prot}"></div>
      <div><label for="mAgua">Água (ml)</label><input id="mAgua" inputmode="numeric" value="${m.agua}"></div></div>
      <button class="largo" data-a="sugestaoDia">Usar a sugestão</button><div class="rodape"><button class="principal largo" data-a="salvarMetasDia">Salvar</button></div>`);
  },
  salvarMetasDia: () => { dados.metaNutri = { prot: Math.max(0, Math.round(num($('#mProt').value) || 0)), agua: Math.max(0, Math.round(num($('#mAgua').value) || 0)) }; janela.close(); },
  sugestaoDia: () => { dados.metaNutri = null; janela.close(); },
  guia: () => abrir(`${topo('Guia do iniciante')}<div class="passos">${GUIA.map(([t, x]) => `<h3>${t}</h3><p>${x}</p>`).join('')}</div>`),
  deslizar: () => {
    const a = $('#img0').src, z = $('#img1').src;
    abrir(`${topo('Antes e depois')}<div class="desliza"><img src="${z}" alt="depois"><img id="porCima" src="${a}" alt="antes" style="clip-path:inset(0 50% 0 0)"><i id="divisa" style="left:50%"></i><b class="lado-a">Antes</b><b class="lado-d">Depois</b>
      <input id="controle" type="range" min="0" max="100" value="50" aria-label="Arraste para comparar"></div>`);
  }
});
// O Safari só deixa arrastar pela bolinha: aqui o dedo vale na foto toda
['pointerdown', 'pointermove'].forEach(t => document.addEventListener(t, e => {
  const q = e.target.closest?.('.desliza');
  if (!q || t === 'pointermove' && !e.buttons) return;
  const r = q.getBoundingClientRect(), c = $('#controle');
  c.value = (e.clientX - r.left) / r.width * 100; c.dispatchEvent(new Event('input', { bubbles: true }));
}));
document.addEventListener('input', e => {
  if (e.target.id !== 'controle') return;
  $('#porCima').style.clipPath = `inset(0 ${100 - e.target.value}% 0 0)`;
  $('#divisa').style.left = e.target.value + '%';
});

// Em dia marcado, abre direto no treino (a não ser que haja aviso de backup para mostrar)
{
  const hojeTem = treinosDeHoje();
  if (hojeTem.length === 1 && !hojeTem[0].itens.every(completo) && !lembrete()) aberto = hojeTem[0].id;
}
desenhar();
