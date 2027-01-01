// Senha para abrir as fotos. Guarda só o resumo (PBKDF2), nunca a senha.
const trava = () => JSON.parse(localStorage.getItem('gymaster-senha') || 'null');
let liberado = false, saiuEm = 0;

async function resumo(pin, sal) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 150000 }, chave, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
const pedirPin = (titulo, texto = '') => dialogo(`<h2>${esc(titulo)}</h2>${texto ? `<p class="fraco">${esc(texto)}</p>` : ''}
  <input id="pin" class="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="off" aria-label="Senha de 4 a 8 números">
  <button class="principal largo" value="ok">Continuar</button><button class="largo" value="" formnovalidate>Cancelar</button>`, () => $('#pin').value);

async function liberar() {
  const t = trava();
  if (!t || liberado) return true;
  const pin = await pedirPin('Senha das fotos');
  if (pin === null) return false;
  if (await resumo(pin, t.sal) !== t.resumo) { aviso('Senha incorreta'); return false; }
  return liberado = true;
}

async function configurarSenha() {
  if (trava()) {
    if (!await confirmar('Remover a senha?', 'As fotos voltam a abrir sem pedir nada.', 'Remover senha')) return;
    liberado = false;
    if (await liberar()) { localStorage.removeItem('gymaster-senha'); aviso('Senha removida'); }
    return;
  }
  const a = await pedirPin('Criar senha', 'De 4 a 8 números. Se esquecer, só apagando as fotos.');
  if (a === null) return;
  const b = await pedirPin('Repita a senha');
  if (b === null) return;
  if (a !== b) return aviso('As senhas não são iguais');
  const sal = novoId() + novoId();
  localStorage.setItem('gymaster-senha', JSON.stringify({ sal, resumo: await resumo(a, sal) }));
  liberado = false;
  aviso('Senha criada');
}

async function esqueciSenha() {
  if (!await confirmar('Apagar todas as fotos?', 'Sem a senha, o único jeito é apagar as fotos deste celular. Treinos e pesos continuam. Não dá para desfazer.', 'Apagar fotos e senha')) return;
  await fotos('readwrite', s => s.clear());
  localStorage.removeItem('gymaster-senha');
}

// Ao sair do app, esconde as fotos; depois de 15 s fora, pede a senha de novo
document.addEventListener('visibilitychange', () => {
  if (!trava()) return;
  document.body.classList.toggle('oculto', document.hidden);
  if (document.hidden) { saiuEm = Date.now(); return; }
  if (liberado && Date.now() - saiuEm > 15000) {
    liberado = false;
    if (janela.open) janela.close();
    desenhar();
  }
});
