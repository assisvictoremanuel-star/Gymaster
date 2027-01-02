const $ = (s, el = document) => el.querySelector(s);
const tela = $('#tela'), janela = $('#janela');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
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
  menos: 'M5 12h14', cima: 'M6 15l6-6 6 6', baixo: 'M6 9l6 6 6-6', tocar: 'M8 5l11 7-11 7z', musica: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', cadeado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', virar: 'M4 12a8 8 0 0 1 13.5-5.8L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.500 5.800L4 15.500M4 20v-4.500h4.500',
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
const grupoDe = nome => Object.keys(EXERCICIOS).find(g => lista()[g].includes(nome)) || dados.meus.find(m => m.nome === nome)?.grupo || '';

const vazio = () => ({ treinos: [], meus: [], registros: [], pesos: [], metas: [], medidas: [], nutri: [], sessoes: [], metaNutri: null, usaNutri: false });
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

// O leitor de tela anuncia o título da janela
function nomear(d) { const h = $('h2', d); if (h) { h.id = d.id + '-titulo'; d.setAttribute('aria-labelledby', h.id); } }
function abrir(html) {
  janela.innerHTML = `<div class="alca"></div>${html}`;
  if (!janela.open) janela.showModal();
  ajustarFaixa();
  nomear(janela);
  janela.scrollTop = 0; janela.focus();
}
const pergunta = $('#pergunta');
function dialogo(html, ler) {
  return new Promise(ok => {
    pergunta.innerHTML = `<div class="alca"></div><form method="dialog">${html}</form>`;
    pergunta.returnValue = '';
    pergunta.onclose = () => ok(pergunta.returnValue === 'ok' ? ler() : null);
    nomear(pergunta);
    pergunta.showModal();
  });
}
const confirmar = (titulo, texto, acao, classe = 'perigo') => dialogo(`<h2>${esc(titulo)}</h2><p class="fraco">${esc(texto)}</p>
  <button class="${classe} largo" value="ok">${esc(acao)}</button><button class="largo" value="">Cancelar</button>`, () => true);
const perguntar = (titulo, valor, sugestoes = []) => dialogo(`<h2>${esc(titulo)}</h2>
  <input id="resposta" maxlength="60" value="${esc(valor)}" aria-label="${esc(titulo)}" autocomplete="off">
  <div class="chips">${sugestoes.map(s => `<button type="button" class="mini" data-p="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <button class="principal largo" value="ok">Salvar</button><button class="largo" value="" formnovalidate>Cancelar</button>`, () => $('#resposta').value.trim());
pergunta.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) $('#resposta').value = b.dataset.p; });
let sumir;
function aviso(texto) {
  const el = $('#aviso');
  el.textContent = texto; el.hidden = false;
  if (el.showPopover) { el.popover = 'manual'; el.matches(':popover-open') || el.showPopover(); }
  clearTimeout(sumir); sumir = setTimeout(() => { if (el.matches('[popover]:popover-open')) el.hidden = true, el.hidePopover(); else el.hidden = true; }, 3500);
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
const serieTexto = s => `${s.kg != null ? fmt(s.kg) + ' kg' : ''}${s.kg != null && s.reps != null ? ' × ' : ''}${s.reps != null ? s.reps + (s.kg == null ? ' reps' : '') : ''}`;
const linhaSerie = (i, hojeS, antes) => `<div class="serie ${hojeS ? 'salva' : ''}"><span>${i + 1}</span>
  <input class="s-kg" inputmode="decimal" aria-label="Carga da série ${i + 1} em kg" placeholder="${antes?.kg != null ? fmt(antes.kg) : 'kg'}" value="${fmt(hojeS?.kg)}">
  <input class="s-reps" inputmode="numeric" aria-label="Repetições da série ${i + 1}" placeholder="${antes?.reps ?? 'reps'}" value="${hojeS?.reps ?? ''}"></div>`;
// Sugere subir a carga quando todas as séries bateram o máximo de repetições
function dica(it, r) {
  const topo = Math.max(...(String(it.reps).match(/\d+/g) || []).map(Number));
  return isFinite(topo) && r?.series?.length >= alvoSeries(it) && r.series.every(s => s.reps >= topo)
    ? `Você fez ${topo} repetições em todas as séries. Tente subir a carga hoje.` : '';
}
// Próximo exercício do treino que ainda falta, a partir do atual (-1 = nenhum)
const proximo = (t, i) => t.itens.map((_, k) => (i + 1 + k) % t.itens.length).find(j => j !== i && !completo(t.itens[j])) ?? -1;
// Maior carga de cada dia, para o gráfico
const evolucao = nome => dados.registros.filter(r => r.nome === nome && r.carga != null).map(r => ({ data: r.data, kg: r.carga })).sort((a, b) => a.data.localeCompare(b.data));

const marca = `<span class="marca"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#c6f24e"/><g transform="rotate(-35 12 12)" fill="#10160a"><rect x="7" y="11" width="10" height="2"/><rect x="5.5" y="7" width="2.5" height="10" rx="1.2"/><rect x="16" y="7" width="2.5" height="10" rx="1.2"/></g></svg>GYM<b>ASTER</b></span>`;

function semana() {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  const dias = [...'STQQSSD'].map((letra, i) => {
    const x = new Date(d); x.setDate(d.getDate() + i);
    const iso = new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    return { letra, dia: x.getDate(), iso, feito: dados.registros.some(r => r.data === iso) };
  });
  const n = dias.filter(x => x.feito).length;
  return `<button class="semana" data-a="mes" aria-label="Ver calendário do mês"><b>${n ? `${n} ${n === 1 ? 'dia' : 'dias'} nesta semana` : 'Comece a semana'}</b>
    <div class="dias">${dias.map(x => `<div class="${x.feito ? 'feito' : ''} ${x.iso === hoje() ? 'hoje' : ''}"><small>${x.letra}</small><span>${x.dia}</span></div>`).join('')}</div></button>`;
}

const vazioCom = (ic, titulo, texto) => `<div class="vazio"><span>${icone(ic)}</span><b>${titulo}</b><p>${texto}</p></div>`;

const DIA = 864e5;
const marcar = (chave, dias = 0) => localStorage.setItem(chave, new Date(Date.parse(hoje()) + dias * DIA).toISOString().slice(0, 10));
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
  const d = { n: t.nome, i: t.itens.map(x => [x.nome, x.series, x.reps, dados.meus.find(m => m.nome === x.nome)?.grupo || '', x.descanso || 90]) };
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
// Na aba Treino a linha leva a treinar; na aba Montar, a editar
const linhaTreino = (t, montar) => `<button class="treino" data-a="abrirTreino" data-id="${t.id}">
    ${montar ? miniCorpo(t.itens.map(i => i.nome)) : foto(t.itens[0]?.nome)}<span class="cresce"><b>${esc(t.nome)}</b><small>${quantos(t)}</small></span><span class="acao">${montar ? 'Editar' : 'Treinar'}</span></button>`;
const heroi = (t, rotulo) => `<button class="heroi" data-a="abrirTreino" data-id="${t.id}"><span class="cresce"><span class="rotulo">${rotulo}</span><b>${esc(t.nome)}</b>
    <small>${t.itens.length} ${t.itens.length === 1 ? 'exercício' : 'exercícios'}${t.itens.length ? ' · ' + [...new Set(t.itens.map(i => grupoDe(i.nome)))].filter(Boolean).slice(0, 3).join(', ') : ''}</small>
    <span class="ver">Ver treino ${icone('seta')}</span></span>${miniCorpo(t.itens.map(i => i.nome))}</button>`;

// Aba Treino: escolher, iniciar e fazer. Nada é montado aqui.
function telaTreinos() {
  const t = dados.treinos.find(t => t.id === aberto);
  if (!t) {
    const andando = dados.treinos.find(x => x.id === emAndamento()?.treino), deHojeT = treinosDeHoje().filter(x => x !== andando);
    const outros = dados.treinos.filter(x => x !== andando && !deHojeT.includes(x));
    return `<header>${marca}<h1>Bora treinar</h1></header>
    ${andando ? heroi(andando, 'Voltar ao treino em andamento') : ''}
    ${deHojeT.map(x => heroi(x, 'Treino de hoje')).join('')}
    ${semana()}
    ${!dados.treinos.length ? `<h2>Escolha o treino</h2>${vazioCom('halter', 'Nenhum treino ainda', 'Monte o primeiro na aba Montar.')}<button class="principal largo" data-a="irMontar">Montar meu treino</button>`
      : outros.length ? `<h2>${outros.length < dados.treinos.length ? 'Outros treinos' : 'Escolha o treino'}</h2>${outros.map(x => linhaTreino(x)).join('')}` : ''}
    ${cartaoCorpo()}
    ${lembrete()}`;
  }
  const feitos = t.itens.filter(completo).length, atual = t.itens.findIndex(x => !completo(x));
  return `<div class="linha barra-topo"><button class="redondo" data-a="voltar" aria-label="Voltar">${icone('voltar')}</button>
    <div class="linha"><a class="botao redondo" href="spotify:" aria-label="Abrir o Spotify">${icone('musica')}</a><button class="redondo" data-a="descansar" aria-label="Descanso">${icone('relogio')}</button>
    <button class="redondo" data-a="editarTreino" aria-label="Editar este treino">${icone('lapis')}</button></div></div>
    <header class="cabeca-treino"><h1>${esc(t.nome)}</h1>${miniCorpo(t.itens.map(i => i.nome))}</header>
    ${cartaoCronometro(t)}
    ${t.itens.length ? `<div class="progresso"><div class="linha"><small>${feitos === t.itens.length ? 'Treino concluído' : 'Feitos hoje'}</small><b>${feitos}/${t.itens.length}</b></div><div class="segs">${t.itens.map(x => `<i class="${completo(x) ? 'ok' : ''}"></i>`).join('')}</div></div>` : ''}
    ${t.itens.map((it, i) => {
      const u = ultimo(it.nome), feito = completo(it), parcial = !feito && deHoje(it.nome)?.series.length;
      return `<div class="cartao exercicio ${feito ? 'feito' : i === atual ? 'atual' : ''}">
        <button class="so" data-a="como" data-n="${esc(it.nome)}" aria-label="Como fazer ${esc(it.nome)}">${foto(it.nome)}</button>
        <div class="cresce"><b>${esc(it.nome)}</b><small>${esc(it.series)} × ${esc(it.reps)}${u?.carga != null ? ` · última ${fmt(u.carga)} kg` : ''}</small>
          ${recorde(it.nome) ? '<span class="tag">Recorde</span> ' : ''}${feito ? '' : `<button class="link" data-a="como" data-n="${esc(it.nome)}">${icone('info')} Como fazer</button>`}</div>
        <button class="marcar" data-a="registrar" data-i="${i}" aria-label="${feito ? 'Feito. Mudar séries' : 'Anotar série'}">${feito ? icone('certo') : parcial ? `${parcial}/${alvoSeries(it)}` : 'Anotar'}</button></div>`;
    }).join('') || `${vazioCom('halter', 'Treino vazio', 'Escolha os exercícios na aba Montar.')}<button class="principal largo" data-a="editarTreino">Montar este treino</button>`}
    ${feitos ? '<button class="largo" data-a="resumo">Ver resumo do treino</button>' : ''}
    ${t.itens.length ? '<button class="largo" data-a="musculosTreino">Músculos deste treino</button>' : ''}`;
}

// Aba Montar: criar e editar os treinos
function telaMontar() {
  const t = dados.treinos.find(t => t.id === aberto);
  if (!t) return `<header><h1>Meus treinos</h1></header>
    ${dados.treinos.map(x => linhaTreino(x, true)).join('') || vazioCom('lapis', 'Nenhum treino ainda', 'Crie o primeiro e escolha os exercícios.')}
    <button class="principal largo" data-a="novoTreino">${icone('mais')} Novo treino</button>
    <button class="largo" data-a="receberTreino">Receber treino de um amigo</button>`;
  return `<div class="linha barra-topo"><button class="redondo" data-a="voltar" aria-label="Voltar">${icone('voltar')}</button>
    <button class="redondo" data-a="menuTreino" aria-label="Opções do treino">${icone('pontos')}</button></div>
    <header class="cabeca-treino"><div class="cresce"><small>Editando</small><h1>${esc(t.nome)}</h1></div>${miniCorpo(t.itens.map(i => i.nome))}</header>
    ${t.itens.length > 1 ? '<p class="fraco">Use as setas para mudar a ordem. Toque no exercício para editar.</p>' : ''}
    ${t.itens.map((it, i) => `<div class="cartao exercicio montagem"><span class="n">${i + 1}</span>
        <button class="editavel" data-a="editarItem" data-i="${i}">${foto(it.nome)}
          <span class="cresce"><b>${esc(it.nome)}</b><small>${esc(it.series)} × ${esc(it.reps)} · ${it.descanso || 90} s</small></span></button>
        <div class="ordem"><button data-a="mover" data-i="${i}" data-v="-1" aria-label="Subir ${esc(it.nome)}" ${i ? '' : 'disabled'}>${icone('cima')}</button>
          <button data-a="mover" data-i="${i}" data-v="1" aria-label="Descer ${esc(it.nome)}" ${i < t.itens.length - 1 ? '' : 'disabled'}>${icone('baixo')}</button></div></div>`).join('')
      || vazioCom('halter', 'Treino vazio', 'Escolha os exercícios deste treino.')}
    <button class="principal largo" data-a="escolher">${icone('mais')} Escolher exercícios</button>
    ${t.itens.length ? '<button class="largo" data-a="fazerTreino">Ir treinar</button>' : ''}
    ${t.itens.length ? `<div class="passos resumo-musculos">${mapaMuscular(t.itens.map(i => i.nome), 'Músculos deste treino')}</div>` : ''}`;
}

const topo = (titulo, voltar = '') => `<div class="linha topo">${voltar ? `<button class="redondo" data-a="grupo" data-g="${voltar}" aria-label="Voltar aos exercícios">${icone('voltar')}</button>` : ''}<h2 class="cresce">${esc(titulo)}</h2><button class="redondo" data-a="fechar" aria-label="Fechar">${icone('fechar')}</button></div>`;

let rolagem = 0, buscaAntes = '';
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let equipFiltro = '';
function cartoes(grupo, busca) {
  const t = dados.treinos.find(t => t.id === aberto), l = lista();
  const todos = (busca ? Object.entries(l).flatMap(([g, v]) => v.filter(n => semAcento(n).includes(semAcento(busca))).map(n => [n, g])) : l[grupo].map(n => [n, grupo]))
    .filter(([n]) => !equipFiltro || EQUIPAMENTO[n] === equipFiltro);
  // A busca mostra até 40 por vez, para não baixar centenas de fotos de uma vez
  const itens = busca ? todos.slice(0, 40) : todos;
  return itens.map(([n, g]) => {
    const tem = t.itens.some(i => i.nome === n);
    return `<div class="item ${tem ? 'marcado' : ''}">
      <button class="so" data-a="como" data-n="${esc(n)}" data-g="${grupo}" aria-label="Como fazer ${esc(n)}">${foto(n, 'capa')}<span class="cresce"><b>${esc(n)}</b><small>${Object.hasOwn(EQUIPAMENTO, n) && EQUIPAMENTO[n] || 'Criado por você'}</small></span></button>
      <button class="marca-add" aria-pressed="${tem}" aria-label="${tem ? 'Tirar' : 'Adicionar'} ${esc(n)}" data-a="alternar" data-g="${g}" data-n="${esc(n)}">${icone(tem ? 'certo' : 'mais')}</button></div>`;
  }).join('') + (todos.length > itens.length ? '<p class="fraco">Há mais resultados. Continue digitando.</p>' : '')
    || `<p class="fraco">${equipFiltro ? `Nada em "${equipFiltro}" aqui. Toque em "Todos" ou escolha outro grupo.` : 'Nada encontrado. Você pode criar o exercício abaixo.'}</p>`;
}

function escolher(grupo) {
  const t = dados.treinos.find(t => t.id === aberto);
  abrir(`<div class="fixo">${topo('Exercícios')}
    <input id="busca" type="search" placeholder="Buscar exercício" aria-label="Buscar exercício" data-g="${grupo}" autocomplete="off">
    <div class="chips">${Object.keys(EXERCICIOS).map(g => `<button class="mini" aria-pressed="${g === grupo}" data-a="grupo" data-g="${g}">${g}</button>`).join('')}</div>
    <div class="chips equipamentos" role="group" aria-label="Equipamento">${['', ...EQUIPAMENTOS].map(e => `<button class="mini" aria-pressed="${e === equipFiltro}" data-a="equip" data-e="${e}" data-g="${grupo}">${e || 'Todos'}</button>`).join('')}</div></div>
    <div class="catalogo">${cartoes(grupo, '')}</div>
    <label for="meu">Não achou? Crie um em ${grupo}</label>
    <div class="linha"><input id="meu" maxlength="60" placeholder="Nome do exercício"><button data-a="criarMeu" data-g="${grupo}">Criar</button></div>
    <div class="rodape"><button class="principal largo" data-a="fechar">Concluir (${t.itens.length})</button></div>`);
  janela.classList.add('alta');
  janela.querySelectorAll('.chips [aria-pressed=true]').forEach(aceso => { aceso.parentNode.scrollLeft = aceso.offsetLeft - 60; });
}
document.addEventListener('input', e => {
  if (e.target.id === 'busca') $('.catalogo', janela).innerHTML = cartoes(e.target.dataset.g, e.target.value.trim());
});
janela.addEventListener('close', () => janela.classList.remove('alta'));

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
  if (trava() && !liberado) return `<header><h1>Minhas fotos</h1></header>
    ${vazioCom('cadeado', 'Fotos protegidas', 'Digite a senha para ver.')}
    <button class="principal largo" data-a="desbloquear">Desbloquear</button><button class="largo" data-a="esqueci">Esqueci a senha</button>`;
  const f = await todasFotos(), dia = diaFotos || hoje();
  const doAngulo = f.filter(x => x.angulo === anguloVer), a = doAngulo[0], z = doAngulo.at(-1);
  const datas = [...new Set(f.filter(x => ANGULOS[x.angulo]).map(x => x.data))].reverse().filter(d => d !== dia);
  const soltas = f.filter(x => !ANGULOS[x.angulo]);
  const comparar = f.some(x => ANGULOS[x.angulo]) ? `<h2>Antes e depois</h2>
      <div class="segmentos">${Object.entries(ANGULOS).map(([k, nome]) => `<button aria-pressed="${k === anguloVer}" data-a="angulo" data-k="${k}">${nome.replace('Lado ', '')}</button>`).join('')}</div>
      ${doAngulo.length > 1 ? `<div class="compara">
        <div><div class="moldura"><img id="img0" src="${a.img}" alt="antes">${selo(a.data, 'selo0')}</div><select data-c="0" aria-label="Data de antes">${opcoes(doAngulo, a.id)}</select></div>
        <div><div class="moldura"><img id="img1" src="${z.img}" alt="depois">${selo(z.data, 'selo1')}</div><select data-c="1" aria-label="Data de depois">${opcoes(doAngulo, z.id)}</select></div></div>
        <button class="largo" data-a="deslizar">Comparar deslizando</button>`
        : '<p class="fraco">Falta mais uma foto deste ângulo para comparar.</p>'}` : '';
  const temPar = Object.keys(ANGULOS).some(k => f.filter(x => x.angulo === k).length > 1);
  const doDia = Object.keys(ANGULOS).filter(k => f.some(x => x.data === dia && x.angulo === k)).length;
  return `<header><h1>Minhas fotos</h1></header>
    ${temPar ? comparar : ''}
    <div class="linha titulo"><h2>${diaFotos ? 'Fotos do dia' : 'Fotos de hoje'}</h2><small>${doDia} de 4</small></div>
    <div class="duas"><div><label for="diaFotos">Data</label>${campoData(dia, `id="diaFotos" max="${hoje()}"`)}</div>
      <div><label for="pesoDia">Peso (kg)</label><div class="linha"><input id="pesoDia" inputmode="decimal" placeholder="62,5" value="${fmt(pesoDe(dia))}"><button data-a="pesarDia" data-dia="${dia}" aria-label="Salvar peso">${icone('certo')}</button></div></div></div>
    ${quadro(f, dia)}
    <p class="fraco">Mesma luz, distância e posição ajudam a comparar. As fotos ficam só neste celular.</p>
    ${temPar ? '' : comparar}
    ${datas.map(d => `<h2>${comPeso(d)}</h2>${quadro(f, d)}`).join('')}
    ${soltas.length ? `<h2>Sem ângulo</h2><p class="fraco">Toque na foto para escolher o ângulo.</p>
      <div class="grade">${soltas.map(x => `<button data-a="verFoto" data-id="${x.id}"><img src="${x.img}" alt="foto de ${br(x.data)}">${selo(x.data)}${br(x.data)}</button>`).join('')}</div>` : ''}`;
}
const opcoes = (f, sel) => f.map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${br(x.data)}</option>`).join('');

function grafico(p, o = 'Peso', un = 'kg') {
  if (p.length < 2) return '<p class="fraco">Anote em mais um dia para ver o gráfico.</p>';
  const u = p.slice(-20), v = u.map(x => x.kg), min = Math.min(...v), max = Math.max(...v);
  const dia = s => Date.parse(s), t0 = dia(u[0].data), t1 = dia(u.at(-1).data);
  const xy = u.map(x => [12 + (dia(x.data) - t0) / (t1 - t0 || 1) * 296, max === min ? 60 : 86 - (x.kg - min) / (max - min) * 60]);
  const pts = xy.map(c => c.map(n => n.toFixed(1)).join(',')).join(' ');
  return `<svg class="grafico" viewBox="0 0 320 124" role="img" aria-label="${o} de ${fmt(u[0].kg)} a ${fmt(u.at(-1).kg)} ${un}">
    <defs><linearGradient id="area-${o}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6f24e" stop-opacity=".28"/><stop offset="1" stop-color="#c6f24e" stop-opacity="0"/></linearGradient></defs>
    <path d="M12 22H308M12 92H308" class="grade-g"/><polygon points="${xy[0][0]},92 ${pts} ${xy.at(-1)[0]},92" fill="url(#area-${o})"/>
    <polyline points="${pts}" fill="none" stroke="#c6f24e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${xy.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#c6f24e"/>`).join('')}
    <text x="12" y="14">${min === max ? '' : `máx ${fmt(max)} ${un}`}</text><text x="12" y="105">${min === max ? '' : `mín ${fmt(min)} ${un}`}</text>
    <text x="12" y="119">${br(u[0].data).slice(0, 5)}</text><text x="308" y="119" text-anchor="end">${br(u.at(-1).data).slice(0, 5)}</text></svg>`;
}

function telaObjetivos() {
  const p = dados.pesos, atual = p.at(-1), dif = p.length > 1 ? Math.round((atual.kg - p[0].kg) * 10) / 10 : 0;
  return `<header><h1>Objetivos</h1></header>
    <div class="peso">${atual ? `<div class="linha"><div><span class="num">${fmt(atual.kg)}</span> <small>kg em ${br(atual.data)}</small></div>
        ${p.length > 1 ? `<span class="tag">${dif > 0 ? '+' : ''}${fmt(dif)} kg</span>` : ''}</div>` : '<b>Meu peso</b>'}${grafico(p)}${ritmo()}
      <div class="linha"><input id="peso" inputmode="decimal" placeholder="Peso de hoje (kg)" aria-label="Peso de hoje em kg"><button data-a="pesar">Anotar</button></div></div>
    ${dados.usaNutri ? cartaoNutri() : ''}
    <h2>Minhas metas</h2>
    ${dados.metas.map(m => {
      const pct = m.alvo === m.inicio ? 100 : Math.max(0, Math.min(100, (m.atual - m.inicio) / (m.alvo - m.inicio) * 100));
      return `<button class="meta" data-a="meta" data-id="${m.id}"><span class="linha"><b>${esc(m.nome)}</b><span class="tag">${Math.round(pct)}%</span></span>
        <small>${fmt(m.atual)} de ${fmt(m.alvo)} ${esc(m.un)} · começou com ${fmt(m.inicio)}</small><span class="barra"><i style="width:${pct}%"></i></span></button>`;
    }).join('') || vazioCom('alvo', 'Nenhuma meta', 'Ex.: peso, braço ou carga no supino.')}
    <button class="largo" data-a="meta">${icone('mais')} Novo objetivo</button>
    ${cartaoMedidas()}
    ${musculosDaSemana()}
    <h2>Mais</h2>
    <div class="lista"><button data-a="mes">${icone('relogio')}<span class="cresce">Calendário de treinos</span>${icone('seta')}</button>
      <button data-a="guia">${icone('info')}<span class="cresce">Guia do iniciante</span>${icone('seta')}</button>
      <button data-a="alternarNutri" role="switch" aria-checked="${!!dados.usaNutri}">${icone('alvo')}<span class="cresce">Contador de proteína e água<small>${dados.usaNutri ? 'Ligado. Aparece em Hoje.' : 'Desligado.'}</small></span><span class="chave"></span></button>
      <button data-a="senha">${icone('cadeado')}<span class="cresce">${trava() ? 'Remover senha das fotos' : 'Criar senha das fotos'}<small>${trava() ? 'Ativada neste celular.' : 'Pede uma senha para ver as fotos.'}</small></span>${icone('seta')}</button><button data-a="exportar">${icone('enviar')}<span class="cresce">Exportar backup<small>${localStorage.getItem('gymaster-backup') ? `Último: ${br(localStorage.getItem('gymaster-backup'))}.` : 'Nunca feito.'} Contém suas fotos e pesos.</small></span>${icone('seta')}</button>
      <label class="botao">${icone('receber')}<span class="cresce">Restaurar backup<small>Use só um arquivo que você mesmo exportou.</small></span>${icone('seta')}<input id="restaurar" type="file" accept=".json,application/json" hidden></label></div>
    <p class="versao">Gymaster · versão 30</p>`;
}

async function desenhar() {
  // Marca se há fotos, para o lembrete de backup
  if ((await fotos('readonly', s => s.count())) > 0) localStorage.setItem('gymaster-tem-foto', '1'); else localStorage.removeItem('gymaster-tem-foto');
  const onde = aba + (aberto || '');
  if (tela.dataset.onde !== onde) { tela.dataset.onde = onde; tela.classList.remove('entra'); void tela.offsetWidth; tela.classList.add('entra'); }
  tela.innerHTML = barraTreino() + (aba === 'treino' ? telaTreinos() : aba === 'montar' ? telaMontar() : aba === 'fotos' ? await telaFotos() : telaObjetivos());
  document.querySelectorAll('nav button').forEach(b => { const ativa = b.dataset.aba === aba; b.classList.toggle('ativa', ativa); ativa ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  telaAcesa();
  ajustarContinuar();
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
  el.innerHTML = '<div class="linha"><span></span><div><button class="mini" data-d="mais">+15 s</button> <button class="mini" data-d="pular">Pular</button></div></div><div class="barra"><i></i></div>';
  const texto = $('span', el), barra = $('i', el);
  const passo = () => {
    const resta = Math.max(0, fim - Date.now());
    const s = Math.ceil(resta / 1000);
    texto.textContent = resta ? `Descanso ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Bora! Próxima série';
    barra.style.width = `${resta / total * 100}%`;
    if (!resta) clearInterval(relogio);
  };
  passo(); relogio = setInterval(passo, 250);
  el.onclick = e => {
    const b = e.target.closest('[data-d]');
    if (b?.dataset.d === 'mais' && fim > Date.now()) { fim += 15000; total += 15000; agendarSom(fim - Date.now()); passo(); }
    else if (b?.dataset.d === 'pular' || fim <= Date.now()) { clearInterval(relogio); pararSom(); el.hidden = true; }
  };
}

const treinoAberto = () => dados.treinos.find(t => t.id === aberto);
const acoes = {
  fechar: () => janela.close(),
  voltar: () => { aberto = null; },
  abrirTreino: d => { aberto = d.id; scrollTo(0, 0); },
  irMontar: () => { aba = 'montar'; aberto = null; scrollTo(0, 0); },
  editarTreino: () => { aba = 'montar'; scrollTo(0, 0); },
  fazerTreino: () => { aba = 'treino'; scrollTo(0, 0); },
  musculosTreino: () => abrir(`${topo(treinoAberto().nome)}<div class="passos">${mapaMuscular(treinoAberto().itens.map(i => i.nome), 'Músculos deste treino')}</div>`),
  novoTreino: async () => {
    const nome = await perguntar('Novo treino', `Treino ${String.fromCharCode(65 + dados.treinos.length % 26)}`, ['Peito e tríceps', 'Costas e bíceps', 'Pernas', 'Ombros']);
    if (nome) { aberto = novoId(); dados.treinos.push({ id: aberto, nome, itens: [] }); scrollTo(0, 0); }
  },
  menuTreino: () => abrir(`${topo(treinoAberto().nome)}<button class="largo" data-a="compartilharTreino">Compartilhar com amigo</button><button class="largo" data-a="diasTreino">Dias da semana</button><button class="largo" data-a="renomearTreino">Renomear</button><button class="perigo largo" data-a="apagarTreino">${icone('lixo')} Apagar treino</button>`),
  compartilharTreino: () => {
    const t = treinoAberto();
    janela.close();
    if (!t.itens.length) return aviso('Adicione exercícios antes de compartilhar');
    const texto = `Treino "${t.nome}" do Gymaster\n${t.itens.map(i => `- ${i.nome}: ${i.series} × ${i.reps}`).join('\n')}\n\nPara usar: copie esta mensagem, abra o Gymaster e toque em "Receber treino de um amigo".\n${codigoTreino(t)}`;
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
  apagarTreino: async () => {
    janela.close();
    if (await confirmar(`Apagar "${treinoAberto().nome}"?`, 'O histórico de cargas continua guardado.', 'Apagar treino')) { dados.treinos = dados.treinos.filter(t => t.id !== aberto); aberto = null; }
  },
  como: d => {
    const p = PASTAS[d.n];
    if (d.g) { rolagem = janela.scrollTop; buscaAntes = $('#busca', janela)?.value || ''; }
    abrir(`<div class="fixo">${topo(d.n, d.g)}</div>
      ${p ? `<div class="demo"><img src="${BASE}${p}/0.jpg" alt="Posição inicial" crossorigin="anonymous"><img src="${BASE}${p}/1.jpg" alt="Posição final" crossorigin="anonymous"></div>
        ` : ''}
      <span class="tag">${esc(grupoDe(d.n))}</span>
      <div class="passos">${mapaMuscular(d.n)}</div>
      ${INSTRUCOES[d.n] ? `<div class="passos">${['Posição inicial', 'Movimento', 'Evite'].map((titulo, i) => `<h3>${titulo}</h3><p>${INSTRUCOES[d.n][i]}</p>`).join('')}
        <p class="fraco">Solte o ar na parte de força e puxe o ar na volta. Comece com pouca carga, peça para um instrutor conferir sua execução e pare se sentir dor.</p></div>` : ''}`);
    janela.classList.add('alta');
  },
  equip: d => { const busca = $('#busca', janela).value; equipFiltro = d.e; escolher(d.g); if (busca) { $('#busca', janela).value = busca; $('.catalogo', janela).innerHTML = cartoes(d.g, busca.trim()); } },
  escolher: () => { rolagem = 0; equipFiltro = ''; escolher(grupoDe(treinoAberto().itens[0]?.nome) || 'Peito'); },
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
    if (!nome) return;
    if (!lista()[d.g].includes(nome)) dados.meus.push({ nome, grupo: d.g });
    if (!treinoAberto().itens.some(i => i.nome === nome)) treinoAberto().itens.push({ nome, series: '3', reps: '8–12' });
    escolher(d.g); aviso('Exercício criado e adicionado ao treino');
  },
  editarItem: d => {
    const it = treinoAberto().itens[d.i];
    abrir(`${topo(it.nome)}<div class="duas"><div><label for="series">Séries</label><input id="series" inputmode="numeric" value="${esc(it.series)}"></div>
      <div><label for="reps">Repetições</label><input id="reps" value="${esc(it.reps)}"></div></div>
      <label for="descansoItem">Descanso entre séries</label>
      <select id="descansoItem">${[60, 90, 120, 180].map(s => `<option value="${s}" ${(it.descanso || 90) === s ? 'selected' : ''}>${s < 120 ? s + ' segundos' : s / 60 + ' minutos'}</option>`).join('')}</select>
      <button class="principal largo" data-a="salvarItem" data-i="${d.i}">Salvar</button>
      <div class="lista"><button data-a="trocar" data-i="${d.i}"><span class="cresce">Trocar exercício</span>${icone('seta')}</button>
      <button data-a="como" data-n="${esc(it.nome)}"><span class="cresce">Como fazer</span>${icone('seta')}</button></div>
      <button class="perigo largo" data-a="tirarItem" data-i="${d.i}">Tirar do treino</button>`);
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
    const antes = i => a?.series?.length ? a.series[Math.min(i, a.series.length - 1)] : a?.carga != null ? { kg: a.carga } : null;
    const prox = proximo(treinoAberto(), Number(d.i));
    const texto = a ? (a.series?.length ? a.series.map(serieTexto).join(' · ') : a.carga != null ? `${fmt(a.carga)} kg` : 'feito') : '';
    abrir(`${topo(nome)}
      <div class="linha resumo-ex">${foto(nome, 'bolinha')}<p class="fraco cresce">${a ? `Da última vez (${br(a.data)}): ${texto}` : 'Anote a carga e as repetições de cada série.'}</p></div>
      ${dica(it, a) ? `<p class="dica">${dica(it, a)}</p>` : ''}
      <div class="serie cabeca"><span>Série</span><small>Carga (kg)</small><small>Repetições</small></div>
      <div id="series-lista">${Array.from({ length: n }, (_, i) => linhaSerie(i, r?.series?.[i], antes(i))).join('')}</div>
      <div class="linha"><button class="mini" data-a="maisSerie">${icone('mais')} Série</button>
        ${a ? `<button class="mini" data-a="repetir">Igual à última</button>` : ''}</div>
      ${graf.length ? `<h3>Evolução da carga</h3>${graf.length > 1 ? grafico(graf, 'Carga') : `<p class="fraco">O gráfico aparece depois de dois dias anotados.</p>`}` : ''}
      <div class="rodape">${completo(it) && prox >= 0
        ? `<button class="principal largo" data-a="salvarCarga" data-i="${d.i}" data-p="${prox}">Próximo: ${esc(treinoAberto().itens[prox].nome)} ${icone('seta')}</button>
          <button class="largo" data-a="salvarCarga" data-i="${d.i}">Salvar alterações</button>`
        : `<button class="principal largo" data-a="salvarCarga" data-i="${d.i}">Salvar e descansar</button>`}</div>`);
    $('#series-lista .serie:not(.salva)', janela)?.classList.add('proxima');
  },
  maisSerie: () => {
    const l = $('#series-lista');
    if (l.children.length < 10) l.insertAdjacentHTML('beforeend', linhaSerie(l.children.length));
  },
  // Preenche os campos vazios com o que está em cinza (a última vez)
  repetir: () => janela.querySelectorAll('#series-lista input').forEach(c => { if (!c.value && num(c.placeholder) !== null) c.value = c.placeholder; }),
  salvarCarga: d => {
    const item = treinoAberto().itens[d.i], nome = item.nome;
    const series = [...janela.querySelectorAll('#series-lista .serie')].map(l => {
      const kg = num($('.s-kg', l).value), reps = num($('.s-reps', l).value);
      return { kg: kg != null && kg >= 0 ? kg : null, reps: reps != null && reps >= 0 ? Math.round(reps) : null };
    }).filter(s => s.kg != null || s.reps != null);
    const comSeries = !!$('#series-lista', janela), jaEraRecorde = recorde(nome), antes = niveis();
    if (!series.length && comSeries) return aviso('Anote pelo menos uma série');
    const cargas = series.map(s => s.kg).filter(k => k != null);
    dados.registros = dados.registros.filter(r => !(r.nome === nome && r.data === hoje()));
    dados.registros.push({ nome, data: hoje(), carga: cargas.length ? Math.max(...cargas) : null, series });
    Object.assign(sessao(aberto), { fim: Date.now(), exercicio: nome });
    const subiu = Object.entries(niveis()).filter(([k, n]) => n > antes[k]).map(([k, n]) => `${NOMES_MUSCULOS[k]} subiu para o nível ${n}`);
    const novidades = [!jaEraRecorde && recorde(nome) ? 'Recorde de carga em ' + nome : '', ...subiu.slice(0, 2)].filter(Boolean);
    if (novidades.length) aviso(novidades.join('. '));
    if (treinoAberto().itens.every(completo)) { encerrarTreino(); mostrarResumo(); return; }
    // Botão "Próximo": salva o que foi corrigido antes de abrir o seguinte
    if (d.p !== undefined) { acoes.registrar({ i: d.p }); return; }
    if (!comSeries) { janela.close(); return; }
    const onde = janela.scrollTop;
    acoes.registrar(d);
    descansar(item.descanso || 90);
    janela.scrollTop = onde;
  },
  descansar,
  verFoto: async d => {
    const x = await fotos('readonly', s => s.get(d.id));
    abrir(`${topo('Foto')}<div class="moldura"><img src="${x.img}" alt="foto">${selo(x.data)}</div><label for="dataFoto">Data</label>${campoData(x.data, `id="dataFoto" data-id="${x.id}"`)}
      <label for="anguloFoto">Ângulo</label><select id="anguloFoto" data-id="${x.id}"><option value="">Sem ângulo</option>${Object.entries(ANGULOS).map(([k, nome]) => `<option value="${k}" ${x.angulo === k ? 'selected' : ''}>${nome}</option>`).join('')}</select>
      <button class="perigo largo" data-a="apagarFoto" data-id="${x.id}">${icone('lixo')} Apagar foto</button>`);
  },
  apagarFoto: async d => { if (await confirmar('Apagar esta foto?', 'Não dá para desfazer.', 'Apagar foto')) { await fotos('readwrite', s => s.delete(d.id)); janela.close(); } },
  camera: d => abrirCamera(d.k, d.dia),
  angulo: d => { anguloVer = d.k; },
  meta: d => {
    const m = dados.metas.find(m => m.id === d.id) || { nome: '', un: 'kg', inicio: '', atual: '', alvo: '' };
    abrir(`${topo(d.id ? 'Editar objetivo' : 'Novo objetivo')}<label for="mNome">Nome</label><input id="mNome" value="${esc(m.nome)}" placeholder="Ex.: Braço">
      <div class="tres"><div><label for="mInicio">Começo</label><input id="mInicio" inputmode="decimal" value="${fmt(m.inicio)}"></div>
      <div><label for="mAtual">Hoje</label><input id="mAtual" inputmode="decimal" value="${fmt(m.atual)}"></div>
      <div><label for="mAlvo">Meta</label><input id="mAlvo" inputmode="decimal" value="${fmt(m.alvo)}"></div></div>
      <label for="mUn">Unidade</label><input id="mUn" value="${esc(m.un)}">
      <button class="principal largo" data-a="salvarMeta" data-id="${d.id || ''}">Salvar</button>
      ${d.id ? `<button class="perigo largo" data-a="apagarMeta" data-id="${d.id}">Apagar objetivo</button>` : ''}`);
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
    if (await confirmar('Apagar objetivo?', 'Não dá para desfazer.', 'Apagar')) dados.metas = dados.metas.filter(m => m.id !== d.id);
  },
  pesarDia: d => anotarPeso(d.dia, $('#pesoDia').value),
  pesar: () => {
    anotarPeso(hoje(), $('#peso').value);
  },
  adiar: () => marcar('gymaster-adiado', 7),
  senha: () => configurarSenha(),
  desbloquear: () => liberar(),
  esqueci: () => esqueciSenha()
};

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.aba) { aba = b.dataset.aba; aberto = null; scrollTo(0, 0); }
  else if (acoes[b.dataset.a]) await acoes[b.dataset.a](b.dataset, b);
  else return;
  salvar();
  // Passos dentro de uma janela aberta não precisam redesenhar a tela de trás
  if (!['alternar', 'maisSerie', 'repetir', 'como', 'grupo', 'equip'].includes(b.dataset.a)) desenhar();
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
      if (!await liberar()) { el.value = ''; return; }
      const texto = await abrirBackup(await el.files[0].text());
      if (texto === null) { el.value = ''; return; }
      const b = lerBackup(texto);
      if (!await confirmar('Substituir tudo pelo backup?', `Ele tem ${b.fotos.length} foto(s) e ${b.dados.treinos.length} treino(s). O que está no app agora será apagado.${b.ignoradas ? ` ${b.ignoradas} foto(s) com defeito não serão restauradas.` : ''}`, 'Substituir')) { el.value = ''; return; }
      await fotos('readwrite', s => { const r = s.clear(); b.fotos.forEach(f => s.put(f)); return r; });
      dados = { ...vazio(), ...b.dados }; salvar();
    } else return;
    desenhar();
  } catch (erro) { aviso('Não deu certo: ' + erro.message); }
});

// Sem zoom: o iPhone ignora o ajuste da página, então o gesto de pinça é barrado aqui
['gesturestart', 'gesturechange'].forEach(g => document.addEventListener(g, e => e.preventDefault(), { passive: false }));
document.querySelectorAll('nav button').forEach(b => b.insertAdjacentHTML('afterbegin', icone(b.dataset.i)));
if ('serviceWorker' in navigator) {
  // Quando chega uma versão nova, recarrega sozinho
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update(); });
  });
}
