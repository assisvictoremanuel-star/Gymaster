// Perfil: a ficha da pessoa, o nível geral e o tempo de treino. Tudo calculado e guardado só neste aparelho
Object.assign(ICONES, { pessoa: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6' });
const OBJETIVOS = { massa: 'Ganhar massa', gordura: 'Perder gordura', forca: 'Ficar mais forte', saude: 'Cuidar da saúde' };

/* ---------- contas ---------- */
// Minutos de uma sessão. Um treino esquecido aberto não passa de 5 horas
const minutosSessao = s => {
  const fim = s.ativo && s.data === hoje() ? Date.now() : s.fim;
  return ((fim && s.inicio ? Math.min(3e5 * 60, Math.max(0, fim - s.inicio)) : 0) + (s.soma || 0)) / 6e4;
};
const minutosEm = filtro => dados.sessoes.filter(s => filtro(s.data)).reduce((t, s) => t + minutosSessao(s), 0);
const duracao = min => {
  const m = Math.round(min), h = Math.floor(m / 60);
  return !h ? `<b>${m}</b> min` : h > 99 || !(m % 60) ? `<b>${h}</b> h` : `<b>${h}</b> h <b>${String(m % 60).padStart(2, '0')}</b> min`;
};
// Cada série vale 10 pontos e cada recorde de carga, 30. Nível 2 com 100 pontos, 3 com 400, 4 com 900...
function nivelGeral() {
  const maiores = {};
  let pontos = 0, recordes = 0, todosRecordes = 0;
  const ano = hoje().slice(0, 4);
  [...dados.registros].sort((a, b) => a.data.localeCompare(b.data)).forEach(r => {
    const bateu = maiores[r.nome] > 0 && r.carga > maiores[r.nome];
    maiores[r.nome] = Math.max(maiores[r.nome] || 0, r.carga || 0);
    pontos += (r.series?.length || 1) * 10 + (bateu ? 30 : 0);
    if (bateu) todosRecordes++;
    if (bateu && r.data.startsWith(ano)) recordes++;
  });
  const nivel = Math.floor(Math.sqrt(pontos / 100)) + 1, base = 100 * (nivel - 1) ** 2, prox = 100 * nivel ** 2;
  return { nivel, recordes, todosRecordes, pct: (pontos - base) / (prox - base) * 100, faltam: Math.ceil((prox - pontos) / 10), nome: nivel < 5 ? 'Começando' : nivel < 10 ? 'Constante' : nivel < 20 ? 'Dedicado' : 'Veterano' };
}
function idade(nascimento) {
  if (!nascimento) return null;
  const [a, m, d] = nascimento.split('-').map(Number), [ha, hm, hd] = hoje().split('-').map(Number);
  return ha - a - (hm < m || hm === m && hd < d ? 1 : 0);
}

// Peso dividido pela altura ao quadrado. As faixas são as de adultos, de 20 a 59 anos
function imc(kg, cm, anos) {
  if (!kg || !cm) return null;
  const v = Math.round(kg / (cm / 100) ** 2 * 10) / 10;
  const faixa = anos != null && (anos < 20 || anos > 59) ? '' : v < 18.5 ? 'Abaixo do peso' : v < 25 ? 'Peso normal' : v < 30 ? 'Sobrepeso' : 'Obesidade';
  return { v, faixa };
}

/* ---------- desenho ---------- */
// Inicial do nome dentro de um anel que mostra quanto falta para o próximo nível
const retrato = (n, classe = '') => {
  const inicial = [...(dados.perfil?.nome || '')][0];
  return `<span class="retrato ${classe}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5"/><circle class="anel" cx="24" cy="24" r="22.5" pathLength="100" stroke-dasharray="${n.pct ? Math.max(2, n.pct) : 0} 100"/></svg>${inicial ? `<b>${esc(inicial.toUpperCase())}</b>` : icone('pessoa')}</span>`;
};
const botaoPerfil = () => `<button class="so abrir-perfil" data-a="perfil" aria-label="Meu perfil">${retrato(nivelGeral())}</button>`;

const quadros = (dias, soma, recordes) => `<div class="quadros">${[[dias, 'dia treinado', 'dias treinados'], [soma.series, 'série', 'séries'], [soma.volume, 'kg levantados', 'kg levantados'], [recordes, 'recorde de carga', 'recordes de carga']].map(([v, um, varios]) => `<div><b>${milhar(v)}</b><small>${v === 1 ? um : varios}</small></div>`).join('')}</div>`;

function telaPerfil() {
  const p = dados.perfil || {}, n = nivelGeral(), ano = hoje().slice(0, 4), desde = inicioSemana();
  const doAno = dados.registros.filter(r => r.data.startsWith(ano)), soma = numeros(doAno), dias = new Set(doAno.map(r => r.data)).size;
  const semana = Array.from({ length: 7 }, (_, i) => { const d = new Date(desde + 'T12:00'); d.setDate(d.getDate() + i); return minutosEm(x => x === isoDe(d)); }), maior = Math.max(...semana, 1);
  const massa = imc(pesoAtual(), p.altura, idade(p.nascimento));
  const linhas = [['Idade', idade(p.nascimento) != null ? `${idade(p.nascimento)} anos` : ''], ['Altura', p.altura ? `${fmt((p.altura / 100).toFixed(2))} m` : ''], ['Peso', pesoAtual() ? `${fmt(pesoAtual())} kg` : ''],
    ['IMC', massa ? [fmt(massa.v.toFixed(1)), massa.faixa].filter(Boolean).join(' · ') : p.altura ? 'Falta o peso' : pesoAtual() && p.nome ? 'Falta a altura' : ''],
    ['Sexo', { h: 'Homem', m: 'Mulher' }[p.sexo] || ''], ['Objetivo', OBJETIVOS[p.objetivo] || ''], ['Treina aqui desde', dados.registros.length ? br(dados.registros.reduce((m, r) => r.data < m ? r.data : m, hoje())) : '']].filter(l => l[1]);
  const temFicha = p.nome || p.nascimento || p.altura || p.objetivo || p.sexo;
  return `<div class="linha barra-topo"><button class="redondo" data-a="voltar" aria-label="Voltar">${icone('voltar')}</button>${temFicha ? `<button class="redondo" data-a="editarPerfil" aria-label="Editar ficha">${icone('lapis')}</button>` : ''}</div>
    <header class="cabeca-perfil">${retrato(n, 'grande')}<div class="cresce"><h1 class="${(p.nome || '').length > 14 ? 'longo' : ''}">${esc(p.nome || 'Meu perfil')}</h1><p><b>Nível ${n.nivel}</b> · ${n.nome}</p><p>${n.faltam === 1 ? 'Falta 1 série' : `Faltam ${n.faltam} séries`} para o nível ${n.nivel + 1}</p></div></header>
    ${temFicha ? '' : '<button class="principal largo" data-a="editarPerfil">Fazer minha ficha</button>'}
    ${!dados.registros.length && !dados.sessoes.length ? '<p class="fraco espera">Seu tempo e seus totais aparecem depois do primeiro treino.</p>' : `<h2>Tempo de treino</h2>
    <div class="numeros tempos">${[['Hoje', minutosEm(d => d === hoje())], ['Esta semana', minutosEm(d => d >= desde)], ['Este ano', minutosEm(d => d.startsWith(ano))]].map(([t, m]) => `<div><small>${t}</small><p>${duracao(m)}</p></div>`).join('')}</div>
    <div class="colunas" role="img" aria-label="Minutos por dia nesta semana: ${semana.map((m, i) => `${DIAS[i]} ${Math.round(m)}`).join(', ')}">${semana.map((m, i) => `<div class="${i === diaSemana() ? 'hoje' : ''}"><span><i style="height:${m ? Math.max(6, m / maior * 100) : 0}%"></i></span><small>${'STQQSSD'[i]}</small></div>`).join('')}</div>
    <h2>Em ${ano}</h2>
    ${quadros(dias, soma, n.recordes)}
    ${dados.registros.some(r => r.data < ano) ? `<h2>Desde o começo</h2>${quadros(new Set(dados.registros.map(r => r.data)).size, numeros(dados.registros), n.todosRecordes)}` : ''}`}
    ${linhas.length ? `<h2>Ficha</h2><dl class="ficha">${linhas.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${massa ? '<p class="fraco nota">O IMC não separa músculo de gordura: quem treina pode pesar mais e estar bem. Use só como referência.</p>' : ''}` : ''}
    ${dados.registros.length ? '<button class="largo" data-a="verCorpo">Níveis por músculo</button>' : ''}
    <p class="privado centrado">${icone('cadeado')} Fica só neste celular</p>`;
}

/* ---------- ações ---------- */
Object.assign(acoes, {
  perfil: () => { aba = 'perfil'; aberto = null; scrollTo(0, 0); },
  editarPerfil: () => {
    const p = dados.perfil || {};
    abrir(`${topo('Minha ficha')}<label for="pNome">Nome</label><input id="pNome" maxlength="30" autocomplete="given-name" value="${esc(p.nome || '')}" placeholder="Como quer ser chamado">
      <div class="duas"><div><label for="pNasc">Nascimento</label><div class="data"><span>${p.nascimento ? br(p.nascimento) : 'Escolher'}</span><input id="pNasc" type="date" max="${hoje()}" value="${p.nascimento || ''}"></div></div>
      <div><label for="pAltura">Altura (cm)</label><input id="pAltura" inputmode="decimal" maxlength="5" value="${p.altura || ''}" placeholder="175"></div></div>
      <label for="pPeso">Peso de hoje (kg)</label><input id="pPeso" inputmode="decimal" maxlength="5" value="${fmt(pesoDe(hoje()))}" placeholder="${pesoAtual() ? fmt(pesoAtual()) : '70'}">
      <div class="linha rotulo-campo"><span>Sexo</span></div>${pilulas('pSexo', [['', ''], ['h', 'Homem'], ['m', 'Mulher']], p.sexo || '', 'Sexo')}<p class="fraco nota">O boneco dos exercícios segue esta escolha.</p>
      <div class="linha rotulo-campo"><span>Objetivo</span></div>${pilulas('pObjetivo', [['', ''], ...Object.entries(OBJETIVOS)], p.objetivo || '', 'Objetivo')}
      <div class="rodape"><button class="principal largo" data-a="salvarPerfil">Salvar</button></div>`);
  },
  salvarPerfil: () => {
    let altura = num($('#pAltura').value);
    // Quem digita 1,75 quer dizer 175 cm
    if (altura && altura < 3) altura = Math.round(altura * 100);
    if ($('#pAltura').value && !(altura >= 80 && altura <= 250)) return aviso('Confira a altura. Exemplo: 175');
    if (!anotarPeso(hoje(), $('#pPeso').value)) return;
    dados.perfil = { nome: $('#pNome').value.trim(), nascimento: $('#pNasc').value > hoje() ? '' : $('#pNasc').value, altura: altura ? Math.round(altura) : null, objetivo: $('#pObjetivo').value, sexo: $('#pSexo').value };
    janela.close();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'pNasc') e.target.previousElementSibling.textContent = e.target.value ? br(e.target.value) : 'Escolher'; });
