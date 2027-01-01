const $ = (s, el = document) => el.querySelector(s);
const tela = $('#tela'), janela = $('#janela');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const br = iso => iso.split('-').reverse().join('/');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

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

function abrir(html) { janela.innerHTML = html + '<button class="largo" data-a="fechar">Fechar</button>'; if (!janela.open) janela.showModal(); }
const lista = () => {
  const l = {}; for (const g in EXERCICIOS) l[g] = [...EXERCICIOS[g], ...dados.meus.filter(m => m.grupo === g).map(m => m.nome)];
  return l;
};
const ultimo = nome => [...dados.registros].reverse().find(r => r.nome === nome);

function telaTreinos() {
  const t = dados.treinos.find(t => t.id === aberto);
  if (!t) return `<h1>Meus treinos</h1>
    ${dados.treinos.map(t => `<button class="cartao largo" data-a="abrirTreino" data-id="${t.id}">${esc(t.nome)}<br><small>${t.itens.length} exercício(s)</small></button>`).join('')
      || '<p class="fraco">Crie um treino (ex.: "Segunda – Peito") e escolha os exercícios.</p>'}
    <button class="principal largo" data-a="novoTreino">+ Novo treino</button>`;
  return `<button class="mini" data-a="voltar">‹ Voltar</button><h1>${esc(t.nome)}</h1>
    ${t.itens.map((it, i) => {
      const u = ultimo(it.nome), feito = u && u.data === hoje();
      return `<div class="cartao"><div class="linha"><div class="cresce"><b>${esc(it.nome)}</b><br>
        <small>${esc(it.series)} séries × ${esc(it.reps)}${u ? ` · última: ${u.carga ?? '–'} kg em ${br(u.data)}` : ''}</small></div>
        <button class="mini ${feito ? 'marcado' : ''}" data-a="registrar" data-i="${i}">${feito ? '✓ Feito' : 'Anotar'}</button>
        <button class="mini" data-a="editarItem" data-i="${i}" aria-label="Editar">⋯</button></div></div>`;
    }).join('') || '<p class="fraco">Nenhum exercício ainda.</p>'}
    <button class="principal largo" data-a="escolher">+ Escolher exercícios</button>
    <button class="largo" data-a="descansar">⏱️ Descanso (90 s)</button>
    <button class="largo" data-a="apagarTreino">Apagar este treino</button>`;
}

function escolher(grupo) {
  const t = dados.treinos.find(t => t.id === aberto), l = lista();
  abrir(`<h2>Escolher exercícios</h2>
    <div class="chips">${Object.keys(l).map(g => `<button class="mini ${g === grupo ? 'marcado' : ''}" data-a="grupo" data-g="${g}">${g}</button>`).join('')}</div>
    ${l[grupo].map(n => { const tem = t.itens.some(i => i.nome === n);
      return `<button class="largo ${tem ? 'marcado' : ''}" data-a="alternar" data-g="${grupo}" data-n="${esc(n)}">${tem ? '✓ ' : '+ '}${esc(n)}</button>`; }).join('')}
    <label>Não achou? Adicione o seu em ${grupo}</label>
    <div class="linha"><input id="meu" maxlength="60" placeholder="Nome do exercício"><button data-a="criarMeu" data-g="${grupo}">Criar</button></div>`);
}

async function telaFotos() {
  const f = await todasFotos(), a = f[0], z = f.at(-1);
  return `<h1>Meu progresso</h1>
    <label class="botao principal largo">📷 Adicionar foto<input id="novaFoto" type="file" accept="image/*" hidden></label>
    <p class="fraco">As fotos ficam só neste celular.</p>
    ${f.length > 1 ? `<h2>Antes e depois</h2><div class="compara">
      <div><img id="img0" src="${a.img}" alt="antes"><select data-c="0">${opcoes(f, a.id)}</select></div>
      <div><img id="img1" src="${z.img}" alt="depois"><select data-c="1">${opcoes(f, z.id)}</select></div></div>` : ''}
    <h2>Todas</h2>
    <div class="grade">${[...f].reverse().map(x => `<button data-a="verFoto" data-id="${x.id}"><img src="${x.img}" alt="foto de ${br(x.data)}">${br(x.data)}</button>`).join('')}</div>
    ${f.length ? '' : '<p class="fraco">Tire a primeira foto hoje, para comparar depois.</p>'}`;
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
  return `<h1>Objetivos</h1>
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
    el.textContent = s > 0 ? `Descanso: ${s} s (toque para fechar)` : 'Bora! Próxima série 💪';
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
  escolher: () => escolher('Peito'),
  grupo: d => escolher(d.g),
  alternar: d => {
    const t = dados.treinos.find(t => t.id === aberto), i = t.itens.findIndex(x => x.nome === d.n);
    if (i >= 0) t.itens.splice(i, 1); else t.itens.push({ nome: d.n, series: '3', reps: d.g === 'Cardio' ? 'tempo livre' : '8–12' });
    const y = janela.scrollTop; escolher(d.g); janela.scrollTop = y;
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
    abrir(`<img src="${x.img}" alt="foto"><label>Data</label><input type="date" id="dataFoto" data-id="${x.id}" value="${x.data}">
      <button class="largo" data-a="apagarFoto" data-id="${x.id}">Apagar foto</button>`);
  },
  apagarFoto: async d => { if (confirm('Apagar esta foto?')) { await fotos('readwrite', s => s.delete(d.id)); janela.close(); } },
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
  pesar: () => {
    const kg = num($('#peso').value);
    if (kg === null || kg <= 0) return;
    dados.pesos = [...dados.pesos.filter(p => p.data !== hoje()), { data: hoje(), kg }];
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
  try {
    if (el.id === 'novaFoto' && el.files[0]) {
      const img = await reduzir(el.files[0]);
      await fotos('readwrite', s => s.put({ id: novoId(), data: hoje(), img }));
      navigator.storage?.persist?.();
    } else if (el.dataset.c) {
      $('#img' + el.dataset.c).src = (await fotos('readonly', s => s.get(el.value))).img; return;
    } else if (el.id === 'dataFoto' && el.value) {
      const x = await fotos('readonly', s => s.get(el.dataset.id));
      await fotos('readwrite', s => s.put({ ...x, data: el.value }));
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

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
desenhar();
