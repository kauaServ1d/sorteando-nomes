"use strict";

/* Sorteando Nomes — sorteio de nomes 100% no navegador.
   Lista e histórico persistem em localStorage. */

const CHAVE_LISTA = "sorteando-nomes:lista";
const CHAVE_HISTORICO = "sorteando-nomes:historico";

const EXEMPLOS = ["Ana", "Bruno", "Carla", "Diego", "Eduarda", "Felipe",
  "Gabriela", "Henrique", "Isabela", "João", "Larissa", "Mateus"];

const $ = (id) => document.getElementById(id);
const els = {
  form: $("form-adicionar"), inputNome: $("input-nome"), textarea: $("textarea-lista"),
  btnColar: $("btn-colar"), inputArquivo: $("input-arquivo"), btnExemplo: $("btn-exemplo"),
  btnEmbaralhar: $("btn-embaralhar"), btnLimpar: $("btn-limpar"),
  avisoLista: $("aviso-lista"), lista: $("lista-nomes"), listaVazia: $("lista-vazia"),
  contador: $("contador"), roleta: $("roleta"), roletaNome: $("roleta-nome"),
  qtd: $("qtd-ganhadores"), naoRepetir: $("nao-repetir"), btnSortear: $("btn-sortear"),
  avisoSorteio: $("aviso-sorteio"), resultado: $("resultado"),
  listaGanhadores: $("lista-ganhadores"), btnCopiar: $("btn-copiar"),
  btnCompartilhar: $("btn-compartilhar"), listaHistorico: $("lista-historico"),
  historicoVazio: $("historico-vazio"), btnLimparHistorico: $("btn-limpar-historico"),
  confetes: $("confetes"),
};

let nomes = carregar(CHAVE_LISTA, []);
let historico = carregar(CHAVE_HISTORICO, []);
let ultimoResultado = [];
let sorteando = false;

function carregar(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    const valor = bruto ? JSON.parse(bruto) : padrao;
    return Array.isArray(valor) ? valor : padrao;
  } catch { return padrao; }
}
function salvar() {
  try {
    localStorage.setItem(CHAVE_LISTA, JSON.stringify(nomes));
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
  } catch { /* navegador sem espaço/permissão: segue sem persistir */ }
}

const normalizar = (n) => n.trim().replace(/\s+/g, " ");
const chave = (n) => normalizar(n).toLocaleLowerCase("pt-BR");

/** Adiciona nomes ignorando vazios e duplicados. Retorna {adicionados, ignorados}. */
function adicionarNomes(candidatos) {
  const existentes = new Set(nomes.map(chave));
  let adicionados = 0, ignorados = 0;
  for (const bruto of candidatos) {
    const nome = normalizar(String(bruto ?? ""));
    if (!nome || existentes.has(chave(nome))) { ignorados++; continue; }
    existentes.add(chave(nome));
    nomes.push(nome);
    adicionados++;
  }
  salvar(); renderizarLista();
  return { adicionados, ignorados };
}

function renderizarLista() {
  els.contador.textContent = nomes.length === 1 ? "1 nome" : `${nomes.length} nomes`;
  els.listaVazia.hidden = nomes.length > 0;
  els.lista.innerHTML = "";
  nomes.forEach((nome, indice) => {
    const li = document.createElement("li");
    const texto = document.createElement("span");
    texto.textContent = nome;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "remover";
    btn.textContent = "×";
    btn.title = `Remover ${nome}`;
    btn.setAttribute("aria-label", `Remover ${nome}`);
    btn.addEventListener("click", () => {
      nomes.splice(indice, 1);
      salvar(); renderizarLista();
      els.avisoLista.textContent = `${nome} foi removido da lista.`;
    });
    li.append(texto, btn);
    els.lista.appendChild(li);
  });
}

function renderizarHistorico() {
  els.historicoVazio.hidden = historico.length > 0;
  els.listaHistorico.innerHTML = "";
  for (const item of historico) {
    const li = document.createElement("li");
    const quando = document.createElement("div");
    quando.className = "quando";
    quando.textContent = new Date(item.quando).toLocaleString("pt-BR");
    const quem = document.createElement("div");
    quem.className = "quem";
    quem.textContent = "🏆 " + item.ganhadores.join(", ");
    li.append(quando, quem);
    els.listaHistorico.appendChild(li);
  }
}

/** Embaralha uma cópia (Fisher-Yates) usando crypto quando disponível. */
function embaralhar(arr) {
  const copia = [...arr];
  const aleatorio = () => {
    if (window.crypto?.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  };
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function soltarConfetes() {
  const cores = ["#6c3df4", "#ffb020", "#0fa968", "#e5484d", "#2fb9ff", "#ff6ec7"];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement("span");
    p.className = "confete";
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = cores[i % cores.length];
    p.style.animationDuration = 2.2 + Math.random() * 1.8 + "s";
    p.style.animationDelay = Math.random() * 0.5 + "s";
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    els.confetes.appendChild(p);
    setTimeout(() => p.remove(), 4800);
  }
}

function textoResultado(ganhadores) {
  const titulo = ganhadores.length === 1 ? "🏆 Nome sorteado:" : "🏆 Nomes sorteados:";
  const linhas = ganhadores.map((g, i) => `${i + 1}. ${g}`);
  return [titulo, ...linhas, "", "Sorteio feito no Sorteando Nomes 🎲"].join("\n");
}

async function sortear() {
  if (sorteando) return;
  const quantidade = Math.max(1, Math.min(100, parseInt(els.qtd.value, 10) || 1));
  els.qtd.value = quantidade;

  if (nomes.length === 0) {
    els.avisoSorteio.textContent = "Adicione pelo menos um nome antes de sortear. 😉";
    els.inputNome.focus();
    return;
  }
  if (quantidade > nomes.length) {
    els.avisoSorteio.textContent =
      `Você pediu ${quantidade} ganhadores, mas só há ${nomes.length} nome(s) na lista.`;
    return;
  }

  sorteando = true;
  els.btnSortear.disabled = true;
  els.btnSortear.textContent = "🎡 Sorteando…";
  els.avisoSorteio.textContent = "";
  els.resultado.hidden = true;
  els.roleta.classList.remove("venceu");
  els.roleta.classList.add("girando");

  // Animação de roleta: nomes piscando cada vez mais devagar.
  const inicio = performance.now();
  const duracao = 2600;
  await new Promise((resolve) => {
    const passo = () => {
      const decorrido = performance.now() - inicio;
      els.roletaNome.textContent = nomes[Math.floor(Math.random() * nomes.length)];
      if (decorrido >= duracao) return resolve();
      const intervalo = 45 + (decorrido / duracao) ** 2 * 320; // desacelera
      setTimeout(passo, intervalo);
    };
    passo();
  });

  const ganhadores = embaralhar(nomes).slice(0, quantidade);
  ultimoResultado = ganhadores;

  els.roleta.classList.remove("girando");
  els.roleta.classList.add("venceu");
  els.roletaNome.textContent = ganhadores.join(" · ");

  els.listaGanhadores.innerHTML = "";
  for (const g of ganhadores) {
    const li = document.createElement("li");
    li.textContent = g;
    els.listaGanhadores.appendChild(li);
  }
  els.resultado.hidden = false;
  soltarConfetes();

  historico.unshift({ quando: new Date().toISOString(), ganhadores });
  historico = historico.slice(0, 50);

  if (els.naoRepetir.checked) {
    const fora = new Set(ganhadores.map(chave));
    nomes = nomes.filter((n) => !fora.has(chave(n)));
    els.avisoSorteio.textContent = nomes.length
      ? "Ganhadores removidos da lista para não repetir. Pode sortear de novo!"
      : "Todos já ganharam — a lista ficou vazia. 🎉";
  }

  salvar(); renderizarLista(); renderizarHistorico();
  sorteando = false;
  els.btnSortear.disabled = false;
  els.btnSortear.textContent = "🎲 Sortear agora";
}

/* ---------- Eventos ---------- */
els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const { adicionados, ignorados } = adicionarNomes([els.inputNome.value]);
  els.avisoLista.textContent = adicionados
    ? `${normalizar(els.inputNome.value)} entrou na lista!`
    : (els.inputNome.value.trim() ? "Esse nome já está na lista." : "Digite um nome primeiro.");
  if (adicionados || !ignorados) els.inputNome.value = "";
  els.inputNome.focus();
});

els.btnColar.addEventListener("click", () => {
  const linhas = els.textarea.value.split(/\r?\n/);
  const { adicionados, ignorados } = adicionarNomes(linhas);
  els.avisoLista.textContent = adicionados
    ? `${adicionados} nome(s) adicionado(s)${ignorados ? `, ${ignorados} ignorado(s) (vazio ou repetido)` : ""}.`
    : "Nenhum nome novo para adicionar — confira a lista colada.";
  if (adicionados) els.textarea.value = "";
});

els.inputArquivo.addEventListener("change", async () => {
  const arquivo = els.inputArquivo.files?.[0];
  if (!arquivo) return;
  try {
    const texto = await arquivo.text();
    const { adicionados, ignorados } = adicionarNomes(texto.split(/\r?\n/));
    els.avisoLista.textContent = adicionados
      ? `Importados ${adicionados} nome(s) de ${arquivo.name}${ignorados ? ` (${ignorados} ignorado(s))` : ""}.`
      : `Nenhum nome novo encontrado em ${arquivo.name}.`;
  } catch {
    els.avisoLista.textContent = "Não consegui ler esse arquivo. Tente um .txt com um nome por linha.";
  }
  els.inputArquivo.value = "";
});

els.btnExemplo.addEventListener("click", () => {
  const { adicionados } = adicionarNomes(EXEMPLOS);
  els.avisoLista.textContent = adicionados
    ? `${adicionados} nomes de exemplo adicionados. É só sortear!`
    : "Os nomes de exemplo já estão na lista.";
});

els.btnEmbaralhar.addEventListener("click", () => {
  if (nomes.length < 2) { els.avisoLista.textContent = "Adicione pelo menos 2 nomes para embaralhar."; return; }
  nomes = embaralhar(nomes);
  salvar(); renderizarLista();
  els.avisoLista.textContent = "Lista embaralhada! 🔀";
});

els.btnLimpar.addEventListener("click", () => {
  if (!nomes.length) { els.avisoLista.textContent = "A lista já está vazia."; return; }
  if (!confirm(`Remover todos os ${nomes.length} nomes da lista?`)) return;
  nomes = [];
  salvar(); renderizarLista();
  els.roletaNome.textContent = "?";
  els.roleta.classList.remove("venceu");
  els.resultado.hidden = true;
  els.avisoLista.textContent = "Lista limpa. Pronto para um novo sorteio!";
});

els.btnSortear.addEventListener("click", sortear);

els.btnCopiar.addEventListener("click", async () => {
  if (!ultimoResultado.length) return;
  try {
    await navigator.clipboard.writeText(textoResultado(ultimoResultado));
    els.avisoSorteio.textContent = "Resultado copiado! É só colar onde quiser. 📋";
  } catch {
    els.avisoSorteio.textContent = "Não consegui copiar automaticamente neste navegador.";
  }
});

els.btnCompartilhar.addEventListener("click", async () => {
  if (!ultimoResultado.length) return;
  const texto = textoResultado(ultimoResultado);
  if (navigator.share) {
    try { await navigator.share({ title: "Sorteando Nomes", text: texto }); }
    catch { /* usuário cancelou o compartilhamento */ }
  } else {
    try {
      await navigator.clipboard.writeText(texto);
      els.avisoSorteio.textContent = "Compartilhamento não disponível aqui — resultado copiado. 📋";
    } catch {
      els.avisoSorteio.textContent = "Não consegui compartilhar neste navegador.";
    }
  }
});

els.btnLimparHistorico.addEventListener("click", () => {
  if (!historico.length) return;
  if (!confirm("Apagar todo o histórico de sorteios?")) return;
  historico = [];
  salvar(); renderizarHistorico();
});

renderizarLista();
renderizarHistorico();
