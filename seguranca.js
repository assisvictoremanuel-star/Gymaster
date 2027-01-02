// Backup vem de fora: tudo é conferido e limpo antes de entrar no app
const limparDados = d => {
  const s = v => String(v ?? '').slice(0, 100), n = v => num(v);
  const id = v => /^[a-z0-9]{1,30}$/i.test(v) ? v : novoId();
  const dt = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : hoje();
  const arr = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  return {
    treinos: arr(d.treinos).map(t => ({ id: id(t.id), nome: s(t.nome), dias: (Array.isArray(t.dias) ? t.dias : []).filter(d => [0, 1, 2, 3, 4, 5, 6].includes(d)),
      itens: arr(t.itens).map(i => ({ nome: s(i.nome), series: s(i.series), reps: s(i.reps), descanso: [60, 90, 120, 180].includes(i.descanso) ? i.descanso : 90,
        ...(i.original ? { original: s(i.original), trocaDia: dt(i.trocaDia) } : {}) })) })),
    meus: arr(d.meus).filter(m => Object.hasOwn(EXERCICIOS, m.grupo)).map(m => ({ nome: s(m.nome), grupo: m.grupo })),
    registros: arr(d.registros).map(r => ({ nome: s(r.nome), data: dt(r.data), carga: n(r.carga), series: arr(r.series).slice(0, 20).map(x => ({ kg: n(x.kg), reps: n(x.reps) })) })),
    medidas: arr(d.medidas).map(m => ({ data: dt(m.data), braco: n(m.braco), peito: n(m.peito), cintura: n(m.cintura), coxa: n(m.coxa) })).sort((a, b) => a.data.localeCompare(b.data)),
    nutri: arr(d.nutri).map(x => ({ data: dt(x.data), prot: n(x.prot) ?? 0, agua: n(x.agua) ?? 0 })),
    sessoes: arr(d.sessoes).map(x => ({ data: dt(x.data), treino: id(x.treino), inicio: n(x.inicio) ?? 0, fim: n(x.fim) ?? 0, meta: n(x.meta) ?? 0, soma: n(x.soma) ?? 0, ativo: x.ativo === true, exercicio: s(x.exercicio) })),
    metaNutri: d.metaNutri && typeof d.metaNutri === 'object' ? { prot: n(d.metaNutri.prot) ?? 0, agua: n(d.metaNutri.agua) ?? 0 } : null,
    usaNutri: d.usaNutri === true,
    perfil: d.perfil && typeof d.perfil === 'object' ? { nome: s(d.perfil.nome).slice(0, 30), nascimento: /^\d{4}-\d\d-\d\d$/.test(d.perfil.nascimento) ? d.perfil.nascimento : '', altura: n(d.perfil.altura),
      objetivo: ['massa', 'gordura', 'forca', 'saude'].includes(d.perfil.objetivo) ? d.perfil.objetivo : '', sexo: ['h', 'm'].includes(d.perfil.sexo) ? d.perfil.sexo : '' } : {},
    pesos: arr(d.pesos).map(p => ({ data: dt(p.data), kg: n(p.kg) })).filter(p => p.kg > 0).sort((a, b) => a.data.localeCompare(b.data)),
    metas: arr(d.metas).map(m => ({ id: id(m.id), nome: s(m.nome), un: s(m.un), inicio: n(m.inicio) ?? 0, atual: n(m.atual) ?? 0, alvo: n(m.alvo) ?? 0 }))
  };
};
const fotoValida = f => !!f && typeof f.img === 'string' && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(f.img)
  && /^[a-z0-9]{1,30}$/i.test(f.id) && /^\d{4}-\d\d-\d\d$/.test(f.data);
// Lê o arquivo inteiro e só devolve se estiver tudo certo, antes de apagar qualquer coisa
function lerBackup(texto) {
  const b = JSON.parse(texto);
  if (!b || typeof b.dados !== 'object' || !b.dados || !Array.isArray(b.fotos))
    throw new Error('o arquivo não é um backup válido do Gymaster. Nada foi alterado.');
  const boas = b.fotos.filter(fotoValida);
  if (b.fotos.length && !boas.length) throw new Error('nenhuma foto do backup é válida. Nada foi alterado.');
  return { ignoradas: b.fotos.length - boas.length, dados: limparDados(b.dados), fotos: boas.map(f => ({ id: f.id, data: f.data, img: f.img, angulo: ['frente', 'costas', 'direito', 'esquerdo'].includes(f.angulo) ? f.angulo : '' })) };
}
