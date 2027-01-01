const $ = (s, el = document) => el.querySelector(s);
const tela = $('#tela'), janela = $('#janela');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const br = iso => iso.split('-').reverse().join('/');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const desenho = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONES = {
  halter: 'M6.5 6v12M3.5 8.5v7M17.5 6v12M20.5 8.5v7M6.5 12h11',
  camera: 'M3 8.5a2 2 0 0 1 2-2h2.5L9 4h6l1.500 2.500H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z',
  alvo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 12h.01',
  mais: 'M12 5v14M5 12h14', certo: 'M5 12.500l4.500 4.500L19 7.500', voltar: 'M15 5l-7 7 7 7', seta: 'M9 5l7 7-7 7',
  relogio: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6', pontos: 'M5 12h.01M12 12h.01M19 12h.01',
  lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', fechar: 'M6 6l12 12M18 6L6 18'
};
const icone = n => desenho(ICONES[n]);

// Fotos dos exercícios: carregadas do free-exercise-db, não ficam neste repositório
const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/exercises/';
const PASTAS = Object.fromEntries(Object.values(EXERCICIOS).flat());
const foto = (nome, classe = 'mini-foto') => PASTAS[nome]
  ? `<img class="${classe}" src="${BASE}${PASTAS[nome]}/${nome === 'Prancha' ? 1 : 0}.jpg" alt="" loading="lazy" crossorigin="anonymous">`
  : `<span class="${classe} sem">${icone('halter')}</span>`;
const grupoDe = nome => Object.keys(EXERCICIOS).find(g => lista()[g].includes(nome)) || dados.meus.find(m => m.nome === nome)?.grupo || '';

const vazio = () => ({ treinos: [], meus: [], registros: [], pesos: [], metas: [] });
let dados = { ...vazio(), ...JSON.parse(localStorage.getItem('gymaster') || '{}') };
const salvar = () => localStorage.setItem('gymaster', JSON.stringify(dados));

// Fotos ficam no IndexedDB, só neste aparelho
const banco = new Promise((ok, erro) => {
  const r = indexedDB.open('gymaster', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
});
async function fotos(modo, acao) {
  const t = (await banco).transaction('fotos', modo), pedido = acao(t.objectStore('fotos'));
  return new Promise((ok, erro) => { t.oncomplete = () => ok(pedido.result); t.onerror = t.onabort = () => erro(t.error); });
}
const todasFotos = async () => (await fotos('readonly', s => s.getAll())).sort((a, b) => a.data.localeCompare(b.data));

let aba = 'treino', aberto = null;

function abrir(html, comFechar = true) { janela.innerHTML = html + (comFechar ? '<button class="largo" data-a="fechar">Fechar</button>' : ''); if (!janela.open) janela.showModal(); }
const lista = () => {
  const l = {}; for (const g in EXERCICIOS) l[g] = [...EXERCICIOS[g].map(e => e[0]), ...dados.meus.filter(m => m.grupo === g).map(m => m.nome)];
  return l;
};
const ultimo = nome => [...dados.registros].reverse().find(r => r.nome === nome);

function semana() {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  const dias = [...'STQQSSD'].map((letra, i) => {
    const x = new Date(d); x.setDate(d.getDate() + i);
    const iso = new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    return { letra, dia: x.getDate(), iso, feito: dados.registros.some(r => r.data === iso) };
  });
  const n = dias.filter(x => x.feito).length;
  return `<div class="cartao semana"><div class="linha"><b>Sua semana</b><small>${n} ${n === 1 ? 'dia treinado' : 'dias treinados'}</small></div>
    <div class="dias">${dias.map(x => `<div class="${x.feito ? 'feito' : ''} ${x.iso === hoje() ? 'hoje' : ''}"><small>${x.letra}</small><span>${x.feito ? icone('certo') : x.dia}</span></div>`).join('')}</div></div>`;
}

function telaTreinos() {
  const t = dados.treinos.find(t => t.id === aberto);
  if (!t) return `<header><small>GYMASTER · VERSÃO 11</small><h1>Bora treinar</h1></header>
    ${semana()}
    <h2>Meus treinos</h2>
    ${dados.treinos.map(t => `<button class="cartao treino" data-a="abrirTreino" data-id="${t.id}">
        <span class="cresce"><b>${esc(t.nome)}</b><small>${t.itens.length} ${t.itens.length === 1 ? 'exercício' : 'exercícios'}</small>
        <span class="pilha">${t.itens.slice(0, 5).map(i => foto(i.nome, 'bolinha')).join('')}</span></span>${icone('seta')}</button>`).join('')
      || `<div class="vazio">${icone('halter')}<p>Crie um treino e escolha os exercícios.</p></div>`}
    <button class="principal largo" data-a="novoTreino">${icone('mais')} Novo treino</button>`;
  const feitos = t.itens.filter(i => ultimo(i.nome)?.data === hoje()).length;
  return `<div class="linha"><button class="redondo" data-a="voltar" aria-label="Voltar">${icone('voltar')}</button>
    <button class="redondo" data-a="apagarTreino" aria-label="Apagar treino">${icone('lixo')}</button></div>
    <header><small>TREINO</small><h1>${esc(t.nome)}</h1></header>
    ${t.itens.length ? `<p class="fraco">${feitos} de ${t.itens.length} feitos hoje</p><div class="barra"><i style="width:${feitos / t.itens.length * 100}%"></i></div><br>` : ''}
    ${t.itens.map((it, i) => {
      const u = ultimo(it.nome), feito = u && u.data === hoje();
      return `<div class="cartao exercicio ${feito ? 'feito' : ''}">
        <button class="so" data-a="como" data-n="${esc(it.nome)}" aria-label="Ver como fazer">${foto(it.nome)}</button>
        <div class="cresce"><b>${esc(it.nome)}</b><button class="ajuda" data-a="como" data-n="${esc(it.nome)}">Como fazer</button><small>${esc(it.series)} × ${esc(it.reps)}${u?.carga != null ? ` · ${String(u.carga).replace('.', ',')} kg` : ''}</small>
        <div class="linha"><button class="mini ${feito ? 'marcado' : ''}" data-a="registrar" data-i="${i}">${feito ? icone('certo') + ' Feito' : 'Anotar'}</button>
        <button class="so" data-a="editarItem" data-i="${i}" aria-label="Editar">${icone('pontos')}</button></div></div></div>`;
    }).join('') || `<div class="vazio">${icone('halter')}<p>Nenhum exercício ainda.</p></div>`}
    <button class="principal largo" data-a="escolher">${icone('mais')} Escolher exercícios</button>
    <button class="largo" data-a="descansar">${icone('relogio')} Descanso de 90 s</button>`;
}

const topo = titulo => `<div class="linha topo"><h2>${esc(titulo)}</h2><button class="redondo" data-a="fechar" aria-label="Fechar">${icone('fechar')}</button></div>`;

function escolher(grupo) {
  const t = dados.treinos.find(t => t.id === aberto), l = lista();
  abrir(`${topo('Exercícios')}
    <div class="chips">${Object.keys(l).map(g => `<button class="mini ${g === grupo ? 'marcado' : ''}" data-a="grupo" data-g="${g}">${g}</button>`).join('')}</div>
    <div class="catalogo">${l[grupo].map(n => { const tem = t.itens.some(i => i.nome === n);
      return `<div class="item ${tem ? 'marcado' : ''}">
        <button class="so" data-a="como" data-n="${esc(n)}" data-g="${grupo}" aria-label="Ver como fazer ${esc(n)}">${foto(n, 'capa')}</button>
        <b>${esc(n)}</b>
        <button class="ajuda" data-a="como" data-n="${esc(n)}" data-g="${grupo}">Como fazer</button>
        <button class="mini ${tem ? 'principal' : ''}" data-a="alternar" data-g="${grupo}" data-n="${esc(n)}">${tem ? icone('certo') + ' No treino' : icone('mais') + ' Adicionar'}</button></div>`; }).join('')}</div>
    <label>Não achou? Adicione o seu em ${grupo}</label>
    <div class="linha"><input id="meu" maxlength="60" placeholder="Nome do exercício"><button data-a="criarMeu" data-g="${grupo}">Criar</button></div>`, false);
  const aceso = $('.chips .marcado', janela);
  aceso.parentNode.scrollLeft = aceso.offsetLeft - 60;
}

const ANGULOS = { frente: 'Frente', costas: 'Costas', direito: 'Lado direito', esquerdo: 'Lado esquerdo' };
let anguloVer = 'frente', diaFotos = null;

const pesoDe = dia => dados.pesos.find(p => p.data === dia)?.kg;
const comPeso = dia => br(dia) + (pesoDe(dia) ? ` · ${String(pesoDe(dia)).replace('.', ',')} kg` : '');
// Etiqueta com o peso do dia, no canto da foto
const selo = (dia, id = '') => `<i class="selo" ${id ? `id="${id}"` : ''} ${pesoDe(dia) ? '' : 'hidden'}>${pesoDe(dia) ? String(pesoDe(dia)).replace('.', ',') + ' kg' : ''}</i>`;
const campoData = (valor, atributos) => `<div class="data"><span>${br(valor)}</span><input type="date" value="${valor}" ${atributos}></div>`;
function anotarPeso(dia, valor) {
  const kg = num(valor);
  if (kg === null || kg <= 0) return;
  dados.pesos = [...dados.pesos.filter(p => p.data !== dia), { data: dia, kg }].sort((a, b) => a.data.localeCompare(b.data));
}

// Os quatro espaços de um dia: com foto, abre; vazio, adiciona
const quadro = (f, dia) => `<div class="angulos">${Object.entries(ANGULOS).map(([k, nome]) => {
  const x = f.findLast(x => x.data === dia && x.angulo === k);
  return x ? `<button class="vaga cheia" data-a="verFoto" data-id="${x.id}"><img src="${x.img}" alt="${nome}, ${br(dia)}">${selo(dia)}<span>${nome}</span></button>`
    : `<button class="vaga" data-a="camera" data-k="${k}" data-dia="${dia}">${icone('camera')}<span>${nome}</span></button>`;
}).join('')}</div>`;

async function telaFotos() {
  const f = await todasFotos(), dia = diaFotos || hoje();
  const doAngulo = f.filter(x => x.angulo === anguloVer), a = doAngulo[0], z = doAngulo.at(-1);
  const datas = [...new Set(f.filter(x => ANGULOS[x.angulo]).map(x => x.data))].reverse().filter(d => d !== dia);
  const soltas = f.filter(x => !ANGULOS[x.angulo]);
  return `<header><small>PROGRESSO · VERSÃO 11</small><h1>Minhas fotos</h1></header>
    <div class="cartao"><label for="diaFotos">Data das fotos</label>${campoData(dia, `id="diaFotos" max="${hoje()}"`)}
      <label for="pesoDia">Peso neste dia (kg)</label>
      <div class="linha"><input id="pesoDia" inputmode="decimal" placeholder="Ex.: 62,5" value="${String(pesoDe(dia) ?? '').replace('.', ',')}"><button data-a="pesarDia" data-dia="${dia}">Anotar</button></div>
      ${quadro(f, dia)}
      <small>Use a mesma luz, distância e posição para comparar melhor. As fotos ficam só neste celular.</small></div>
    ${f.some(x => ANGULOS[x.angulo]) ? `<h2>Antes e depois</h2>
      <div class="chips">${Object.entries(ANGULOS).map(([k, nome]) => `<button class="mini ${k === anguloVer ? 'marcado' : ''}" data-a="angulo" data-k="${k}">${nome}</button>`).join('')}</div>
      ${doAngulo.length > 1 ? `<div class="compara">
        <div><div class="moldura"><img id="img0" src="${a.img}" alt="antes">${selo(a.data, 'selo0')}</div><select data-c="0">${opcoes(doAngulo, a.id)}</select></div>
        <div><div class="moldura"><img id="img1" src="${z.img}" alt="depois">${selo(z.data, 'selo1')}</div><select data-c="1">${opcoes(doAngulo, z.id)}</select></div></div>`
        : '<p class="fraco">Precisa de duas fotos deste ângulo, em dias diferentes ou não, para comparar.</p>'}` : ''}
    ${datas.map(d => `<h2>${comPeso(d)}</h2>${quadro(f, d)}`).join('')}
    ${soltas.length ? `<h2>Sem ângulo</h2><p class="fraco">Toque na foto para escolher o ângulo.</p>
      <div class="grade">${soltas.map(x => `<button data-a="verFoto" data-id="${x.id}"><img src="${x.img}" alt="foto de ${br(x.data)}">${selo(x.data)}${br(x.data)}</button>`).join('')}</div>` : ''}`;
}
const opcoes = (f, sel) => f.map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${br(x.data)}</option>`).join('');

function grafico(p) {
  if (p.length < 2) return '';
  const v = p.map(x => x.kg), min = Math.min(...v) - 1, max = Math.max(...v) + 1;
  const pts = p.map((x, i) => `${10 + i * 300 / (p.length - 1)},${110 - (x.kg - min) / (max - min) * 100}`).join(' ');
  return `<svg viewBox="0 0 320 120" role="img" aria-label="Gráfico de peso"><polyline points="${pts}" fill="none" stroke="#b6f23c" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

function telaObjetivos() {
  const p = dados.pesos, atual = p.at(-1);
  return `<header><small>METAS</small><h1>Objetivos</h1></header>
    ${dados.metas.map(m => {
      const pct = m.alvo === m.inicio ? 100 : Math.max(0, Math.min(100, (m.atual - m.inicio) / (m.alvo - m.inicio) * 100));
      return `<div class="cartao"><div class="linha"><div class="cresce"><b>${esc(m.nome)}</b><br><small>${m.atual} de ${m.alvo} ${esc(m.un)} · começou com ${m.inicio}</small></div>
        <button class="mini" data-a="meta" data-id="${m.id}">Atualizar</button></div><div class="barra"><i style="width:${pct}%"></i></div></div>`;
    }).join('') || '<p class="fraco">Ex.: peso, braço, supino.</p>'}
    <button class="principal largo" data-a="meta">+ Novo objetivo</button>
    <h2>Meu peso</h2>
    <div class="cartao">${atual ? `<b>${atual.kg} kg</b> <small>em ${br(atual.data)}</small>` : '<small>Nenhum peso anotado.</small>'}${grafico(p)}
      <div class="linha"><input id="peso" inputmode="decimal" placeholder="Peso de hoje (kg)"><button data-a="pesar">Anotar</button></div></div>
    <h2>Backup</h2>
    <p class="fraco">Salve de vez em quando: se apagar o app ou trocar de celular, é o que recupera seus dados.</p>
    <button class="largo" data-a="exportar">Exportar backup</button>
    <label class="botao largo">Restaurar backup<input id="restaurar" type="file" accept=".json,application/json" hidden></label>`;
}

async function desenhar() {
  tela.innerHTML = aba === 'treino' ? telaTreinos() : aba === 'fotos' ? await telaFotos() : telaObjetivos();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('ativa', b.dataset.aba === aba));
}

let relogio;
function descansar() {
  const fim = Date.now() + 90000, el = $('#descanso');
  clearInterval(relogio); el.hidden = false;
  const passo = () => {
    const s = Math.ceil((fim - Date.now()) / 1000);
    el.textContent = s > 0 ? `Descanso: ${s} s (toque para fechar)` : 'Bora! Próxima série';
    if (s <= 0) clearInterval(relogio);
  };
  passo(); relogio = setInterval(passo, 500);
  el.onclick = () => { clearInterval(relogio); el.hidden = true; };
}

const acoes = {
  fechar: () => janela.close(),
  voltar: () => { aberto = null; },
  abrirTreino: d => { aberto = d.id; scrollTo(0, 0); },
  novoTreino: () => {
    const nome = prompt('Nome do treino:', `Treino ${String.fromCharCode(65 + dados.treinos.length % 26)}`)?.trim();
    if (nome) { aberto = novoId(); dados.treinos.push({ id: aberto, nome, itens: [] }); }
  },
  apagarTreino: () => { if (confirm('Apagar este treino?')) { dados.treinos = dados.treinos.filter(t => t.id !== aberto); aberto = null; } },
  como: d => {
    const p = PASTAS[d.n];
    abrir(`${topo(d.n)}
      ${p ? `<div class="demo"><img src="${BASE}${p}/0.jpg" alt="Posição inicial" crossorigin="anonymous"><img src="${BASE}${p}/1.jpg" alt="Posição final" crossorigin="anonymous"></div>
        <p class="fraco">As fotos alternam entre o começo e o fim do movimento.</p>` : `<div class="vazio">${icone('halter')}<p>Sem foto para este exercício.</p></div>`}
      <small>${esc(grupoDe(d.n))}</small>
      <div class="passos">${mapaMuscular(d.n)}</div>
      ${INSTRUCOES[d.n] ? `<div class="passos">${['Posição inicial', 'Movimento', 'Evite'].map((titulo, i) => `<h3>${titulo}</h3><p>${INSTRUCOES[d.n][i]}</p>`).join('')}
        <small>Solte o ar na parte de força e puxe o ar na volta. Comece com pouca carga, peça para um instrutor conferir sua execução e pare se sentir dor.</small></div>` : ''}
      ${d.g ? `<button class="principal largo" data-a="grupo" data-g="${d.g}">Voltar aos exercícios</button>` : ''}`, false);
  },
  escolher: () => escolher('Peito'),
  grupo: d => escolher(d.g),
  alternar: d => {
    const t = dados.treinos.find(t => t.id === aberto), i = t.itens.findIndex(x => x.nome === d.n);
    if (i >= 0) t.itens.splice(i, 1); else t.itens.push({ nome: d.n, series: '3', reps: d.g === 'Cardio' ? 'tempo livre' : '8–12' });
    const y = janela.scrollTop, x = $('.chips', janela).scrollLeft; escolher(d.g); $('.chips', janela).scrollLeft = x; janela.scrollTop = y;
  },
  criarMeu: d => {
    const nome = $('#meu').value.trim();
    if (!nome) return;
    if (!lista()[d.g].includes(nome)) dados.meus.push({ nome, grupo: d.g });
    escolher(d.g);
  },
  editarItem: d => {
    const it = dados.treinos.find(t => t.id === aberto).itens[d.i];
    abrir(`<h2>${esc(it.nome)}</h2><label>Séries</label><input id="series" value="${esc(it.series)}">
      <label>Repetições</label><input id="reps" value="${esc(it.reps)}">
      <button class="principal largo" data-a="salvarItem" data-i="${d.i}">Salvar</button>
      <button class="largo" data-a="tirarItem" data-i="${d.i}">Tirar do treino</button>`);
  },
  salvarItem: d => { Object.assign(dados.treinos.find(t => t.id === aberto).itens[d.i], { series: $('#series').value, reps: $('#reps').value }); janela.close(); },
  tirarItem: d => { dados.treinos.find(t => t.id === aberto).itens.splice(d.i, 1); janela.close(); },
  registrar: d => {
    const nome = dados.treinos.find(t => t.id === aberto).itens[d.i].nome, u = ultimo(nome);
    abrir(`<h2>${esc(nome)}</h2><label>Carga usada hoje (kg, pode deixar vazio)</label>
      <input id="carga" inputmode="decimal" value="${u?.carga ?? ''}">
      <button class="principal largo" data-a="salvarCarga" data-n="${esc(nome)}">Marcar como feito</button>
      ${dados.registros.filter(r => r.nome === nome).slice(-8).reverse().map(r => `<small>${br(r.data)}: ${r.carga ?? '–'} kg</small><br>`).join('')}`);
  },
  salvarCarga: d => {
    dados.registros = dados.registros.filter(r => !(r.nome === d.n && r.data === hoje()));
    dados.registros.push({ nome: d.n, data: hoje(), carga: num($('#carga').value) });
    janela.close(); descansar();
  },
  descansar,
  verFoto: async d => {
    const x = await fotos('readonly', s => s.get(d.id));
    abrir(`<div class="moldura"><img src="${x.img}" alt="foto">${selo(x.data)}</div><label>Data</label>${campoData(x.data, `id="dataFoto" data-id="${x.id}"`)}
      <label>Ângulo</label><select id="anguloFoto" data-id="${x.id}"><option value="">Sem ângulo</option>${Object.entries(ANGULOS).map(([k, nome]) => `<option value="${k}" ${x.angulo === k ? 'selected' : ''}>${nome}</option>`).join('')}</select>
      <button class="largo" data-a="apagarFoto" data-id="${x.id}">Apagar foto</button>`);
  },
  apagarFoto: async d => { if (confirm('Apagar esta foto?')) { await fotos('readwrite', s => s.delete(d.id)); janela.close(); } },
  camera: d => abrirCamera(d.k, d.dia),
  angulo: d => { anguloVer = d.k; },
  meta: d => {
    const m = dados.metas.find(m => m.id === d.id) || { nome: '', un: 'kg', inicio: '', atual: '', alvo: '' };
    abrir(`<h2>Objetivo</h2><label>Nome</label><input id="mNome" value="${esc(m.nome)}" placeholder="Ex.: Braço">
      <div class="tres"><div><label>Começo</label><input id="mInicio" inputmode="decimal" value="${m.inicio}"></div>
      <div><label>Hoje</label><input id="mAtual" inputmode="decimal" value="${m.atual}"></div>
      <div><label>Meta</label><input id="mAlvo" inputmode="decimal" value="${m.alvo}"></div></div>
      <label>Unidade</label><input id="mUn" value="${esc(m.un)}">
      <button class="principal largo" data-a="salvarMeta" data-id="${d.id || ''}">Salvar</button>
      ${d.id ? `<button class="largo" data-a="apagarMeta" data-id="${d.id}">Apagar</button>` : ''}`);
  },
  salvarMeta: d => {
    const inicio = num($('#mInicio').value), alvo = num($('#mAlvo').value), atual = num($('#mAtual').value) ?? inicio, nome = $('#mNome').value.trim();
    if (!nome || inicio === null || alvo === null) return alert('Preencha o nome, o começo e a meta.');
    const m = { id: d.id || novoId(), nome, inicio, atual, alvo, un: $('#mUn').value };
    const i = dados.metas.findIndex(x => x.id === d.id);
    if (i >= 0) dados.metas[i] = m; else dados.metas.push(m);
    janela.close();
  },
  apagarMeta: d => { dados.metas = dados.metas.filter(m => m.id !== d.id); janela.close(); },
  pesarDia: d => anotarPeso(d.dia, $('#pesoDia').value),
  pesar: () => {
    anotarPeso(hoje(), $('#peso').value);
  },
  exportar: async () => {
    const arq = new File([JSON.stringify({ dados, fotos: await todasFotos() })], `gymaster-backup-${hoje()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [arq] })) return navigator.share({ files: [arq] }).catch(() => {});
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(arq), download: arq.name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
};

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.aba) { aba = b.dataset.aba; aberto = null; scrollTo(0, 0); }
  else if (acoes[b.dataset.a]) await acoes[b.dataset.a](b.dataset);
  else return;
  salvar(); desenhar();
});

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
  if (el.type === 'date' && el.value) el.previousElementSibling.textContent = br(el.value);
  try {
    if (el.dataset.ang && el.files[0]) {
      const img = await reduzir(el.files[0]);
      await fotos('readwrite', s => s.put({ id: novoId(), data: el.dataset.dia, angulo: el.dataset.ang, img }));
      navigator.storage?.persist?.();
      fecharCamera();
    } else if (el.dataset.c) {
      const x = await fotos('readonly', s => s.get(el.value));
      $('#img' + el.dataset.c).src = x.img;
      $('#selo' + el.dataset.c).outerHTML = selo(x.data, 'selo' + el.dataset.c); return;
    } else if (el.id === 'dataFoto' && el.value) {
      const x = await fotos('readonly', s => s.get(el.dataset.id));
      await fotos('readwrite', s => s.put({ ...x, data: el.value }));
    } else if (el.id === 'pesoDia') {
      anotarPeso(diaFotos || hoje(), el.value); salvar(); return;
    } else if (el.id === 'diaFotos') {
      diaFotos = el.value && el.value < hoje() ? el.value : null;
    } else if (el.id === 'anguloFoto') {
      const x = await fotos('readonly', s => s.get(el.dataset.id));
      await fotos('readwrite', s => s.put({ ...x, angulo: el.value }));
    } else if (el.id === 'restaurar' && el.files[0]) {
      const b = JSON.parse(await el.files[0].text());
      if (!b.dados || !Array.isArray(b.fotos)) throw new Error('arquivo não é um backup do Gymaster');
      if (!confirm('Substituir os dados atuais pelos do backup?')) return;
      await fotos('readwrite', s => { const r = s.clear(); b.fotos.filter(f => f.img?.startsWith('data:image/jpeg;base64,') && !/["<>]/.test(f.img + f.id + f.data)).forEach(f => s.put(f)); return r; });
      dados = { ...vazio(), ...b.dados }; salvar();
    } else return;
    desenhar();
  } catch (erro) { alert('Não deu certo: ' + erro.message); }
});

document.querySelectorAll('nav button').forEach(b => b.insertAdjacentHTML('afterbegin', icone(b.dataset.i)));
if ('serviceWorker' in navigator) {
  // Quando chega uma versão nova, recarrega sozinho
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update(); });
  });
}
desenhar();
