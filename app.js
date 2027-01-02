const $ = (s, el = document) => el.querySelector(s);
const tela = $('#tela'), janela = $('#janela');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Treino que passa da meia-noite continua valendo para o dia em que começou (até 5 h, e meia hora depois do fim)
const hoje = () => {
  const d = new Date(), l = dados.sessoes;
  for (let i = l.length - 1; i >= 0 && i > l.length - 6; i--) {
    const s = l[i];
    if (d >= s.inicio && d - s.inicio < 18e6 && (s.ativo || d >= s.fim && d - s.fim < 18e5)) return s.data;
  }
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};
const br = iso => iso.split('-').reverse().join('/');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const fmt = v => String(v ?? '').replace('.', ',');
const desenho = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONES = {
  halter: 'M6.5 6v12M3.5 8.5v7M17.5 6v12M20.5 8.5v7M6.5 12h11',
  camera: 'M3 8.5a2 2 0 0 1 2-2h2.5L9 4h6l1.500 2.500H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z',
  alvo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 12h.01',
  mais: 'M12 5v14M5 12h14', certo: 'M5 12.500l4.500 4.500L19 7.500', voltar: 'M15 5l-7 7 7 7', seta: 'M9 5l7 7-7 7',
  relogio: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6', pontos: 'M5 12h.01M12 12h.01M19 12h.01',
  lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', fechar: 'M6 6l12 12M18 6L6 18',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01', busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  menos: 'M5 12h14', punho: 'M5 8h14M5 12h14M5 16h14', cima: 'M6 15l6-6 6 6', baixo: 'M6 9l6 6 6-6', tocar: 'M8 5l11 7-11 7z', musica: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', cadeado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', virar: 'M4 12a8 8 0 0 1 13.5-5.8L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.500 5.800L4 15.500M4 20v-4.500h4.500',
  grade: 'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16', imagem: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01', lapis: 'M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4', enviar: 'M12 15V4M8 8l4-4 4 4M5 14v5h14v-5', receber: 'M12 4v11M8 11l4 4 4-4M5 14v5h14v-5'
};
const icone = n => desenho(ICONES[n]);

// Fotos dos exercícios: carregadas do free-exercise-db, não ficam neste repositório
// jsDelivr primeiro: o GitHub recusa (erro 429) quem pede muitas imagens em pouco tempo
const VERSAO_FOTOS = 'a304abf2afcf2d2e89db658431f2a1ae52b5ebf1';
const BASE = `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@${VERSAO_FOTOS}/exercises/`;
const RESERVA = `https://raw.githubusercontent.com/yuhonas/free-exercise-db/${VERSAO_FOTOS}/exercises/`;
// Se uma fonte falhar, tenta a outra uma vez
document.addEventListener('error', e => {
  const i = e.target;
  if (i.tagName === 'IMG' && i.src.startsWith(BASE)) i.src = RESERVA + i.src.slice(BASE.length);
}, true);
const PASTAS = Object.fromEntries(Object.values(EXERCICIOS).flat());
const foto = (nome, classe = 'mini-foto') => Object.hasOwn(PASTAS, nome)
  ? `<img class="${classe}" src="${BASE}${PASTAS[nome]}/${nome === 'Prancha' ? 1 : 0}.jpg" alt="" crossorigin="anonymous">`
  : `<span class="${classe} sem">${icone('halter')}</span>`;
// Onde a pessoa deve sentir e, na primeira vez, como achar a carga
const PRIMEIRA_CARGA = {
  Barra: 'Faça uma série só com a barra. Se sair fácil e com a técnica certa, coloque um pouco de peso de cada lado e repita.',
  Halteres: 'Pegue um par leve, que você levantaria umas 15 vezes. Se sobrar força no fim, suba um par na próxima série.',
  Polia: 'Comece nas primeiras placas. Suba uma por vez até as últimas repetições ficarem difíceis, sem balançar o corpo.',
  'Máquina': 'Ajuste o banco primeiro. Comece nas primeiras placas e suba uma por vez até as últimas repetições ficarem difíceis.',
  Kettlebell: 'Comece com um leve, de 4 a 8 kg, até o movimento sair natural.',
  'Peso do corpo': 'Aqui a carga é você. Se não chegar às repetições, faça quantas conseguir com boa técnica e some uma por semana.',
  Outros: 'Comece com o mais leve que tiver e só aumente quando o movimento sair natural.'
};
const guiaCarga = (nome, vezes) => {
  if (grupoDe(nome) === 'Cardio') return '';
  const m = (musculosDe(nome)?.[0] || []).map(k => NOMES_MUSCULOS[k].toLowerCase()), carga = !vezes && Object.hasOwn(EQUIPAMENTO, nome) && PRIMEIRA_CARGA[EQUIPAMENTO[nome]];
  return `<div class="evite sentir">${m.length ? `<h3>Onde você deve sentir</h3><p>${esc(m.length > 1 ? m.slice(0, -1).join(', ') + ' e ' + m.at(-1) : m[0]).replace(/^./, c => c.toUpperCase())}. Se sentir na articulação em vez do músculo, pare e confira a posição.</p>` : ''}${carga ? `<h3>Primeira vez: quanto peso?</h3><p>${carga} A série está no ponto quando você termina achando que faria só mais 2 ou 3.</p>` : ''}</div>`;
};
const grupoDe = nome => Object.keys(EXERCICIOS).find(g => lista()[g].includes(nome)) || dados.meus.find(m => m.nome === nome)?.grupo || '';

const vazio = () => ({ treinos: [], meus: [], registros: [], pesos: [], metas: [], medidas: [], nutri: [], sessoes: [], metaNutri: null, usaNutri: false, perfil: {} });
let dados = { ...vazio(), ...JSON.parse(localStorage.getItem('gymaster') || '{}') };
const salvar = () => localStorage.setItem('gymaster', JSON.stringify(dados));

// Fotos ficam no IndexedDB, só neste aparelho
let banco, ocupado = false;
const abrirBanco = () => new Promise((ok, erro) => {
  const r = indexedDB.open('gymaster', 2);
  // A versão 2 só acrescenta as miniaturas; as fotos ficam como estão
  r.onupgradeneeded = () => ['fotos', 'minis'].forEach(n => r.result.objectStoreNames.contains(n) || r.result.createObjectStore(n, { keyPath: 'id' }));
  // Outra aba com a versão antiga segura o banco: avisa em vez de esperar calado, e segue sozinho quando ela fechar
  r.onblocked = () => { ocupado = true; erro(new Error('O Gymaster está aberto em outra aba. Feche a outra para ver as fotos.')); };
  r.onsuccess = () => { if (ocupado) { ocupado = false; banco = Promise.resolve(r.result); desenhar(); } r.result.onclose = () => { banco = null; }; r.result.onversionchange = () => { r.result.close(); banco = null; }; ok(r.result); };
  r.onerror = () => erro(r.error);
});
// O iPhone às vezes derruba a conexão com as fotos: abre outra e tenta mais uma vez
async function fotos(modo, acao, loja = 'fotos', denovo = true) {
  try {
    const grava = modo === 'readwrite', t = (await (banco ||= abrirBanco())).transaction(grava ? ['fotos', 'minis'] : loja, modo), f = t.objectStore(loja);
    // Mudou, apagou ou limpou uma foto: a miniatura some junto, na mesma operação
    const m = grava && loja === 'fotos' && t.objectStore('minis'), pedido = acao(!m ? f : {
      put: x => { m.delete(x.id); return f.put(x); }, delete: id => { m.delete(id); return f.delete(id); }, clear: () => { m.clear(); return f.clear(); }
    });
    return await new Promise((ok, erro) => { t.oncomplete = () => ok(pedido.result); t.onerror = t.onabort = () => erro(t.error); });
  } catch (e) {
    if (ocupado) throw e;
    banco = null;
    if (denovo) return fotos(modo, acao, loja, false);
    throw e;
  }
}
// Para a tela de fotos bastam miniaturas: abrir centenas de fotos inteiras travaria o celular
async function criarMini(id) {
  const x = await fotos('readonly', s => s.get(id)), i = new Image();
  if (!x) return null;
  i.src = x.img; await i.decode();
  const c = document.createElement('canvas'), k = Math.min(1, 300 / i.width);
  c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
  c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
  const mini = { id, data: x.data, angulo: x.angulo, img: c.toDataURL('image/jpeg', .78) };
  // A foto pode ter mudado ou sido apagada enquanto isso: só guarda se continua igual
  const agora = await fotos('readonly', s => s.get(id));
  if (agora?.data === x.data && agora.angulo === x.angulo) await fotos('readwrite', s => s.put(mini), 'minis');
  return agora && mini;
}
const semMini = async () => {
  const [ids, tem] = await Promise.all([fotos('readonly', s => s.getAllKeys()), fotos('readonly', s => s.getAllKeys(), 'minis')]), ja = new Set(tem);
  return ids.filter(id => !ja.has(id));
};
let preparando = null;
// As que faltam são feitas aos poucos, sem prender a tela
const prepararMinis = () => preparando ||= (async () => {
  for (const id of await semMini()) { await criarMini(id).catch(() => {}); await new Promise(r => setTimeout(r, 30)); }
})().catch(() => {}).finally(() => { preparando = null; });
async function listaFotos() {
  const falta = await semMini(), extras = [];
  if (falta.length <= 4) for (const id of falta) await criarMini(id).catch(() => {});
  const minis = await fotos('readonly', s => s.getAll(), 'minis'), ja = new Set(minis.map(x => x.id));
  // Ainda sem miniatura: usa a foto inteira por enquanto
  for (const id of falta) if (!ja.has(id)) { const x = await fotos('readonly', s => s.get(id)); if (x) extras.push(x); }
  if (extras.length) prepararMinis();
  return [...minis, ...extras].sort((a, b) => a.data.localeCompare(b.data));
}
const fotoInteira = async id => (await fotos('readonly', s => s.get(id)))?.img || '';
const todasFotos = async () => (await fotos('readonly', s => s.getAll())).sort((a, b) => a.data.localeCompare(b.data));

let aba = 'treino', aberto = null;

// O leitor de tela anuncia o título da janela
function nomear(d) { const h = $('h2', d); if (h) { h.id = d.id + '-titulo'; d.setAttribute('aria-labelledby', h.id); } }
let mexeu = false;
function abrir(html) {
  soltarAviso();
  janela.innerHTML = `<div class="alca"></div>${html}`; mexeu = false;
  if (!janela.open) janela.showModal();
  ajustarFaixa();
  nomear(janela);
  janela.scrollTop = 0; janela.focus();
}
janela.addEventListener('input', e => { if (e.target.id !== 'busca') mexeu = true; });
janela.addEventListener('click', e => { if (e.target.closest('[data-a=soma],[data-passo],[data-reps],[data-pilula],[data-un]')) mexeu = true; });
const pergunta = $('#pergunta');
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
// Puxar a janela para baixo pela alça ou pelo título fecha, como no iPhone
[janela, pergunta].forEach(d => {
  let y0 = null, t0 = 0, dy = 0;
  d.addEventListener('pointerdown', e => {
    if (!e.isPrimary || d.scrollTop > 0 && !e.target.closest('.fixo') || !e.target.closest('.alca,.topo,.faixa>p') || e.target.closest('button,a,input')) return;
    y0 = e.clientY; t0 = e.timeStamp; dy = 0; d.setPointerCapture(e.pointerId); d.classList.add('puxando');
  });
  d.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); d.style.transform = `translateY(${dy}px)`; });
  const soltar = e => {
    if (y0 === null) return;
    let fecha = e.type === 'pointerup' && (dy > 120 || dy > 24 && dy / (e.timeStamp - t0) > .5);
    if (fecha && d === janela && mexeu && $('.principal', d)) { fecha = false; aviso('Salve antes, ou toque no X para sair sem salvar'); }
    y0 = null; d.classList.remove('puxando');
    d.style.transform = fecha ? 'translateY(100%)' : '';
    if (fecha) setTimeout(() => { d.close(); d.style.transform = ''; }, calmo.matches ? 0 : 200);
  };
  d.addEventListener('pointerup', soltar); d.addEventListener('pointercancel', soltar);
});
function dialogo(html, ler) {
  return new Promise(ok => {
    soltarAviso();
    pergunta.innerHTML = `<div class="alca"></div><form method="dialog">${html}</form>`;
    pergunta.returnValue = '';
    pergunta.onclose = () => ok(pergunta.returnValue === 'ok' ? ler() : null);
    nomear(pergunta);
    pergunta.showModal();
  });
}
// Com classe 'voltar', o botão em destaque é o de não seguir
const confirmar = (titulo, texto, acao, classe = 'perigo', ficar = 'Cancelar') => dialogo(`<h2>${esc(titulo)}</h2><p class="fraco">${esc(texto)}</p>
  ${classe === 'voltar' ? `<button class="principal largo" value="">${ficar}</button><button class="largo" value="ok">${esc(acao)}</button>` : `<button class="${classe} largo" value="ok">${esc(acao)}</button><button class="largo" value="">${ficar}</button>`}`, () => true);
const perguntar = (titulo, valor, sugestoes = []) => dialogo(`<h2>${esc(titulo)}</h2>
  <input id="resposta" maxlength="60" value="${esc(valor)}" aria-label="${esc(titulo)}" autocomplete="off">
  <div class="chips">${sugestoes.map(s => `<button type="button" class="mini" data-p="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <button class="principal largo" value="ok">Salvar</button><button class="largo" value="" formnovalidate>Cancelar</button>`, () => $('#resposta').value.trim());
pergunta.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) $('#resposta').value = b.dataset.p; });
let sumir;
// Sem isto, trocar o conteúdo da janela apagaria o aviso que está dentro dela (iOS 16)
function soltarAviso() { const el = $('#aviso'); if (el.parentNode !== document.body) document.body.append(el); }
function fecharAviso() {
  const el = $('#aviso'); clearTimeout(sumir);
  try { el.hidePopover?.(); } catch { /* já estava fechado */ }
  el.hidden = true;
}
function aviso(texto, acao) {
  const el = $('#aviso');
  el.textContent = texto;
  if (acao) el.insertAdjacentHTML('beforeend', `<button class="mini" data-a="${acao}">Desfazer</button>`);
  el.hidden = false;
  if (el.showPopover) { el.popover = 'manual'; el.matches(':popover-open') || el.showPopover(); }
  else ($('dialog[open]') || document.body).append(el);
  clearTimeout(sumir); sumir = setTimeout(fecharAviso, acao ? 6000 : 3500);
}
const lista = () => {
  const l = {}; for (const g in EXERCICIOS) l[g] = [...EXERCICIOS[g].map(e => e[0]), ...dados.meus.filter(m => m.grupo === g).map(m => m.nome)];
  return l;
};
const ultimo = nome => [...dados.registros].reverse().find(r => r.nome === nome);
const anterior = nome => [...dados.registros].reverse().find(r => r.nome === nome && r.data < hoje());
const deHoje = nome => dados.registros.find(r => r.nome === nome && r.data === hoje());
const alvoSeries = it => Math.min(10, Math.max(1, parseInt(it.series) || 3));
// Quantas séries já foram anotadas hoje; registro antigo, sem séries, conta como completo
const completo = it => { const r = deHoje(it.nome); return !!r && (!r.series?.length || r.series.length >= alvoSeries(it)); };
// Séries com a mesma carga saem juntas: 40 kg × 10, 10, 8
const seriesTexto = l => l.reduce((g, s) => { const u = g.at(-1); if (u && u.kg === s.kg && s.reps != null && u.reps != null) u.reps += ', ' + s.reps; else g.push({ kg: s.kg, reps: s.reps }); return g; }, []).map(s => serieTexto(s)).join(' · ');
const serieTexto = s => `${s.kg != null ? fmt(s.kg) + ' kg' : ''}${s.kg != null && s.reps != null ? ' × ' : ''}${s.reps != null ? s.reps + (s.kg == null ? ' reps' : '') : ''}`;
// "antes" é a série da última vez; "sug" é o valor mostrado em cinza, aceito com um toque em Salvar
const campoSerie = (i, c, un, passo, valor, sug) => `<div class="campo"><button class="redondo" data-a="soma" data-c="${c}" data-v="-${passo}" aria-label="Diminuir ${un === 'kg' ? 'carga' : 'repetições'}">${icone('menos')}</button>
    <label><input class="${c}" inputmode="${un === 'kg' ? 'decimal' : 'numeric'}" maxlength="6" autocomplete="off" aria-label="${un === 'kg' ? `Carga da série ${i + 1} em kg` : `Repetições da série ${i + 1}`}" placeholder="${sug != null ? fmt(sug) : '0'}" ${sug != null ? '' : 'data-sem'} value="${fmt(valor)}"><span>${un}</span></label>
    <button class="redondo" data-a="soma" data-c="${c}" data-v="${passo}" aria-label="Aumentar ${un === 'kg' ? 'carga' : 'repetições'}">${icone('mais')}</button></div>`;
// Na primeira vez, a dúvida é o que entra na conta do peso
const CONTA_PESO = { Barra: 'Conte a barra e as anilhas juntas.', Halteres: 'Anote o peso de um halter.' };
const linhaSerie = (i, hojeS, antes, sug = antes, meta = '') => `<div class="serie ${hojeS ? 'salva' : ''}" data-i="${i + 1}" data-k="${antes?.kg ?? ''}" data-r="${antes?.reps ?? ''}"><span class="n-serie">${hojeS ? icone('certo') : i + 1}</span>
  <div class="s-topo"><b>Série ${i + 1}</b><small>${serieTexto(antes || {}) ? `Última vez ${serieTexto(antes)}` : esc(meta)}</small><em></em></div>
  ${campoSerie(i, 's-kg', 'kg', 2.5, hojeS?.kg, sug?.kg)}${campoSerie(i, 's-reps', 'reps', 1, hojeS?.reps, sug?.reps)}<span class="s-abrir">${icone('lapis')}</span></div>`;
// Lê uma série; na que está aberta, campo vazio vale a sugestão em cinza (série já salva e apagada não volta)
function lerSerie(l, sugerir = true) {
  const completar = !l.matches('.salva') && ([...l.querySelectorAll('input')].some(c => c.value) || sugerir && l.matches('.ativa'));
  const ler = c => { const e = $(c, l); return num(e.value) ?? (completar && !('sem' in e.dataset) && !('limpo' in e.dataset) ? num(e.placeholder) : null); };
  const kg = ler('.s-kg'), reps = ler('.s-reps');
  return { kg: kg != null && kg >= 0 ? kg : null, reps: reps != null && reps >= 0 ? Math.round(reps) : null };
}
function ajustarSeries() {
  janela.querySelectorAll('#series-lista input').forEach(c => { const n = (c.value || c.placeholder).length; c.style.setProperty('--n', Math.max(1, n)); c.classList.toggle('longo', n > 4); });
  // Série fechada e sem nada mostra só o nome
  janela.querySelectorAll('#series-lista .serie').forEach(x => x.classList.toggle('vazia', [...x.querySelectorAll('input')].every(c => !c.value && 'sem' in c.dataset)));
  const l = $('#series-lista .ativa', janela), txt = $('#serie-resumo');
  if (!l) { if (txt) txt.textContent = ''; return; }
  const s = lerSerie(l), k = num(l.dataset.k), rp = num(l.dataset.r), i = [...l.parentNode.children].indexOf(l) + 1;
  const dif = s.kg != null && k != null && s.kg !== k ? [s.kg - k, 'kg'] : s.reps != null && rp != null && s.reps !== rp ? [s.reps - rp, 'reps'] : null;
  const em = $('em', l); em.textContent = dif ? `${dif[0] > 0 ? '+' : '−'}${fmt(Math.round(Math.abs(dif[0]) * 100) / 100)} ${dif[1]}` : ''; em.className = dif?.[0] > 0 ? 'subiu' : '';
  txt?.closest('button').classList.toggle('espera', !serieTexto(s));
  if (txt) txt.textContent = serieTexto(s) || `Informe ${l.parentNode.matches('.corporal') ? 'as' : 'a carga e as'} repetições`;
  const rotulo = $('#salvar-rotulo'); if (rotulo) rotulo.textContent = l.matches('.salva') ? 'Salvar alterações' : `Salvar série ${i}`;
}
function abrirSerie(l) {
  if (!l || l.classList.contains('ativa')) return;
  janela.querySelectorAll('#series-lista .ativa').forEach(y => y.classList.remove('ativa'));
  l.classList.add('ativa');
  // Com tudo anotado, mexer em uma série destaca "Salvar alterações"
  if (!$('.serie:not(.salva):not(.ativa)', l.parentNode)) l.parentNode.classList.add('editou');
  ajustarSeries();
}
janela.addEventListener('click', e => abrirSerie(e.target.closest('.serie')));
janela.addEventListener('focusin', e => { if (e.target.matches('.serie input')) { const c = e.target; abrirSerie(c.closest('.serie')); c.select(); setTimeout(() => { if (document.activeElement === c) c.setSelectionRange(0, 99); }); } });
// Depois de salvar, um segundo toque sem mexer em nada é toque duplo, não outra série
let salvoEm = 0;
janela.addEventListener('input', e => {
  if (!e.target.matches('.serie input')) return;
  salvoEm = 0;
  e.target.value ? delete e.target.dataset.limpo : e.target.dataset.limpo = '';
  ajustarSeries();
});
janela.addEventListener('pointerdown', e => { if (e.target.closest('.serie, [data-a=maisSerie], [data-a=repetir], [data-a=fechar]')) salvoEm = 0; });
// Sugere subir a carga quando todas as séries bateram o máximo de repetições
// Semana leve: a última carga ficou bem abaixo da anterior, então a referência é a anterior
const antesDaLeve = nome => {
  const [r, p] = dados.registros.filter(r => r.nome === nome && r.data < hoje()).sort((a, b) => a.data.localeCompare(b.data)).slice(-2).reverse();
  return r?.carga && p?.carga && r.carga < p.carga * .85 ? p : null;
};
function dica(it, r) {
  const p = antesDaLeve(it.nome);
  if (p && r) return `Na última vez a carga foi mais leve (${fmt(r.carga)} kg). Se estiver bem, volte para ${fmt(p.carga)} kg.`;
  const topo = Math.max(...(String(it.reps).match(/\d+/g) || []).map(Number));
  return isFinite(topo) && r?.series?.length >= alvoSeries(it) && r.series.every(s => s.reps >= topo)
    ? `Você fez ${topo} repetições em todas as séries. Tente ${r.carga == null ? 'fazer mais' : 'subir a carga'} hoje.` : '';
}
// A mesma série da última vez, e a que vale sugerir agora: se hoje a carga já mudou, parte da carga de hoje
const serieAntes = (it, i) => { const a = antesDaLeve(it.nome) || anterior(it.nome); return a?.series?.length ? a.series[Math.min(i, a.series.length - 1)] : a?.carga != null ? { kg: a.carga } : null; };
// Sem carga, subir é fazer uma repetição a mais
const maisUma = (it, s) => { const a = anterior(it.nome); return s?.reps != null && s.kg == null && a && a.carga == null && dica(it, a) ? { ...s, reps: s.reps + 1 } : s; };
const serieSugerida = (it, i) => maisUma(it, sugerida(it, i));
const sugerida = (it, i) => { const hs = deHoje(it.nome)?.series || [], x = serieAntes(it, i), h = hs[i - 1] || !x && hs.at(-1); return !h ? x : { kg: !x || h.kg !== serieAntes(it, i - 1)?.kg ? h.kg : x.kg, reps: x?.reps ?? h.reps }; };
// Próximo exercício do treino que ainda falta, a partir do atual (-1 = nenhum)
const proximo = (t, i) => t.itens.map((_, k) => (i + 1 + k) % t.itens.length).find(j => j !== i && !completo(t.itens[j])) ?? -1;
// Maior carga de cada dia, para o gráfico
const evolucao = nome => dados.registros.filter(r => r.nome === nome && r.carga != null).map(r => ({ data: r.data, kg: r.carga })).sort((a, b) => a.data.localeCompare(b.data));

const marca = '<span class="marca">Gymaster</span>';

function semana() {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  const dias = [...'STQQSSD'].map((letra, i) => {
    const x = new Date(d); x.setDate(d.getDate() + i);
    const iso = new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    return { letra, dia: x.getDate(), iso, feito: dados.registros.some(r => r.data === iso), plano: dados.treinos.some(t => t.dias?.includes(i)) };
  });
  const n = dias.filter(x => x.feito).length, p = dias.filter(x => x.plano).length;
  return `<button class="semana" data-a="mes" aria-label="Ver calendário do mês"><span class="linha"><b>${n ? `${n} ${n === 1 ? 'dia' : 'dias'} nesta semana` : 'Nenhum treino nesta semana'}</b>${icone('seta')}</span>
    <span class="dias">${dias.map(x => `<span class="dia ${x.feito ? 'feito' : x.plano ? 'plano' : ''} ${x.iso === hoje() ? 'hoje' : ''}"><small>${x.letra}</small><i>${x.feito ? icone('certo') : ''}</i></span>`).join('')}</span></button>`;
}

const vazioCom = (ic, titulo, texto) => `<div class="vazio"><span>${icone(ic)}</span><b>${titulo}</b><p>${texto}</p></div>`;

const DIA = 864e5;
const marcar = (chave, dias = 0) => localStorage.setItem(chave, new Date(Date.parse(hoje()) + dias * DIA).toISOString().slice(0, 10));
// Aberto numa aba do Safari: lá o iPhone pode apagar tudo depois de 7 dias sem uso
const instalar = () => navigator.standalone !== false || (localStorage.getItem('gymaster-instalar') || '') > hoje() ? '' : `<div class="cartao instalar"><b>Coloque o app na Tela de Início</b>
    <p class="fraco">Aberto no Safari, o iPhone pode apagar seus treinos e fotos. Toque em ${icone('enviar')} Compartilhar e depois em Adicionar à Tela de Início.</p>
    <button class="mini" data-a="adiarInstalar">Depois</button></div>`;
// 30 dias sem backup (ou desde o começo do uso); "Depois" adia 7 dias
function lembrete() {
  const datas = [...dados.registros, ...dados.pesos].map(x => x.data).sort();
  if (!datas.length && !localStorage.getItem('gymaster-tem-foto')) return '';
  if (!localStorage.getItem('gymaster-inicio')) localStorage.setItem('gymaster-inicio', datas[0] || hoje());
  const ultimoBackup = localStorage.getItem('gymaster-backup'), base = ultimoBackup || localStorage.getItem('gymaster-inicio');
  const dias = Math.floor((Date.parse(hoje()) - Date.parse(base)) / DIA);
  if (dias < 30 || (localStorage.getItem('gymaster-adiado') || '') > hoje()) return '';
  return `<div class="cartao lembrete"><b>Faça um backup</b><p class="fraco">${ultimoBackup ? `O último foi há ${dias} dias.` : 'Você ainda não fez nenhum.'} Sem ele, fotos e treinos se perdem se o app for apagado.</p>
    <div class="linha"><button class="mini principal" data-a="exportar">Fazer backup</button><button class="mini" data-a="adiar">Depois</button></div></div>`;
}

// Compartilhar treino: vai só o nome do treino, os exercícios, séries e repetições
function codigoTreino(t) {
  const d = { n: t.nome, i: t.itens.map(x => ({ ...x, nome: x.original || x.nome })).map(x => [x.nome, x.series, x.reps, dados.meus.find(m => m.nome === x.nome)?.grupo || '', x.descanso || 90]) };
  return `GYM1:${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))))}:FIM`;
}
// O código vem de fora: passa pela mesma limpeza do backup
function lerTreino(texto) {
  try {
    const b64 = texto.match(/GYM1:([A-Za-z0-9+/=\s]{1,40000}):FIM/)[1].replace(/\s/g, '');
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0))));
    const itens = d.i.slice(0, 40).filter(x => Array.isArray(x) && x[0]);
    const limpo = limparDados({ treinos: [{ nome: d.n, itens: itens.map(([nome, series, reps, , descanso]) => ({ nome, series, reps, descanso })) }],
      meus: itens.filter(x => x[3]).map(x => ({ nome: x[0], grupo: x[3] })) });
    const t = limpo.treinos[0];
    return t.nome && t.itens.length ? { treino: { ...t, id: novoId() }, meus: limpo.meus } : null;
  } catch { return null; }
}

const quantos = t => `${t.itens.length} ${t.itens.length === 1 ? 'exercício' : 'exercícios'}${t.dias?.length ? ' · ' + t.dias.map(d => DIAS[d]).join(', ') : ''}`;
// Altura de cada músculo no boneco: diz onde enquadrar o recorte
const ALTURA = { neck: 62, traps: 82, shoulders: 105, chest: 106, 'middle back': 115, biceps: 137, triceps: 136, lats: 148, abdominals: 172, 'lower back': 180, forearms: 190, abductors: 215, glutes: 224, adductors: 240, quadriceps: 255, hamstrings: 276, calves: 345 };
const SO_COSTAS = ['traps', 'triceps', 'calves', 'middle back', 'lats', 'lower back', 'glutes', 'hamstrings'], SO_FRENTE = ['chest', 'biceps', 'abdominals', 'quadriceps', 'adductors'];
// Recorte do boneco nos músculos do treino. cena = ilustração larga com frente e costas; sem ela, um quadrado para listas
function recorte(nomes, cena, corDe) {
  const achados = nomes.map(n => musculosDe(n)).filter(Boolean), alvos = achados.flatMap(m => m[0]).filter(k => ALTURA[k]);
  const p = new Set(alvos), s = new Set(achados.flatMap(m => m[1])), ys = alvos.map(k => ALTURA[k]);
  const centro = ys.length ? ys.reduce((a, b) => a + b) / ys.length : 106, perna = y => y > 200;
  const inteiro = !ys.length || (ys.some(perna) && !ys.every(perna));
  const vista = costas => {
    const [musculos, neutro] = costas ? [COSTAS, NEUTRO_COSTAS] : [FRENTE, NEUTRO_FRENTE];
    return corpoLado(musculos, neutro, corDe || (k => p.has(k) ? COR_PRINCIPAL : s.has(k) ? COR_SECUNDARIO : null));
  };
  const deCostas = alvos.reduce((n, k) => n + SO_COSTAS.includes(k) - SO_FRENTE.includes(k), 0) > 0;
  const lado = inteiro ? 420 : 220, y = inteiro ? 0 : Math.max(0, Math.round(centro - 105));
  const quadro = !cena ? `${100 - lado / 2} ${y} ${lado} ${lado}` : inteiro ? '0 0 360 412' : ys.every(perna) ? '-55 140 470 280' : '-55 0 470 262';
  return `<svg class="recorte ${inteiro ? 'inteiro' : ''}" viewBox="${quadro}" preserveAspectRatio="${cena ? 'xMidYMin' : 'xMidYMid'} meet" aria-hidden="true">
    ${cena ? `<g transform="translate(-10)">${vista(false)}</g><g transform="translate(170)">${vista(true)}</g>` : vista(deCostas)}</svg>`;
}
// Quanto do exercício já foi feito hoje, de 0 a 1
const parteDe = x => completo(x) ? 1 : Math.min(1, (deHoje(x.nome)?.series?.length || 0) / alvoSeries(x));
const mistura = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// Exercício que acabou de ganhar uma série: o músculo dele pisca quando a tela volta
let recemFeito = null;
// O corpo acende conforme o treino anda: contorno = vai treinar, cheio = treinado
function corProgresso(itens, traco = 1.5) {
  const p = {}, s = {}, novo = recemFeito && musculosDe(recemFeito)?.[0] || [];
  itens.forEach(x => (musculosDe(x.nome) || []).forEach((l, i) => l.forEach(k => ((i ? s : p)[k] ??= []).push(parteDe(x)))));
  const media = l => l.reduce((a, b) => a + b, 0) / l.length;
  return k => {
    if (p[k]) { const f = media(p[k]); return { cor: f >= 1 ? COR_PRINCIPAL : mistura('#3a4716', '#b4da4a', f), extra: `stroke="${COR_PRINCIPAL}" stroke-width="${traco}"${f && novo.includes(k) ? ' class="pulsa"' : ''}` }; }
    return s[k] ? mistura('#2b3317', '#56682c', media(s[k])) : null;
  };
}
// "3 séries de 8 a 12 repetições"; tempo e valores livres ficam como foram escritos
const repsTexto = it => { const r = String(it.reps).trim(); return r.replace(/^(\d+)\s*[–-]\s*(\d+)$/, '$1 a $2') + (/^[\d\s–-]+$/.test(r) ? ' repetições' : ''); };
const metaTexto = it => { const n = alvoSeries(it); return grupoDe(it.nome) === 'Cardio' ? repsTexto(it).replace(/^./, l => l.toUpperCase()) : `${n} ${n === 1 ? 'série' : 'séries'} de ${repsTexto(it)}`; };
const nomesDe = t => t.itens.map(i => i.nome);
const seriesDe = t => t.itens.reduce((n, i) => n + alvoSeries(i), 0);
// Conta 40 s por série mais o descanso. Com cardio de tempo livre não dá para prever
const minutosDe = t => t.itens.some(i => /tempo/.test(i.reps)) ? 0 : Math.round(t.itens.reduce((n, i) => n + alvoSeries(i) * (40 + (Number(i.descanso) || 90)), 0) / 60);
const fatos = t => `<span class="fatos">${[`${t.itens.length} ${t.itens.length === 1 ? 'exercício' : 'exercícios'}`, `${seriesDe(t)} ${seriesDe(t) === 1 ? 'série' : 'séries'}`, minutosDe(t) ? `${minutosDe(t)} min` : ''].filter(Boolean).join(' · ')}</span>`;
// Principais e secundários em texto, junto do desenho
const legendaMusculos = (nomes, curta) => {
  const m = nomes.map(n => musculosDe(n)).filter(Boolean), p = [...new Set(m.flatMap(x => x[0]))], s = [...new Set(m.flatMap(x => x[1]))].filter(k => !p.includes(k));
  const lista = l => l.map(k => NOMES_MUSCULOS[k]).filter(Boolean).join(', ');
  return p.length ? `<span class="resumo-musculos-texto"><span><i class="cor-p"></i>${lista(p)}</span>${s.length && !curta ? `<span><i class="cor-s"></i>${lista(s)}</span>` : ''}</span>` : '';
};
// Na aba Treino a linha leva a treinar; na aba Montar, a editar
const linhaTreino = (t, montar) => `<button class="treino" data-a="abrirTreino" data-id="${t.id}" aria-label="${montar ? 'Editar' : 'Treinar'} ${esc(t.nome)}">
    <span class="quadro">${recorte(nomesDe(t))}</span><span class="cresce"><b>${esc(t.nome)}</b><small>${quantos(t)}</small></span>${icone('seta')}</button>`;
// Cartaz do topo: o boneco aceso nos músculos do treino
const heroi = (t, rotulo, acao, classe = '') => {
  const feitos = t.itens.filter(completo).length, n = t.nome.length;
  return `<div class="heroi ${classe}" data-id="${t.id}"><button class="so" data-a="abrirTreino" data-id="${t.id}"><span class="rotulo">${rotulo}</span><b class="nome ${n > 34 ? 'enorme' : n > 20 ? 'longo' : ''}">${esc(t.nome)}</b>
    ${feitos ? `<span class="andamento"><small>${feitos} de ${t.itens.length} ${feitos === 1 && t.itens.length === 1 ? 'feito' : 'feitos'}</small><span class="segs">${t.itens.map(x => `<i class="${completo(x) ? 'ok' : ''}"></i>`).join('')}</span></span>` : t.itens.length ? fatos(t) : ''}
    <span class="palco">${recorte(nomesDe(t), true, corProgresso(t.itens))}</span></button>
    <button class="principal largo" data-a="${acao || feitos || !t.itens.length ? 'abrirTreino' : 'treinar'}" data-id="${t.id}">${acao || (feitos === t.itens.length && feitos ? 'Ver treino' : feitos ? 'Continuar' : 'Treinar')}</button></div>`;
};
const heroiVazio = () => `<div class="heroi"><b class="nome longo">Cada treino acende um músculo</b>
    <span class="fatos">Escolha os exercícios e anote suas cargas.</span><span class="palco">${recorte([], true)}</span><button class="principal largo" data-a="irMontar">Montar meu treino</button></div>`;
// Nenhum treino com músculo descansado: mostra quem está se recuperando
const heroiFolga = () => `<div class="heroi folga"><b class="nome longo">Hoje vale descansar</b>
    <span class="fatos">Os músculos dos seus treinos ainda estão se recuperando.</span><span class="palco">${recorte([...new Set(dados.registros.filter(r => Date.parse(hoje()) - Date.parse(r.data) < 2 * DIA).map(r => r.nome))], true)}</span></div>`;
// A semana como fita de recortes: cada dia mostra o músculo do treino marcado
function planoSemana() {
  if (!dados.treinos.some(t => t.dias?.length)) return '';
  return `<div class="plano-semana">${[...'STQQSSD'].map((letra, i) => {
    const t = dados.treinos.find(x => x.dias?.includes(i));
    return `<div class="${i === diaSemana() ? 'hoje' : ''}"><small>${letra}</small>${t ? `<button data-a="abrirTreino" data-id="${t.id}" aria-label="${DIAS[i]}: ${esc(t.nome)}">${recorte(nomesDe(t))}</button>` : `<span role="img" aria-label="${DIAS[i]}: livre"></span>`}</div>`;
  }).join('')}</div>`;
}

// Aba Treino: escolher, iniciar e fazer. Nada é montado aqui.
function telaTreinos() {
  const t = dados.treinos.find(t => t.id === aberto);
  if (!t) {
    const andando = dados.treinos.find(x => x.id === emAndamento()?.treino), deHojeT = treinosDeHoje().filter(x => x !== andando);
    const pronto = x => x.itens.length && x.itens.every(completo), sugerido = !andando && !deHojeT.length && sugestao(corpoAtual()).t;
    const faltam = x => x.itens.filter(i => !completo(i)).length;
    // Começou hoje e não terminou: é ele que aparece, não um descanso ou outra sugestão
    const comecado = !andando && pelaMetade();
    const capa = andando || comecado || deHojeT.find(x => !pronto(x)) || deHojeT[0] || sugerido;
    const tambem = deHojeT.filter(x => x !== capa), outros = dados.treinos.filter(x => x !== capa && !tambem.includes(x));
    const data = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace('-feira', '');
    return `<header class="abertura"><div>${marca}<h1>${data}</h1></div>${botaoPerfil()}</header>
    ${!dados.treinos.length ? heroiVazio() : !capa ? (dados.treinos.some(x => x.itens.length) ? heroiFolga() : '') : capa === andando ? heroi(capa, 'Em andamento', 'Continuar', 'andando')
      : capa === comecado ? heroi(capa, faltam(capa) === 1 ? 'Falta 1 exercício' : `Faltam ${faltam(capa)} exercícios`, 'Continuar')
      : capa === sugerido ? heroi(capa, 'Sugestão para hoje', '', 'sugerido') : heroi(capa, pronto(capa) ? 'Concluído hoje' : 'Treino de hoje')}
    ${tambem.length ? `<h2>Também hoje</h2><div class="pilha">${tambem.map(x => linhaTreino(x)).join('')}</div>` : ''}
    ${semana()}
    ${outros.length ? `<h2>${capa ? 'Outros treinos' : 'Escolha o treino'}</h2><div class="pilha">${outros.map(x => linhaTreino(x)).join('')}</div>` : ''}
    ${cartaoCorpo()}
    ${lembrete()}`;
  }
  const feitos = t.itens.filter(completo).length, atual = t.itens.findIndex(x => !completo(x));
  const comecou = emAndamento()?.treino === t.id || t.itens.some(x => deHoje(x.nome));
  const tudo = !!t.itens.length && feitos === t.itens.length, corrido = emAndamento()?.treino === t.id;
  const voltar = `<button class="redondo" data-a="voltar" aria-label="Voltar">${icone('voltar')}</button>`;
  const atalhos = `<a class="botao redondo" href="spotify:" aria-label="Abrir o Spotify">${icone('musica')}</a><button class="redondo" data-a="descansar" aria-label="Descanso">${icone('relogio')}</button>
    <button class="redondo" data-a="editarTreino" aria-label="Editar este treino">${icone('lapis')}</button>`;
  const conta = comecou && t.itens.length ? `<span class="conta" role="img" aria-label="${feitos} de ${t.itens.length} exercícios feitos"><b>${feitos}</b>/${t.itens.length}</span>` : '';
  const segs = `<div class="segs">${t.itens.map(x => `<i class="${completo(x) ? 'ok' : ''}" style="--p:${Math.round(parteDe(x) * 100)}%"></i>`).join('')}</div>`;
  const s = emAndamento();
  // Com o treino correndo, tudo cabe numa linha só: tempo, nome, música, opções e finalizar
  const cabeca = corrido ? `<header class="cronometro corrida"><div class="linha">${voltar}<div class="tempo"><p><b id="cronometro" data-crono>${relogioTexto(Date.now() - s.inicio)}</b>${s.meta ? `<small>de ${s.meta} min</small>` : ''}</p><div><h1>${esc(t.nome)}</h1>${conta}</div></div>
    <a class="botao redondo" href="spotify:" aria-label="Abrir o Spotify">${icone('musica')}</a><button class="redondo" data-a="menuCorrida" aria-label="Opções do treino">${icone('pontos')}</button><button class="mini" data-a="finalizarTreino">Finalizar</button></div>${segs}</header>` : `<div class="linha barra-topo">${voltar}
    <div class="linha">${atalhos}</div></div>
    <header class="cabeca-treino ${comecou ? 'compacta' : ''}"><div class="cresce"><h1 class="${t.nome.length > 24 ? 'longo' : ''}">${esc(t.nome)}</h1>${t.itens.length && !comecou ? fatos(t) : ''}</div>${comecou || !t.itens.length ? '' : `<button class="so" data-a="musculosTreino" aria-label="Músculos deste treino">${miniCorpo(nomesDe(t))}</button>`}${conta}</header>`;
  return `${cabeca}
    ${comecou && t.itens.length && !corrido ? `<div class="progresso">${segs}</div>` : ''}
    ${tudo ? `<div class="concluido">${icone('certo')}<b>Treino concluído</b></div><div class="palco">${recorte(nomesDe(t), true)}</div><button class="principal largo" data-a="resumo">Ver resumo do treino</button>` : cartaoCronometro(t)}
    ${t.itens.map((it, i) => {
      const a = anterior(it.nome), h = deHoje(it.nome), feito = completo(it), ja = h?.series?.length || 0, melhor = r => r?.carga != null ? `${fmt(r.carga)} kg` : '';
      const botao = `<button class="marcar" data-a="registrar" data-i="${i}" aria-label="${feito ? 'Feito. Mudar séries' : `Anotar série ${ja + 1}`}">${feito ? icone('certo') : ja ? `${ja}/${alvoSeries(it)}` : 'Anotar'}</button>`;
      const selo = recorde(it.nome) ? '<span class="tag recorde">Recorde</span>' : '';
      if (i === atual && comecou) {
        // Sabendo a carga, salvar a série é um toque; tocar nos números abre a janela para mudar
        const s = serieSugerida(it, ja), cardio = grupoDe(it.nome) === 'Cardio', conselho = !ja && dica(it, a);
        // Com conselho de subir a carga, repetir a antiga num toque seria contraditório
        const igual = a?.series?.[ja], passo = cardio ? 'Cardio' : `Série ${ja + 1} de ${alvoSeries(it)}${s && igual && igual.kg === s.kg && igual.reps === s.reps ? ' · igual à última vez' : ''}`, pronta = s?.reps != null && !cardio && (!conselho || a.carga == null);
        const corpo = comecou ? `<button class="so" data-a="musculosTreino" aria-label="Músculos deste treino">${miniCorpo([], corProgresso(t.itens, 4))}</button>` : '';
        return `<div class="exercicio exec atual">
        <div class="cena"><button class="so vitrine" data-a="como" data-n="${esc(it.nome)}" aria-label="Como fazer ${esc(it.nome)}">${animacaoDe(it.nome) ? bonecoDe(it.nome, false) : foto(it.nome)}</button>
          <div class="legenda-foto"><b class="nome-atual">${esc(it.nome)}</b><p class="alvo"><span>${esc(metaTexto(it))}</span>${selo}</p></div></div>
        ${conselho ? `<p class="dica">${conselho}</p>` : ''}
        ${pronta ? `<div class="proxima"><button class="so marcar valores" data-a="registrar" data-i="${i}" aria-label="${passo}: ${serieTexto(s)}. Toque para mudar"><small>${passo}</small><span>${s.kg != null ? `<b>${fmt(s.kg)}</b> kg <i>×</i> ` : ''}<b>${s.reps}</b>${s.kg != null ? '' : ' reps'}${icone('lapis')}</span></button>${corpo}</div>
        <button class="rapido principal largo" data-a="salvarRapido" data-i="${i}">Salvar série ${ja + 1}</button>`
        : `<div class="proxima"><p><small>${passo}</small>${cardio ? 'Faça no seu ritmo.' : melhor(a) ? `Última vez: ${melhor(a)}` : a ? `Última vez: ${serieTexto(a.series?.[0] || {}) || 'feito'}` : EQUIPAMENTO[it.nome] === 'Peso do corpo' ? 'Primeira vez. Vá com calma.' : 'Primeira vez. Comece com pouca carga.'}</p>${corpo}</div>${botao.replace(/>Anotar<|>\d+\/\d+</, cardio ? '>Marcar como feito<' : `>Anotar série ${ja + 1}<`)}`}
        <div class="ajudas"><button class="link" data-a="como" data-n="${esc(it.nome)}">Como fazer</button>${linhaTroca(it, i)}</div></div>`;
      }
      const n = h?.series?.length, sub = feito ? [n ? `${n} ${n === 1 ? 'série' : 'séries'}` : 'Feito', melhor(h)] : [`${esc(it.series)} × ${esc(it.reps)}`, melhor(a) && `última ${melhor(a)}`];
      return `<div class="exercicio exec ${feito ? 'feito' : ''}">
        <button class="so" data-a="como" data-n="${esc(it.nome)}" aria-label="Como fazer ${esc(it.nome)}">${foto(it.nome)}</button>
        <div class="cresce"><b>${esc(it.nome)}</b><small>${sub.filter(Boolean).join(' · ')}</small>${it.original ? `<button class="link" data-a="desfazerTroca" data-i="${i}">No lugar de ${esc(it.original)}. Desfazer</button>` : ''}${selo}</div>${botao}</div>`;
    }).join('') || `${vazioCom('halter', 'Treino vazio', 'Escolha os exercícios na aba Montar.')}<button class="principal largo" data-a="editarTreino">Montar este treino</button>`}
    ${feitos && !tudo && !corrido ? '<button class="largo discreto" data-a="resumo">Ver resumo do treino</button>' : ''}
    `;
}

// Aba Montar: criar e editar os treinos
function telaMontar() {
  const t = dados.treinos.find(t => t.id === aberto);
  if (!t) return `<header><h1>Meus treinos</h1></header>${planoSemana()}
    ${dados.treinos.length ? `<div class="pilha">${dados.treinos.map(x => linhaTreino(x, true)).join('')}</div>` : vazioCom('lapis', 'Nenhum treino ainda', 'Crie o primeiro e escolha os exercícios.')}
    <button class="principal largo" data-a="novoTreino">Novo treino</button>
    <button class="largo discreto" data-a="receberTreino">Receber treino de um amigo</button>`;
  return `<div class="linha barra-topo"><button class="redondo" data-a="voltar" aria-label="Voltar">${icone('voltar')}</button>
    <button class="redondo" data-a="menuTreino" aria-label="Opções do treino">${icone('pontos')}</button></div>
    <header class="cabeca-treino"><div class="cresce"><small>Editando</small><h1 class="${t.nome.length > 24 ? 'longo' : ''}">${esc(t.nome)}</h1>${t.itens.length ? fatos(t) + legendaMusculos(nomesDe(t), true) : ''}</div>${t.itens.length ? `<button class="so" data-a="musculosTreino" aria-label="Músculos deste treino">${miniCorpo(nomesDe(t))}</button>` : ''}</header>
    ${t.itens.length ? `<div class="sequencia">${t.itens.map((it, i) => `<div class="exercicio montagem">
        <button class="editavel" data-a="editarItem" data-i="${i}">${foto(it.nome)}<span class="cresce"><b>${esc(it.nome)}</b><small>${esc(it.series)} × ${esc(it.reps)} · ${it.descanso || 90} s</small></span></button>
        ${t.itens.length > 1 ? `<button class="punho" data-i="${i}" aria-label="Arrastar ${esc(it.nome)} para mudar a ordem">${icone('punho')}</button>` : ''}</div>`).join('')}</div>`
      : vazioCom('halter', 'Treino vazio', 'Escolha os exercícios deste treino.')}
    ${t.itens.length ? `<button class="largo" data-a="escolher">Escolher exercícios</button>
    <div class="lista"><button data-a="diasTreino">${icone('calendario')}<span class="cresce">Dias da semana<small>${t.dias?.length ? t.dias.map(d => DIAS[d]).join(', ') : 'Escolha quando fazer este treino.'}</small></span>${icone('seta')}</button></div>
    <button class="principal largo" data-a="fazerTreino">Ir treinar</button>` : '<button class="principal largo" data-a="escolher">Escolher exercícios</button>'}
    `;
}

const topo = (titulo, voltar = '') => `<div class="linha topo">${voltar ? `<button class="redondo" data-a="grupo" data-g="${voltar}" aria-label="Voltar aos exercícios">${icone('voltar')}</button>` : ''}<h2 class="cresce">${esc(titulo)}</h2><button class="redondo" data-a="fechar" aria-label="Fechar">${icone('fechar')}</button></div>`;

let rolagem = 0, buscaAntes = '';
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let equipFiltro = '';
const etiqueta = n => [Object.hasOwn(EQUIPAMENTO, n) && EQUIPAMENTO[n] || 'Criado por você', ...(musculosDe(n)?.[0] || []).slice(0, 2).map(k => NOMES_MUSCULOS[k])].join(' · ');
// A busca aceita as palavras em qualquer ordem, no nome, no músculo ou no equipamento, e alguns apelidos
const APELIDOS = { bike: 'bicicleta', barriga: 'abdomen', abdominais: 'abdomen', bunda: 'gluteos', bumbum: 'gluteos', batata: 'panturrilha', coxa: 'pernas', asa: 'dorsais', corrida: 'esteira', correr: 'esteira', aparelho: 'maquina', cabo: 'polia', cross: 'polia' };
function procurar(l, busca) {
  const palavras = semAcento(busca).split(/[^a-z0-9]+/).filter(Boolean).map(p => APELIDOS[p] || p).map(p => p.length > 4 ? p.replace(/s$/, '') : p);
  const achados = [];
  for (const g in l) for (const n of l[g]) {
    const nome = semAcento(n), tudo = semAcento([n, g, EQUIPAMENTO[n] || '', ...(musculosDe(n)?.[0] || []).map(k => NOMES_MUSCULOS[k])].join(' ')).split(/[^a-z0-9]+/);
    if (nome.includes(semAcento(busca)) || palavras.length && palavras.every(p => tudo.some(x => x.startsWith(p)))) {
      // Primeiro o grupo procurado, depois o nome, depois quem só trabalha o músculo
      const grupo = semAcento(g);
      achados.push([n, g, palavras.length && palavras.every(p => grupo.startsWith(p)) ? 0 : palavras.every(p => nome.includes(p)) ? 1 : 2]);
    }
  }
  return achados.sort((a, b) => a[2] - b[2]);
}
function cartoes(grupo, busca) {
  const t = dados.treinos.find(t => t.id === aberto), l = lista();
  const todos = (busca ? procurar(l, busca) : l[grupo].map(n => [n, grupo]))
    .filter(([n]) => !equipFiltro || EQUIPAMENTO[n] === equipFiltro);
  // A busca mostra até 40 por vez, para não baixar centenas de fotos de uma vez
  const itens = busca ? todos.slice(0, 40) : todos;
  return (todos.length ? `<p class="conta">${todos.length} ${todos.length === 1 ? 'exercício' : 'exercícios'}</p>` : '') + itens.map(([n, g]) => {
    const tem = t.itens.some(i => i.nome === n);
    return `<div class="item ${tem ? 'marcado' : ''}">
      <button class="so" data-a="como" data-n="${esc(n)}" data-g="${grupo}" aria-label="Como fazer ${esc(n)}">${foto(n, 'capa')}<span class="cresce"><b>${esc(n)}</b><small>${etiqueta(n)}</small></span></button>
      <button class="marca-add" aria-pressed="${tem}" aria-label="${tem ? 'Tirar' : 'Adicionar'} ${esc(n)}" data-a="alternar" data-g="${g}" data-n="${esc(n)}">${icone(tem ? 'certo' : 'mais')}</button></div>`;
  }).join('') + (todos.length > itens.length ? '<p class="fraco">Há mais resultados. Continue digitando.</p>' : '')
    || `<p class="fraco">${equipFiltro ? `Nada em "${equipFiltro}" aqui. Toque em "Todos" ou escolha outro grupo.` : 'Nada encontrado. Confira a escrita ou crie o exercício abaixo.'}</p>`;
}

function escolher(grupo) {
  const t = dados.treinos.find(t => t.id === aberto);
  abrir(`<div class="fixo">${topo('Exercícios')}
    <div class="campo-busca">${icone('busca')}<input id="busca" type="search" placeholder="Buscar exercício" aria-label="Buscar exercício" data-g="${grupo}" autocomplete="off"></div>
    <div class="chips grupos">${Object.keys(EXERCICIOS).map(g => `<button class="mini" aria-pressed="${g === grupo}" data-a="grupo" data-g="${g}">${g}</button>`).join('')}</div>
    <div class="chips equipamentos" role="group" aria-label="Equipamento">${['', ...EQUIPAMENTOS].map(e => `<button class="mini" aria-pressed="${e === equipFiltro}" data-a="equip" data-e="${e}" data-g="${grupo}">${e || 'Todos'}</button>`).join('')}</div></div>
    <div class="catalogo">${cartoes(grupo, '')}</div>
    <div class="criar"><label for="meu"><b>Não achou?</b> Crie o exercício.</label>
    <input id="meu" maxlength="60" placeholder="Nome do exercício">
    <div class="linha"><select id="meuGrupo" aria-label="Músculo que ele trabalha"><option value="">Qual músculo?</option>${Object.keys(EXERCICIOS).map(g => `<option ${g === grupo ? 'selected' : ''}>${g}</option>`).join('')}</select><button data-a="criarMeu">Criar</button></div></div>
    <div class="rodape"><button class="principal largo" data-a="fechar">Concluir (${t.itens.length})</button></div>`);
  janela.classList.add('alta');
  janela.querySelectorAll('.chips [aria-pressed=true]').forEach(aceso => { aceso.parentNode.scrollLeft = aceso.offsetLeft - 60; });
}
document.addEventListener('input', e => {
  if (e.target.id !== 'busca') return;
  const g = e.target.dataset.g, busca = e.target.value.trim();
  $('.catalogo', janela).innerHTML = cartoes(g, busca);
  // A busca olha todos os músculos: nenhuma aba fica acesa, e criar pergunta o músculo
  janela.querySelectorAll('.grupos button').forEach(b => b.setAttribute('aria-pressed', !busca && b.dataset.g === g));
  $('#meu').value = busca; $('#meuGrupo').value = busca ? '' : g;
});
janela.addEventListener('close', () => janela.classList.remove('alta'));

// Pílulas ligadas a um select escondido: o select guarda o valor, os botões são o que se vê
const pilulas = (id, opcoes, atual, rotulo, extra = '') => `<div class="pilulas" role="group" aria-label="${rotulo}"><select id="${id}" ${extra} tabindex="-1" aria-hidden="true">${opcoes.map(([v, t]) => `<option value="${v}" ${v === atual ? 'selected' : ''}>${t}</option>`).join('')}</select>
  ${opcoes.map(([v, t]) => `<button type="button" data-pilula="${id}" data-v="${v}" aria-pressed="${v === atual}">${t}</button>`).join('')}</div>`;
// Botões − e +: as repetições andam pelas faixas mais usadas
const FAIXAS = ['1–3', '3–5', '4–6', '6–8', '8–10', '8–12', '10–12', '12–15', '15–20', '20–30'];
function passoReps(v, d) {
  v = v.trim().replace(/\s*(-|–|a)\s*/, '–');
  if (/^\d+$/.test(v)) return String(Math.max(1, +v + d));
  const i = FAIXAS.indexOf(v), m = v.match(/^(\d+)–(\d+)$/);
  if (i >= 0) return FAIXAS[Math.max(0, Math.min(FAIXAS.length - 1, i + d))];
  return m ? (+m[1] + d < 1 ? v : `${+m[1] + d}–${+m[2] + d}`) : '8–12';
}
// Reflete os campos nos botões e estima o tempo do exercício
function ajustarItem() {
  const s = $('#series', janela), r = $('#reps', janela), t = $('#tempoItem', janela);
  if (!t) return;
  const n = parseInt(s.value) || 0, seg = n * 40 + Math.max(0, n - 1) * Number($('#descansoItem').value);
  janela.querySelectorAll('[data-passo][data-campo=series]').forEach(b => { b.disabled = b.dataset.passo < 0 ? n <= 1 : n >= 10; });
  janela.querySelectorAll('[data-reps]').forEach(b => b.setAttribute('aria-pressed', b.dataset.reps === r.value.trim()));
  r.classList.toggle('longo', r.value.length > 5);
  t.textContent = t.dataset.cardio ? '' : n ? `Cerca de ${Math.max(1, Math.round(seg / 60))} min neste exercício` : '';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pilula],[data-passo],[data-reps],[data-fase],[data-un]');
  if (!b) return;
  const d = b.dataset;
  if (d.pilula) { const c = $('#' + d.pilula); c.value = d.v; c.dispatchEvent(new Event('change', { bubbles: true })); }
  if (d.passo) { const c = $('#' + d.campo); c.value = d.campo === 'series' ? Math.max(1, Math.min(10, (parseInt(c.value) || 0) + Number(d.passo))) : passoReps(c.value, Number(d.passo)); }
  if (d.reps) $('#reps').value = d.reps;
  if (d.un) { const c = $('#mUn'), outra = d.un === 'outra'; c.hidden = !outra; c.value = outra ? '' : d.un; if (outra) c.focus(); }
  if (d.fase) { $('.demo', janela).dataset.ver = d.fase; janela.querySelectorAll('[data-fase]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  ajustarItem(); ajustarUnidade();
});
janela.addEventListener('scroll', () => $('.sobre', janela)?.classList.toggle('rolou', janela.scrollTop > janela.clientWidth * .7), { passive: true });
const ajustarUnidade = () => janela.querySelectorAll('[data-un]').forEach(b => b.setAttribute('aria-pressed', b.dataset.un === ($('#mUn').hidden ? $('#mUn').value.trim() : 'outra')));
document.addEventListener('input', e => { if (['series', 'reps'].includes(e.target.id)) ajustarItem(); if (e.target.id === 'mUn') ajustarUnidade(); });
document.addEventListener('change', async e => {
  const el = e.target;
  document.querySelectorAll(`[data-pilula="${el.id}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === el.value));
  if (el.id === 'descansoItem') ajustarItem();
  if (el.dataset.c) { const [a, z] = [...document.querySelectorAll('.compara select')].map(s => s.value), f = await listaFotos(); $('#difFotos').innerHTML = diferenca(f.find(x => x.id === a), f.find(x => x.id === z)); }
});

const ANGULOS = { frente: 'Frente', costas: 'Costas', direito: 'Lado direito', esquerdo: 'Lado esquerdo' };
const curto = nome => nome.replace('Lado d', 'D').replace('Lado e', 'E');
let anguloVer = 'frente', diaFotos = null;

const pesoDe = dia => dados.pesos.find(p => p.data === dia)?.kg;
// Etiqueta com o peso do dia, no canto da foto
const selo = (dia, id = '') => `<i class="selo" ${id ? `id="${id}"` : ''} ${pesoDe(dia) ? '' : 'hidden'}>${pesoDe(dia) ? String(pesoDe(dia)).replace('.', ',') + ' kg' : ''}</i>`;
const campoData = (valor, atributos) => `<div class="data"><span>${br(valor)}</span><input type="date" value="${valor}" ${atributos}></div>`;
function anotarPeso(dia, valor) {
  const kg = num(valor);
  if (kg === null) return true;
  // Sem a vírgula, 71,6 vira 716
  if (kg < 20 || kg > 350) { aviso('Confira o peso. Exemplo: 71,6'); return false; }
  dados.pesos = [...dados.pesos.filter(p => p.data !== dia), { data: dia, kg }].sort((a, b) => a.data.localeCompare(b.data));
  return true;
}

const diaTexto = iso => iso === hoje() ? 'Hoje' : new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', ...(iso.slice(0, 4) === hoje().slice(0, 4) ? {} : { year: 'numeric' }) });
// Quanto tempo e quanto peso separam as duas fotos comparadas
function diferenca(a, z) {
  if (!a || !z) return '';
  const dias = Math.round(Math.abs(Date.parse(z.data) - Date.parse(a.data)) / DIA), p = pesoDe(a.data), q = pesoDe(z.data), kg = p && q ? Math.round((q - p) * 10) / 10 : null;
  return `<span><b>${dias}</b> ${dias === 1 ? 'dia' : 'dias'}</span>${kg != null ? `<span><b>${kg > 0 ? '+' : ''}${fmt(kg)}</b> kg</span>` : ''}`;
}
// Silhueta que mostra a pose de cada ângulo nas vagas vazias
const PERFIL = 'M100 8C86 8 78 18 78 32C78 42 82 48 86 53C87 62 84 70 79 78C71 90 68 104 69 120C70 138 77 150 78 166C78 180 68 190 66 206C65 222 72 234 74 250C76 268 80 284 78 302C72 322 76 350 82 378C82 388 80 394 80 400C80 404 84 405 90 405H126C130 405 130 399 126 397C118 393 106 388 102 378C102 352 108 330 106 306C110 284 120 254 118 222C117 204 112 190 113 172C115 156 127 138 126 116C125 98 114 88 110 76C109 70 110 65 112 63C118 63 121 60 120 54L120 47L124 44L119 34C119 18 112 8 100 8Z';
const pose = k => `<svg class="pose" viewBox="0 0 200 412" aria-hidden="true">${k === 'frente' || k === 'costas'
  ? [0, 1].map(v => `<g${v ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="${SILHUETA}"/><path d="${CABECA}"/></g>`).join('') + (k === 'costas' ? '<path class="risco" d="M100 84V196M82 108C86 124 90 132 95 136M118 108C114 124 110 132 105 136"/>' : '<path class="risco" d="M100 92V134M72 126C82 138 94 138 100 132C106 138 118 138 128 126M100 142V190"/>')
  : `<g${k === 'esquerdo' ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="${PERFIL}"/><path class="risco braco" d="M86 104C79 126 82 148 87 166C90 188 96 206 98 226C100 234 108 234 109 226C110 204 107 186 105 166C109 146 110 124 105 104"/></g>`}</svg>`;
// Os quatro espaços de um dia: com foto, abre; vazio, adiciona
const quadro = (f, dia, classe = '') => `<div class="angulos ${classe}">${Object.entries(ANGULOS).map(([k, nome]) => {
  const x = f.findLast(x => x.data === dia && x.angulo === k);
  return x ? `<button class="vaga cheia" data-a="verFoto" data-id="${x.id}"><img src="${x.img}" alt="${nome}, ${br(dia)}">${selo(dia)}<span>${curto(nome)}</span></button>`
    : `<button class="vaga" data-a="camera" data-k="${k}" data-dia="${dia}" aria-label="Tirar foto: ${nome}, ${br(dia)}">${pose(k)}<span>${curto(nome)}</span></button>`;
}).join('')}</div>`;

let diasVistos = 8, comparando = {};
async function telaFotos() {
  if (trava() && !liberado) return `<header><h1>Minhas fotos</h1></header><div class="pg-fotos"></div>
    ${vazioCom('cadeado', 'Fotos protegidas', 'Digite a senha para ver.')}
    <button class="principal largo" data-a="desbloquear">Desbloquear</button><button class="largo" data-a="esqueci">Esqueci a senha</button>`;
  const f = await listaFotos(), dia = diaFotos || hoje();
  // Padrão: a primeira e a última foto. Se a pessoa escolheu outras datas, elas ficam até chegar foto nova
  const doAngulo = f.filter(x => x.angulo === anguloVer), escolha = comparando[anguloVer] || [];
  const a = doAngulo.find(x => x.id === escolha[0]) || doAngulo[0], z = doAngulo.find(x => x.id === escolha[1]) || doAngulo.at(-1);
  const [grandeA, grandeZ] = doAngulo.length > 1 ? await Promise.all([fotoInteira(a.id), fotoInteira(z.id)]) : [];
  const datas = [...new Set(f.filter(x => ANGULOS[x.angulo]).map(x => x.data))].reverse().filter(d => d !== dia);
  const soltas = f.filter(x => !ANGULOS[x.angulo]);
  const comparar = f.some(x => ANGULOS[x.angulo]) ? `<h2>Antes e depois</h2>
      <div class="segmentos">${Object.entries(ANGULOS).map(([k, nome]) => `<button aria-pressed="${k === anguloVer}" data-a="angulo" data-k="${k}">${curto(nome)}</button>`).join('')}</div>
      ${doAngulo.length > 1 ? `<div class="compara">
        <div><div class="moldura"><img id="img0" src="${grandeA}" alt="antes">${selo(a.data, 'selo0')}<em>Antes</em></div><select data-c="0" aria-label="Data de antes">${opcoes(doAngulo, a.id)}</select></div>
        <div><div class="moldura"><img id="img1" src="${grandeZ}" alt="depois">${selo(z.data, 'selo1')}<em>Depois</em></div><select data-c="1" aria-label="Data de depois">${opcoes(doAngulo, z.id)}</select></div></div>
        <div class="placar" id="difFotos">${diferenca(a, z)}</div>
        <button class="largo" data-a="deslizar">Comparar deslizando</button>`
        : '<p class="fraco">Falta mais uma foto deste ângulo para comparar.</p>'}` : '';
  const temPar = Object.keys(ANGULOS).some(k => f.filter(x => x.angulo === k).length > 1);
  const faltam = Object.keys(ANGULOS).filter(k => !f.some(x => x.data === dia && x.angulo === k)), doDia = 4 - faltam.length;
  return `<header><h1>Minhas fotos</h1><p class="privado">${icone('cadeado')} Ficam só neste celular</p></header><div class="pg-fotos"></div>
    ${temPar ? comparar : ''}
    <div class="linha titulo"><h2>${diaFotos ? diaTexto(dia) : 'Fotos de hoje'}</h2><small>${doDia} de 4</small></div>
    ${quadro(f, dia, 'fileira hoje')}
    ${faltam.length ? `<button class="principal largo" data-a="camera" data-k="${faltam[0]}" data-dia="${dia}">Tirar foto: ${ANGULOS[faltam[0]]}</button>` : ''}
    ${f.length ? '' : '<p class="fraco">Mesma luz, distância e posição ajudam a comparar.</p>'}
    <div class="ficha-dia"><div class="campo-linha"><label for="diaFotos">Data</label>${campoData(dia, `id="diaFotos" max="${hoje()}"`)}</div>
      <div class="campo-linha"><label for="pesoDia">Peso (kg)</label><input id="pesoDia" inputmode="decimal" placeholder="62,5" value="${fmt(pesoDe(dia))}"><button class="redondo" data-a="pesarDia" data-dia="${dia}" aria-label="Salvar peso">${icone('certo')}</button></div></div>
    ${temPar ? '' : comparar}
    ${datas.length ? '<h2>Linha do tempo</h2>' : ''}${datas.slice(0, diasVistos).map(d => `<section class="dia-antigo"><div class="linha"><b>${diaTexto(d)}</b>${pesoDe(d) ? `<small>${fmt(pesoDe(d))} kg</small>` : ''}</div>${quadro(f, d, 'fileira')}</section>`).join('')}${datas.length > diasVistos ? '<button class="largo" data-a="maisDias">Ver mais dias</button>' : ''}
    ${soltas.length ? `<h2>Sem ângulo</h2><p class="fraco">Toque na foto para escolher o ângulo.</p>
      <div class="grade">${soltas.map(x => `<button data-a="verFoto" data-id="${x.id}"><img src="${x.img}" alt="foto de ${br(x.data)}">${selo(x.data)}${br(x.data)}</button>`).join('')}</div>` : ''}`;
}
const opcoes = (f, sel) => f.map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${br(x.data)}</option>`).join('');

function grafico(p, o = 'Peso', un = 'kg') {
  if (p.length < 2) return '<p class="fraco">Anote em mais um dia para ver o gráfico.</p>';
  const u = p.slice(-20), v = u.map(x => x.kg), min = Math.min(...v), max = Math.max(...v);
  const dia = s => Date.parse(s), t0 = dia(u[0].data), t1 = dia(u.at(-1).data);
  // Os valores ficam numa coluna à direita, fora do caminho da linha
  const igual = max === min, y = kg => igual ? 58 : 100 - (kg - min) / (max - min) * 84;
  const xy = u.map(x => [6 + (dia(x.data) - t0) / (t1 - t0 || 1) * 264, y(x.kg)]), fim = xy.at(-1);
  const pts = xy.map(c => c.map(n => n.toFixed(1)).join(',')).join(' ');
  return `<svg class="grafico" viewBox="0 0 320 130" role="img" aria-label="${o} de ${fmt(u[0].kg)} a ${fmt(u.at(-1).kg)} ${un}">
    ${(igual ? [max] : [max, min]).map(v => `<text x="320" y="${y(v) + 4}" text-anchor="end">${fmt(Math.round(v * 10) / 10)}</text>`).join('')}
    <polyline points="${pts}"/><circle cx="${fim[0]}" cy="${fim[1]}" r="5"/>
    <text x="0" y="126">${br(u[0].data).slice(0, 5)}</text><text x="280" y="126" text-anchor="end">${br(u.at(-1).data).slice(0, 5)}</text></svg>`;
}

Object.assign(ICONES, {
  calendario: 'M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01',
  gota: 'M12 3.500c3.500 3.800 6 7.200 6 10.500a6 6 0 0 1-12 0c0-3.300 2.500-6.700 6-10.500zM9 14.500a3 3 0 0 0 2.500 2.700',
  engrenagem: 'M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM10.500 3h3l.5 2.500 1.700.9 2.400-1 1.500 2.600-1.900 1.600v1.900l1.900 1.600-1.500 2.600-2.400-1-1.700.9-.5 2.500h-3l-.5-2.500-1.700-.9-2.4 1-1.500-2.600 1.900-1.600v-1.900L4.400 8 5.900 5.400l2.400 1 1.700-.9z',
  livro: 'M12 6.500C10 5 7 4.600 4 5v13c3-.4 6 0 8 1.500 2-1.500 5-1.900 8-1.500V5c-3-.4-6 0-8 1.500zM12 6.500v13',
  deslizar: 'M12 4v16M8.500 8.500L5 12l3.500 3.500M15.500 8.500L19 12l-3.500 3.500'
});
const tituloAcao = (titulo, acao, ic, rotulo) => `<div class="linha titulo"><h2>${titulo}</h2><button class="redondo" data-a="${acao}" aria-label="${rotulo}">${icone(ic)}</button></div>`;
function telaObjetivos() {
  const p = dados.pesos, atual = p.at(-1), dif = p.length > 1 ? Math.round((atual.kg - p[0].kg) * 10) / 10 : 0;
  const semanas = p.length > 1 ? Math.round((Date.parse(atual.data) - Date.parse(p[0].data)) / DIA / 7) : 0;
  return `<header class="linha"><h1 class="cresce">Objetivos</h1><button class="redondo" data-a="ajustes" aria-label="Ajustes">${icone('engrenagem')}</button></header><div class="pg-objetivos"></div>
    <div class="peso"><h2>Peso</h2>
      ${atual ? `<div class="valor"><span class="num">${fmt(atual.kg)}</span> <small>kg</small></div>
        <p class="fraco">${p.length > 1 ? `${dif > 0 ? '+' : ''}${fmt(dif)} kg ${semanas > 1 ? `em ${semanas} semanas` : 'desde o começo'}` : diaTexto(atual.data)}</p>` : ''}${grafico(p)}${ritmo()}
      <div class="campo-acao"><input id="peso" inputmode="decimal" placeholder="Peso de hoje (kg)" aria-label="Peso de hoje em kg"><button data-a="pesar">Anotar</button></div></div>
    ${dados.usaNutri ? cartaoNutri() : ''}
    ${dados.metas.length ? tituloAcao('Metas', 'meta', 'mais', 'Nova meta') : '<h2>Metas</h2>'}
    ${dados.metas.length ? '<div class="metas">' : ''}${dados.metas.map(m => {
      const pct = m.alvo === m.inicio ? 100 : Math.max(0, Math.min(100, (m.atual - m.inicio) / (m.alvo - m.inicio) * 100));
      return `<button class="meta" data-a="meta" data-id="${m.id}"><span class="linha"><b>${esc(m.nome)}</b><span>${pct >= 100 ? icone('certo') : `${Math.round(pct)}%`}</span></span>
        <span class="barra"><i style="width:${pct}%"></i></span><small>${pct >= 100 ? 'Meta alcançada' : `${fmt(m.atual)} de ${fmt(m.alvo)} ${esc(m.un)}`}</small></button>`;
    }).join('') || '<p class="fraco">Acompanhe um número seu, como peso, braço ou carga no supino.</p>'}${dados.metas.length ? '</div>' : ''}
    ${dados.metas.length ? '' : '<button class="largo" data-a="meta">Nova meta</button>'}
    ${cartaoMedidas()}
    ${musculosDaSemana()}
    <p class="versao">Gymaster · versão 40</p><p class="versao credito">Bonecos: corpo MakeHuman (CC0) e músculos Z-Anatomy / BodyParts3D, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>`;
}

// Opções que não são progresso ficam atrás da engrenagem
const listasAjustes = () => `<div class="lista"><button data-a="guia">${icone('livro')}<span class="cresce">Guia do iniciante</span>${icone('seta')}</button>
      <button data-a="alternarNutri" role="switch" aria-checked="${!!dados.usaNutri}">${icone('gota')}<span class="cresce">Contador de proteína e água<small>Aparece em Objetivos.</small></span><span class="chave"></span></button></div>
    <p class="fraco" id="fotos-offline">${textoFotos()}</p>
    <h3>Privacidade e backup</h3>
    <div class="lista"><button data-a="senha">${icone('cadeado')}<span class="cresce">${trava() ? 'Remover senha das fotos' : 'Criar senha das fotos'}<small>${trava() ? 'Ativada neste celular.' : 'Pede uma senha para ver as fotos.'}</small></span>${icone('seta')}</button><button data-a="exportar">${icone('enviar')}<span class="cresce">Exportar backup<small>${localStorage.getItem('gymaster-backup') ? `Último: ${br(localStorage.getItem('gymaster-backup'))}.` : 'Nunca feito.'} Contém suas fotos e pesos.</small></span>${icone('seta')}</button>
      <label class="botao">${icone('receber')}<span class="cresce">Restaurar backup<small>Use só um arquivo que você mesmo exportou.</small></span>${icone('seta')}<input id="restaurar" type="file" accept=".json,application/json" hidden></label></div>`;

let redesenho = 0;
async function desenhar() {
  desfazerTrocasVencidas();
  guardarFotos();
  const ajustes = $('#ajustes', janela);
  if (ajustes && janela.open) ajustes.innerHTML = listasAjustes();
  // Marca se há fotos, para o lembrete de backup
  fotos('readonly', s => s.count()).then(n => n ? localStorage.setItem('gymaster-tem-foto', '1') : localStorage.removeItem('gymaster-tem-foto'), () => {});
  const vez = ++redesenho, album = aba === 'fotos' ? await telaFotos().catch(() => vazioCom('camera', 'Não consegui abrir as fotos', ocupado ? 'O Gymaster está aberto em outra aba. Feche a outra para ver as fotos.' : 'Feche o app e abra de novo.')) : '';
  if (vez !== redesenho) return;
  const onde = aba + (aberto || '');
  if (tela.dataset.onde !== onde) { tela.dataset.onde = onde; tela.classList.remove('entra'); void tela.offsetWidth; tela.classList.add('entra'); }
  tela.innerHTML = barraTreino() + (aba === 'treino' ? telaTreinos().replace('</header>', h => h + (aberto ? '' : instalar())) : aba === 'montar' ? telaMontar() : aba === 'perfil' ? telaPerfil() : aba === 'fotos' ? album : telaObjetivos());
  document.querySelectorAll('nav button').forEach(b => { const ativa = b.dataset.aba === aba; b.classList.toggle('ativa', ativa); ativa ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  telaAcesa();
  ajustarContinuar();
  if (janela.open) return;
  if (focar) { focar = false; $('.atual>:is(.rapido,.marcar)')?.focus({ preventScroll: true }); }
  if (recemFeito) setTimeout(() => { recemFeito = null; }, 300);
  // Terminou um exercício: a tela desce sozinha até o próximo
  if (irAoAtual) { irAoAtual = false; $('.exec.atual')?.scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth', block: 'start' }); }
}

let relogio;
// O descanso muda de lugar: dentro da janela aberta ou no rodapé da tela
const descansoEl = $('#descanso');
function descansar(segundos) {
  const ms = (typeof segundos === 'number' ? segundos : 90) * 1000;
  let fim = Date.now() + ms, total = ms;
  agendarSom(ms);
  const el = descansoEl;
  clearInterval(relogio); el.hidden = false;
  el.innerHTML = '<i></i><div class="linha"><p><small>Descanso</small><span></span></p><div><button class="mini" data-d="mais">+15 s</button> <button class="mini" data-d="pular">Pular</button></div></div>';
  el.classList.remove('acabou');
  const texto = $('span', el), barra = $('i', el);
  const passo = () => {
    const resta = Math.max(0, fim - Date.now());
    const s = Math.ceil(resta / 1000);
    texto.textContent = resta ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Próxima série';
    barra.style.width = `${resta / total * 100}%`;
    if (!resta) { clearInterval(relogio); el.classList.add('acabou'); $('small', el).textContent = 'Descanso completo'; $('[data-d=pular]', el).textContent = 'Fechar'; }
  };
  passo(); relogio = setInterval(passo, 250);
  el.onclick = e => {
    const b = e.target.closest('[data-d]');
    if (b?.dataset.d === 'mais' && fim > Date.now()) { fim += 15000; total += 15000; agendarSom(fim - Date.now()); passo(); }
    else if (b?.dataset.d === 'pular' || fim <= Date.now()) { clearInterval(relogio); pararSom(); el.hidden = true; }
  };
}

const botaoFicha = (t, n) => t.itens.some(i => i.nome === n) ? `<button class="largo" data-a="alternarFicha" data-n="${esc(n)}">${icone('certo')} No treino. Toque para tirar</button>`
  : `<button class="principal largo" data-a="alternarFicha" data-n="${esc(n)}">${icone('mais')} Adicionar ao treino</button>`;
const treinoAberto = () => dados.treinos.find(t => t.id === aberto);
// Guarda as séries de hoje de um exercício. Devolve true quando o treino acabou e o resumo abriu
let apagado = null, irAoAtual = false, desfazer = null, desfazerDe = '', focar = false;
function gravarSeries(item, series, volta) {
  desfazer = null;
  const nome = item.nome, jaEraRecorde = recorde(nome), antes = niveis(), jaCompleto = completo(item), cargas = series.map(s => s.kg).filter(k => k != null);
  dados.registros = dados.registros.filter(r => !(r.nome === nome && r.data === hoje()));
  dados.registros.push({ nome, data: hoje(), carga: cargas.length ? Math.max(...cargas) : null, series });
  const s = sessao(aberto), agora = Date.now();
  s.exercicio = nome;
  // Corrigir depois uma série já feita não aumenta o tempo; voltar após uma pausa longa soma só o que foi treinado
  if (!s.ativo && s.fim && !jaCompleto && agora - s.fim > 36e5) Object.assign(s, { soma: (s.soma || 0) + s.fim - s.inicio, inicio: agora });
  if (s.ativo || !s.fim || !jaCompleto) s.fim = agora;
  recemFeito = nome; irAoAtual ||= !jaCompleto && completo(item);
  const subiu = Object.entries(niveis()).filter(([k, n]) => n > antes[k]).map(([k, n]) => `${NOMES_MUSCULOS[k]} subiu para o nível ${n}`);
  const novidades = [!jaEraRecorde && recorde(nome) ? 'Recorde de carga em ' + nome : '', ...subiu.slice(0, 2)].filter(Boolean);
  if (novidades.length && !volta) aviso(novidades.join('. '));
  desfazer = volta || null; desfazerDe = nome;
  const acabou = treinoAberto().itens.every(completo);
  // No fim do treino o resumo já mostra recordes e o botão de desfazer
  if (acabou) fecharAviso();
  else if (volta) aviso([`Série ${series.length} salva`, ...novidades].join('. '), janela.open ? '' : 'desfazerSerie');
  if (!acabou) return false;
  encerrarTreino(); mostrarResumo(true);
  return true;
}
const acoes = {
  ajustes: () => abrir(`${topo('Ajustes')}<div id="ajustes">${listasAjustes()}</div>`),
  fechar: async (d, b) => {
    if (mexeu && b?.matches('[aria-label=Fechar]') && $('.principal:not([data-a=fechar])', janela) && !await confirmar('Sair sem salvar?', 'O que você digitou será perdido.', 'Sair sem salvar', 'perigo', 'Continuar editando')) return;
    janela.close();
  },
  voltar: () => { aberto = null; if (aba === 'perfil') aba = 'treino'; },
  abrirTreino: d => { aberto = d.id; scrollTo(0, 0); },
  treinar: async d => { aberto = d.id; scrollTo(0, 0); await desenhar(); acoes.iniciarTreino(); },
  irMontar: () => { aba = 'montar'; aberto = null; scrollTo(0, 0); },
  editarTreino: () => { aba = 'montar'; if (janela.open) janela.close(); scrollTo(0, 0); },
  fazerTreino: () => { aba = 'treino'; scrollTo(0, 0); },
  musculosTreino: () => abrir(`${topo(treinoAberto().nome)}<div class="passos">${mapaMuscular(treinoAberto().itens.map(i => i.nome), 'Músculos deste treino')}</div>`),
  novoTreino: async () => {
    const nome = await perguntar('Nome do treino', `Treino ${String.fromCharCode(65 + dados.treinos.length % 26)}`, ['Peito e tríceps', 'Costas e bíceps', 'Pernas', 'Ombros']);
    if (nome) { aberto = novoId(); dados.treinos.push({ id: aberto, nome, itens: [] }); scrollTo(0, 0); }
  },
  menuTreino: () => abrir(`${topo(treinoAberto().nome)}<button class="largo" data-a="compartilharTreino">Compartilhar com amigo</button><button class="largo" data-a="diasTreino">Dias da semana</button><button class="largo" data-a="renomearTreino">Renomear</button><button class="perigo largo" data-a="apagarTreino">Apagar treino</button>`),
  compartilharTreino: () => {
    const t = treinoAberto();
    janela.close();
    if (!t.itens.length) return aviso('Adicione exercícios antes de compartilhar');
    const texto = `Treino "${t.nome}" do Gymaster\n${t.itens.map(i => `- ${i.original || i.nome}: ${i.series} × ${i.reps}`).join('\n')}\n\nPara usar: copie esta mensagem, abra o Gymaster e toque em "Receber treino de um amigo".\nO app: ${location.origin + location.pathname}\n${codigoTreino(t)}`;
    const copiar = () => navigator.clipboard.writeText(texto).then(() => aviso('Treino copiado. Cole na conversa.'), () => aviso('Não consegui copiar o treino'));
    if (navigator.share) return navigator.share({ text: texto }).catch(e => { if (e.name !== 'AbortError') copiar(); });
    return copiar();
  },
  receberTreino: async () => {
    const texto = await dialogo(`<h2>Receber treino</h2><p class="fraco">Cole aqui a mensagem que seu amigo mandou.</p>
      <textarea id="codigo" rows="5" required aria-label="Mensagem do treino"></textarea>
      <button class="principal largo" value="ok">Continuar</button><button class="largo" value="" formnovalidate>Cancelar</button>`, () => $('#codigo').value);
    if (texto === null) return;
    const r = lerTreino(texto);
    if (!r) return aviso('Não achei um treino nessa mensagem. Copie a mensagem inteira.');
    if (!await confirmar(`Adicionar "${r.treino.nome}"?`, r.treino.itens.map(i => i.nome).join(', '), 'Adicionar treino', 'principal')) return;
    dados.meus.push(...r.meus.filter(m => !grupoDe(m.nome)));
    dados.treinos.push(r.treino);
    aviso('Treino adicionado');
  },
  renomearTreino: async () => {
    janela.close();
    const nome = await perguntar('Renomear treino', treinoAberto().nome);
    if (nome) treinoAberto().nome = nome;
  },
  desfazerApagar: () => { if (apagado) dados.treinos.splice(apagado[0], 0, apagado[1]); apagado = null; fecharAviso(); },
  apagarTreino: async () => {
    janela.close();
    if (await confirmar(`Apagar "${treinoAberto().nome}"?`, 'O histórico de cargas continua guardado.', 'Apagar treino')) {
      const i = dados.treinos.findIndex(t => t.id === aberto);
      apagado = [i, dados.treinos[i]]; dados.treinos.splice(i, 1); aberto = null;
      aviso('Treino apagado', 'desfazerApagar');
    }
  },
  como: d => {
    const p = PASTAS[d.n];
    if (d.g) { rolagem = janela.scrollTop; buscaAntes = $('#busca', janela)?.value || ''; }
    const t = d.g && treinoAberto(), feitos = dados.registros.filter(r => r.nome === d.n), cargas = feitos.map(r => r.carga).filter(k => k != null);
    const ins = INSTRUCOES[d.n];
    // Com foto, os botões flutuam sobre ela e o nome vem logo abaixo
    abrir(`<div class="fixo ${p ? 'sobre' : ''}">${p ? `<div class="linha topo">${d.g ? `<button class="redondo" data-a="grupo" data-g="${d.g}" aria-label="Voltar aos exercícios">${icone('voltar')}</button>` : ''}<b class="cresce" aria-hidden="true">${esc(d.n)}</b><button class="redondo" data-a="fechar" aria-label="Fechar">${icone('fechar')}</button></div>` : topo(d.n, d.g)}</div>
      ${p ? `<div class="demo ${animacaoDe(d.n) ? 'com-boneco' : ''}" data-ver="auto">${animacaoDe(d.n) ? bonecoDe(d.n) : `<img src="${BASE}${p}/0.jpg" alt="Posição inicial" crossorigin="anonymous"><img src="${BASE}${p}/1.jpg" alt="Posição final" crossorigin="anonymous">`}
        <div class="fases" role="group" aria-label="O que mostrar na foto">${[['auto', `${icone('tocar')} Movimento`], ['0', 'Início'], ['1', 'Fim']].map(([v, n]) => `<button data-fase="${v}" aria-pressed="${v === 'auto'}">${n}</button>`).join('')}</div></div>
      ${escolherBoneco(d.n)}<h2 class="nome-ex">${esc(d.n)}</h2>` : ''}
      <p class="sub-ex">${esc([grupoDe(d.n), Object.hasOwn(EQUIPAMENTO, d.n) ? EQUIPAMENTO[d.n] : 'Criado por você'].filter(Boolean).join(' · '))}</p>
      ${feitos.length ? `<div class="placar"><span><b>${feitos.length}</b> ${feitos.length === 1 ? 'treino' : 'treinos'}</span>${cargas.length ? `<span><b>${fmt(Math.max(...cargas))}</b> kg de recorde</span>` : ''}</div>
        <dl class="ficha historico">${[...feitos].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5).map(r => `<div><dt>${new Date(r.data + 'T12:00').toLocaleDateString('pt-BR')}</dt><dd>${r.series?.length ? seriesTexto(r.series) : r.carga != null ? `${fmt(r.carga)} kg` : 'Feito'}</dd></div>`).join('')}</dl>` : ''}
      ${ins ? `<ol class="etapas"><li><h3>Posição inicial</h3><p>${ins[0]}</p></li><li><h3>Movimento</h3><p>${ins[1]}</p></li></ol>
        <div class="evite"><h3>Evite</h3><p>${ins[2]}</p></div>${guiaCarga(d.n, feitos.length)}` : ''}
      <div class="passos ficha-musculos">${mapaMuscular(d.n)}</div>
      ${ins ? `<p class="fraco">Solte o ar na parte de força e puxe o ar na volta. Comece com pouca carga, peça para um instrutor conferir sua execução e pare se sentir dor.</p>` : ''}
      ${t ? `<div class="rodape">${botaoFicha(t, d.n)}</div>` : ''}`);
    janela.classList.add('alta');
  },
  alternarFicha: d => {
    const t = treinoAberto(), i = t.itens.findIndex(x => x.nome === d.n);
    if (i < 0) t.itens.push({ nome: d.n, series: '3', reps: grupoDe(d.n) === 'Cardio' ? 'tempo livre' : '8–12' }); else t.itens.splice(i, 1);
    $('.rodape', janela).innerHTML = botaoFicha(t, d.n);
  },
  equip: d => { const busca = $('#busca', janela).value; equipFiltro = d.e; escolher(d.g); if (busca) { $('#busca', janela).value = busca; $('#busca', janela).dispatchEvent(new Event('input', { bubbles: true })); } },
  escolher: () => { rolagem = 0; equipFiltro = ''; const t = treinoAberto(); escolher(grupoDe(t.itens[0]?.nome) || Object.keys(EXERCICIOS).find(g => semAcento(t.nome).includes(semAcento(g))) || 'Peito'); },
  grupo: d => { const voltando = !$('.catalogo', janela); escolher(d.g);
    if (voltando) {
      $('#busca', janela).value = buscaAntes;
      if (buscaAntes) $('.catalogo', janela).innerHTML = cartoes(d.g, buscaAntes.trim());
      janela.scrollTop = rolagem;
    } },
  alternar: (d, b) => {
    const t = treinoAberto(), i = t.itens.findIndex(x => x.nome === d.n), tem = i < 0;
    if (tem) t.itens.push({ nome: d.n, series: '3', reps: d.g === 'Cardio' ? 'tempo livre' : '8–12' }); else t.itens.splice(i, 1);
    // Atualiza só o cartão, sem perder a rolagem
    b.setAttribute('aria-pressed', tem); b.setAttribute('aria-label', `${tem ? 'Tirar' : 'Adicionar'} ${d.n}`); b.innerHTML = icone(tem ? 'certo' : 'mais');
    b.closest('.item').classList.toggle('marcado', tem);
    $('.rodape button', janela).textContent = `Concluir (${t.itens.length})`;
  },
  criarMeu: d => {
    const nome = $('#meu').value.trim();
    const g = $('#meuGrupo').value;
    if (!nome) { $('#meu').focus(); return aviso('Dê um nome ao exercício'); }
    if (!g) { $('#meuGrupo').focus(); return aviso('Escolha o músculo que ele trabalha'); }
    if (!Object.values(lista()).flat().includes(nome)) dados.meus.push({ nome, grupo: g });
    if (!treinoAberto().itens.some(i => i.nome === nome)) treinoAberto().itens.push({ nome, series: '3', reps: '8–12' });
    escolher(g); aviso('Exercício criado e adicionado ao treino');
  },
  editarItem: d => {
    const it = treinoAberto().itens[d.i], cardio = grupoDe(it.nome) === 'Cardio', desc = it.descanso || 90;
    const menos = (campo, nome, v) => `<button type="button" data-passo="${v}" data-campo="${campo}" aria-label="${v < 0 ? 'Diminuir' : 'Aumentar'} ${nome}">${icone(v < 0 ? 'menos' : 'mais')}</button>`;
    abrir(`<div class="linha topo cabeca-item">${foto(it.nome, 'bolinha')}<div class="cresce"><h2>${esc(it.nome)}</h2><small>${esc(etiqueta(it.nome))}</small></div><button class="redondo" data-a="fechar" aria-label="Fechar">${icone('fechar')}</button></div>
      <div class="ajustes ${cardio ? 'so-tempo' : ''}"><div class="ajuste"><label for="series">Séries</label><input id="series" inputmode="numeric" maxlength="2" value="${esc(it.series)}"><div>${menos('series', 'séries', -1)}${menos('series', 'séries', 1)}</div></div>
      <div class="ajuste"><label for="reps">${cardio ? 'Tempo' : 'Repetições'}</label><input id="reps" value="${esc(it.reps)}">${cardio ? '' : `<div>${menos('reps', 'repetições', -1)}${menos('reps', 'repetições', 1)}</div>`}</div></div>
      <div class="pilulas objetivo" role="group" aria-label="${cardio ? 'Tempos prontos' : 'Repetições por objetivo'}">${(cardio ? [['tempo livre', 'Livre'], ['10 min', '10 min'], ['20 min', '20 min'], ['30 min', '30 min']] : [['4–6', 'Força'], ['8–12', 'Massa'], ['15–20', 'Resistência']]).map(([v, n]) => `<button type="button" data-reps="${v}" aria-pressed="false">${n}${cardio ? '' : `<small>${v}</small>`}</button>`).join('')}</div>
      <div class="linha rotulo-campo"><span>Descanso entre séries</span></div>
      ${pilulas('descansoItem', [60, 90, 120, 180, ...([60, 90, 120, 180].includes(desc) ? [] : [desc])].map(s => [String(s), s < 120 || s % 60 ? s + ' s' : s / 60 + ' min']), String(desc), 'Descanso entre séries')}
      <p class="fraco centro" id="tempoItem" ${cardio ? 'data-cardio="1"' : ''}></p>
      <button class="principal largo" data-a="salvarItem" data-i="${d.i}">Salvar</button>
      <div class="atalhos"><button data-a="como" data-n="${esc(it.nome)}">Como fazer</button><button data-a="trocar" data-i="${d.i}">Trocar</button>${d.i > 0 ? `<button data-a="mover" data-i="${d.i}" data-v="-1">Subir</button>` : ''}${d.i < treinoAberto().itens.length - 1 ? `<button data-a="mover" data-i="${d.i}" data-v="1">Descer</button>` : ''}</div>
      <button class="perigo largo" data-a="tirarItem" data-i="${d.i}">Tirar do treino</button>`);
    ajustarItem();
  },
  salvarItem: d => { Object.assign(treinoAberto().itens[d.i], { series: $('#series').value, reps: $('#reps').value, descanso: Number($('#descansoItem').value) }); janela.close(); },
  tirarItem: async d => {
    janela.close();
    if (await confirmar('Tirar do treino?', treinoAberto().itens[d.i].nome, 'Tirar')) treinoAberto().itens.splice(d.i, 1);
  },
  registrar: d => {
    const it = treinoAberto().itens[d.i], nome = it.nome;
    sessao(aberto);
    if (grupoDe(nome) === 'Cardio') return abrir(`${topo(nome)}<button class="principal largo" data-a="salvarCarga" data-i="${d.i}">Marcar como feito</button>`);
    const r = deHoje(nome), a = anterior(nome), n = Math.max(alvoSeries(it), r?.series?.length || 0), graf = evolucao(nome);
    const antes = i => serieAntes(it, i), sug = i => serieSugerida(it, i);
    const prox = proximo(treinoAberto(), Number(d.i)), desc = it.descanso || 90, meta = `Meta: ${repsTexto(it)}`, corporal = EQUIPAMENTO[nome] === 'Peso do corpo';
    const texto = a ? (a.carga != null ? `${fmt(a.carga)} kg` : 'feito') : '';
    abrir(`<div class="linha topo topo-serie">${foto(nome, 'bolinha')}<div class="cresce"><h2>${esc(nome)}</h2><small class="pausa-plano">Descanso ${Math.floor(desc / 60)}:${String(desc % 60).padStart(2, '0')}</small></div><button class="redondo" data-a="fechar" aria-label="Fechar">${icone('fechar')}</button></div>
      ${dica(it, a) ? `<p class="dica">${dica(it, a)}</p>` : ''}
      <div id="series-lista" class="${corporal ? 'corporal' : ''}" data-alvo="${parseInt(it.reps) || 10}" data-meta="${esc(meta)}">${Array.from({ length: n }, (_, i) => linhaSerie(i, r?.series?.[i], antes(i), sug(i), meta)).join('')}</div>
      <div class="linha acoes-serie"><button class="mini" data-a="maisSerie">${icone('mais')} Série</button>${desfazer && desfazerDe === nome && r ? '<button class="mini" data-a="desfazerAqui">Desfazer série</button>' : `<button class="mini" data-a="ocupado" data-i="${d.i}">Aparelho ocupado</button>`}
        ${a ? `<button class="mini" data-a="repetir">Igual à última</button>` : ''}</div>
      ${!a && !r && CONTA_PESO[EQUIPAMENTO[nome]] ? `<p class="fraco">${CONTA_PESO[EQUIPAMENTO[nome]]}</p>` : ''}
      ${a && !a.series?.length ? `<p class="fraco">Da última vez: ${texto}</p>` : ''}
      ${graf.length > 1 && completo(it) ? `<h3>Evolução da carga</h3>${grafico(graf, 'Carga')}` : ''}
      <div class="rodape">${completo(it) && prox >= 0
        ? `<button class="principal largo" data-a="salvarCarga" data-i="${d.i}" data-p="${prox}"><span>Próximo: ${esc(treinoAberto().itens[prox].nome)}</span> ${icone('seta')}</button>
          <button class="largo" data-a="salvarCarga" data-i="${d.i}">Salvar alterações</button>`
        : `<button class="principal largo" data-a="salvarCarga" data-i="${d.i}"><span><i id="salvar-rotulo">Salvar série</i><small id="serie-resumo"></small></span></button>`}</div>`);
    $('#series-lista .serie:not(.salva)', janela)?.classList.add('ativa');
    ajustarSeries();
  },
  // Botões − e +: partem do valor digitado, da sugestão ou do alvo do treino
  soma: (d, b) => {
    const l = b.closest('.serie'), c = $('.' + d.c, l), v = num(c.value) ?? ('sem' in c.dataset ? null : num(c.placeholder)), passo = Number(d.v);
    salvoEm = 0; delete c.dataset.limpo;
    c.value = fmt(v === null && d.c === 's-reps' ? Number(l.parentNode.dataset.alvo) : Math.round(Math.max(0, (v ?? 0) + passo) * 100) / 100);
    ajustarSeries();
  },
  maisSerie: () => {
    const l = $('#series-lista');
    if (l.children.length >= 10) return;
    l.insertAdjacentHTML('beforeend', linhaSerie(l.children.length, null, null, lerSerie(l.lastElementChild), l.dataset.meta));
    if (!$('.serie:not(.salva):not(:last-child)', l)) abrirSerie(l.lastElementChild);
    ajustarSeries();
  },
  // Preenche os campos vazios com o que está em cinza (a última vez)
  repetir: () => {
    janela.querySelectorAll('#series-lista .serie').forEach(l => [['.s-kg', 'k'], ['.s-reps', 'r']].forEach(([c, k]) => { if (!$(c, l).value && l.dataset[k]) $(c, l).value = fmt(l.dataset[k]); }));
    ajustarSeries();
  },
  // Um toque: repete a série sugerida e começa o descanso, sem abrir janela
  salvarRapido: d => {
    const it = treinoAberto().itens[d.i], series = deHoje(it.nome)?.series || [], s = serieSugerida(it, series.length);
    if (Date.now() - salvoEm < 800 || s?.reps == null) return;
    salvoEm = Date.now();
    const volta = { registros: dados.registros, sessoes: structuredClone(dados.sessoes) };
    focar = true;
    if (!gravarSeries(it, [...series, { kg: s.kg ?? null, reps: s.reps }], volta)) descansar(it.descanso || 90);
  },
  // Dentro da janela, desfaz e continua nela
  desfazerAqui: (d, b) => {
    const i = $('[data-a=salvarCarga]', janela).dataset.i;
    if (!desfazer) return;
    Object.assign(dados, desfazer); desfazer = recemFeito = null; irAoAtual = false; salvoEm = 0;
    clearInterval(relogio); pararSom(); descansoEl.hidden = true;
    acoes.registrar({ i }); aviso('Série desfeita');
  },
  desfazerSerie: () => {
    if (!desfazer) return;
    Object.assign(dados, desfazer); desfazer = recemFeito = null; irAoAtual = false; salvoEm = 0; focar = true;
    clearInterval(relogio); pararSom(); descansoEl.hidden = true;
    if (janela.open) janela.close();
    aviso('Série desfeita');
  },
  menuCorrida: () => abrir(`${topo(treinoAberto().nome)}<div class="lista"><button data-a="descansarJa">${icone('relogio')}<span class="cresce">Começar um descanso<small>1 minuto e 30 segundos</small></span></button>
    <button data-a="musculosTreino">${icone('halter')}<span class="cresce">Músculos deste treino</span>${icone('seta')}</button>${treinoAberto().itens.some(x => deHoje(x.nome)) ? `<button data-a="resumo">${icone('certo')}<span class="cresce">Ver resumo até aqui</span>${icone('seta')}</button>` : ''}
    <button data-a="editarTreino">${icone('lapis')}<span class="cresce">Editar este treino</span>${icone('seta')}</button></div>`),
  descansarJa: () => { janela.close(); descansar(); },
  salvarCarga: async d => {
    const item = treinoAberto().itens[d.i], nome = item.nome;
    if (Date.now() - salvoEm < 1200) return;
    const series = [...janela.querySelectorAll('#series-lista .serie')].map(l => lerSerie(l, d.p === undefined)).filter(s => s.kg != null || s.reps != null);
    const comSeries = !!$('#series-lista', janela), tinha = deHoje(nome)?.series?.length || 0;
    const semReps = series.length && [...janela.querySelectorAll('#series-lista .serie')].find(l => { const x = lerSerie(l, d.p === undefined); return x.kg != null && !x.reps || x.reps === 0; });
    if (semReps) { abrirSerie(semReps); $('.s-reps', semReps).focus(); return aviso('Faltou dizer quantas repetições você fez'); }
    if (!series.length && comSeries) {
      if (!deHoje(nome)) return aviso('Informe a carga e as repetições');
      // Apagou tudo o que tinha anotado: desfaz o registro de hoje, sem descanso
      desfazer = null; fecharAviso();
      dados.registros = dados.registros.filter(r => !(r.nome === nome && r.data === hoje()));
      acoes.registrar({ i: d.p ?? d.i });
      return;
    }
    const maior = Math.max(0, ...series.map(s => s.kg || 0)), rec = maiorAntes(nome, hoje());
    if (rec && maior > rec * 2.5 && !await confirmar(`${fmt(maior)} kg está certo?`, `Seu recorde é ${fmt(rec)} kg. Pode ter faltado a vírgula.`, 'Está certo', 'voltar', 'Corrigir')) return;
    if (comSeries) salvoEm = Date.now();
    const volta = series.length > tinha ? { registros: dados.registros, sessoes: structuredClone(dados.sessoes) } : null;
    if (gravarSeries(item, series, volta)) return;
    // Botão "Próximo": salva o que foi corrigido antes de abrir o seguinte
    if (d.p !== undefined) { acoes.registrar({ i: d.p }); return; }
    if (!comSeries) { janela.close(); return; }
    const onde = janela.scrollTop;
    acoes.registrar(d);
    [...janela.querySelectorAll('#series-lista .salva')].at(-1)?.classList.add('nova');
    // Corrigir uma série não recomeça o descanso
    if (series.length > tinha) descansar(item.descanso || 90);
    janela.scrollTop = onde;
    $('#series-lista .ativa', janela)?.scrollIntoView({ block: 'nearest' });
  },
  descansar,
  verFoto: async d => {
    const x = await fotos('readonly', s => s.get(d.id));
    abrir(`${topo(diaTexto(x.data))}<div class="moldura"><img src="${x.img}" alt="foto">${selo(x.data)}</div><label for="dataFoto">Data</label>${campoData(x.data, `id="dataFoto" data-id="${x.id}"`)}
      <div class="linha rotulo-campo"><span>Ângulo</span></div>${pilulas('anguloFoto', [...Object.entries(ANGULOS), ['', 'Sem ângulo']], x.angulo || '', 'Ângulo', `data-id="${x.id}"`)}
      <button class="perigo largo" data-a="apagarFoto" data-id="${x.id}">Apagar foto</button>`);
  },
  apagarFoto: async d => { if (await confirmar('Apagar esta foto?', 'Não dá para desfazer.', 'Apagar foto')) { await fotos('readwrite', s => s.delete(d.id)); janela.close(); } },
  camera: d => abrirCamera(d.k, d.dia),
  angulo: d => { anguloVer = d.k; },
  meta: d => {
    const m = dados.metas.find(m => m.id === d.id) || { nome: '', un: 'kg', inicio: '', atual: '', alvo: '' };
    abrir(`${topo(d.id ? 'Editar meta' : 'Nova meta')}<label for="mNome">Nome</label><input id="mNome" value="${esc(m.nome)}" placeholder="Ex.: Braço">
      <div class="tres"><div><label for="mInicio">Começo</label><input id="mInicio" inputmode="decimal" value="${fmt(m.inicio)}"></div>
      <div><label for="mAtual">Hoje</label><input id="mAtual" inputmode="decimal" value="${fmt(m.atual)}"></div>
      <div><label for="mAlvo">Meta</label><input id="mAlvo" inputmode="decimal" value="${fmt(m.alvo)}"></div></div>
      <label for="mUn">Unidade</label><div class="unidades"><div class="pilulas" role="group" aria-label="Unidades prontas">${['kg', 'cm', 'reps', 'min'].map(u => `<button type="button" data-un="${u}" aria-pressed="${u === m.un}">${u}</button>`).join('')}<button type="button" data-un="outra" aria-pressed="${!['kg', 'cm', 'reps', 'min'].includes(m.un)}">Outra</button></div><input id="mUn" maxlength="12" value="${esc(m.un)}" aria-label="Outra unidade" placeholder="Qual unidade?" ${['kg', 'cm', 'reps', 'min'].includes(m.un) ? 'hidden' : ''}></div>
      ${d.id ? `<button class="perigo largo" data-a="apagarMeta" data-id="${d.id}">Apagar meta</button>` : ''}
      <div class="rodape"><button class="principal largo" data-a="salvarMeta" data-id="${d.id || ''}">Salvar</button></div>`);
  },
  salvarMeta: d => {
    const inicio = num($('#mInicio').value), alvo = num($('#mAlvo').value), atual = num($('#mAtual').value) ?? inicio, nome = $('#mNome').value.trim();
    if (!nome || inicio === null || alvo === null) return aviso('Preencha o nome, o começo e a meta.');
    const m = { id: d.id || novoId(), nome, inicio, atual, alvo, un: $('#mUn').value };
    const i = dados.metas.findIndex(x => x.id === d.id);
    if (i >= 0) dados.metas[i] = m; else dados.metas.push(m);
    janela.close();
  },
  apagarMeta: async d => {
    janela.close();
    if (await confirmar('Apagar meta?', 'Não dá para desfazer.', 'Apagar')) dados.metas = dados.metas.filter(m => m.id !== d.id);
  },
  pesarDia: d => anotarPeso(d.dia, $('#pesoDia').value),
  pesar: () => {
    anotarPeso(hoje(), $('#peso').value);
  },
  adiar: () => marcar('gymaster-adiado', 7),
  adiarInstalar: () => marcar('gymaster-instalar', 7),
  maisDias: () => { diasVistos += 8; },
  senha: () => configurarSenha(),
  desbloquear: () => liberar(),
  esqueci: () => esqueciSenha()
};

let fechouEm = 0;
[janela, pergunta].forEach(d => d.addEventListener('close', () => { fechouEm = Date.now(); }));
document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  // Toque duplo em Salvar: o segundo não pode cair na barra de baixo
  if (b.dataset.aba && Date.now() - fechouEm < 350) return;
  if (b.dataset.aba) { aba = b.dataset.aba; aberto = null; fecharAviso(); scrollTo(0, 0); }
  else if (acoes[b.dataset.a]) await acoes[b.dataset.a](b.dataset, b);
  else return;
  salvar();
  // Passos dentro de uma janela aberta não precisam redesenhar a tela de trás
  if (!['alternar', 'maisSerie', 'repetir', 'soma', 'como', 'grupo', 'equip'].includes(b.dataset.a)) desenhar();
});
// Ao fechar a janela, a tela de trás reflete o que mudou
janela.addEventListener('close', () => desenhar());

async function reduzir(arquivo) {
  const url = URL.createObjectURL(arquivo), img = new Image();
  img.src = url; await img.decode();
  const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL('image/jpeg', .85);
}

document.addEventListener('change', async e => {
  const el = e.target;
  // O calendário do iPhone ignora o limite: data no futuro vira hoje
  if (el.type === 'date' && el.max && el.value > el.max) el.value = el.max;
  if (el.type === 'date' && el.value) el.previousElementSibling.textContent = br(el.value);
  try {
    if (el.dataset.ang && el.files[0]) {
      const img = await reduzir(el.files[0]);
      await fotos('readwrite', s => s.put({ id: novoId(), data: el.dataset.dia, angulo: el.dataset.ang, img }));
      comparando = {};
      navigator.storage?.persist?.();
      fecharCamera();
    } else if (el.dataset.c) {
      const x = await fotos('readonly', s => s.get(el.value));
      comparando[anguloVer] = [...document.querySelectorAll('.compara select')].map(s => s.value);
      $('#img' + el.dataset.c).src = x.img;
      $('#selo' + el.dataset.c).outerHTML = selo(x.data, 'selo' + el.dataset.c); return;
    } else if (el.id === 'dataFoto' && el.value) {
      const x = await fotos('readonly', s => s.get(el.dataset.id));
      await fotos('readwrite', s => s.put({ ...x, data: el.value }));
    } else if (el.id === 'pesoDia') {
      anotarPeso(diaFotos || hoje(), el.value); salvar(); return;
    } else if (el.id === 'diaFotos') {
      diaFotos = el.value && el.value < hoje() ? el.value : null;
      // No iPhone cada dia tocado já avisa: só redesenha quando o calendário fecha
      if (navigator.standalone !== undefined && document.activeElement === el) { el.onblur = () => desenhar(); return; }
    } else if (el.id === 'anguloFoto') {
      const x = await fotos('readonly', s => s.get(el.dataset.id));
      await fotos('readwrite', s => s.put({ ...x, angulo: el.value }));
    } else if (el.id === 'restaurar' && el.files[0]) {
      if (!await liberar()) { el.value = ''; return; }
      const texto = await abrirBackup(await el.files[0].text());
      if (texto === null) { el.value = ''; return; }
      const b = lerBackup(texto);
      if (!await confirmar('Substituir tudo pelo backup?', `Ele tem ${b.fotos.length} foto(s) e ${b.dados.treinos.length} treino(s). O que está no app agora será apagado.${b.ignoradas ? ` ${b.ignoradas} foto(s) com defeito não serão restauradas.` : ''}`, 'Substituir')) { el.value = ''; return; }
      janela.close();
      await fotos('readwrite', s => { const r = s.clear(); b.fotos.forEach(f => s.put(f)); return r; });
      dados = { ...vazio(), ...b.dados }; desfazer = apagado = null; fecharAviso(); salvar();
    } else return;
    desenhar();
  } catch (erro) { aviso('Não deu certo: ' + erro.message); }
});

// O teclado do iPhone cobre a página em vez de encolher: a janela sobe junto, com o botão de salvar à vista
const vista = visualViewport, raiz = document.documentElement;
function teclado(e) {
  const aberto = raiz.clientHeight - vista.height > 120 && !!document.activeElement?.matches('input,textarea');
  raiz.classList.toggle('teclado', aberto);
  if (!aberto) return;
  raiz.style.setProperty('--tec', Math.max(0, raiz.clientHeight - vista.height - vista.offsetTop) + 'px');
  raiz.style.setProperty('--vis', vista.height + 'px'); raiz.style.setProperty('--vis-topo', vista.offsetTop + 'px');
  if (e?.type === 'resize') $('dialog[open] :is(input,textarea):focus')?.scrollIntoView({ block: 'nearest' });
}
vista.addEventListener('resize', teclado); vista.addEventListener('scroll', teclado);
document.addEventListener('focusout', () => setTimeout(teclado, 50));
// Com a janela aberta, a página de trás não rola
document.addEventListener('touchmove', e => {
  const d = pergunta.open ? pergunta : janela.open ? janela : null;
  if (!d || !e.cancelable || e.target.closest('.chips,textarea,input[type=range]')) return;
  if (d.scrollHeight <= d.clientHeight || e.touches[0].clientY < d.getBoundingClientRect().top) e.preventDefault();
}, { passive: false });
// Faz o Safari mostrar o botão afundando ao toque
document.addEventListener('touchstart', () => {}, { passive: true });

// Sem zoom: o iPhone ignora o ajuste da página, então o gesto de pinça é barrado aqui
['gesturestart', 'gesturechange'].forEach(g => document.addEventListener(g, e => e.preventDefault(), { passive: false }));
document.querySelectorAll('nav button').forEach(b => b.insertAdjacentHTML('afterbegin', icone(b.dataset.i)));
// Versão nova não recarrega mais sozinha: a pessoa escolhe quando
function avisarAtualizacao() {
  if ($('#atualizar')) { $('#atualizar').hidden = false; return; }
  document.body.insertAdjacentHTML('beforeend', `<div id="atualizar" role="status"><p><b>Nova versão</b></p>
    <button class="mini" data-a="depoisAtualizar">Depois</button><button class="mini principal" data-a="atualizarApp">Atualizar</button></div>`);
}
Object.assign(acoes, { atualizarApp: () => location.reload(), depoisAtualizar: () => { $('#atualizar').hidden = true; } });
navigator.storage?.persist?.();
setTimeout(prepararMinis, 3000);
if ('serviceWorker' in navigator) {
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', avisarAtualizacao);
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update(); });
  });
}
