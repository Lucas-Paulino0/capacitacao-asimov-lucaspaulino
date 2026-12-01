import { carregarTarefas, salvarTarefas } from "./armazenamento.js";
import { Tarefa } from "./tarefa.js";
import { dataDeHoje, ehFiltroStatus, ehPrioridade, filtrarPorStatus, formatarData, ordenarTarefas, resumir, rotuloPrioridade, rotuloSituacao, validarPrazo, } from "./utils.js";
// Generic: busca um elemento e garante que ele é do tipo esperado.
// Se o HTML mudar e o elemento sumir (ou virar outra tag), o erro aparece na hora,
// com uma mensagem clara, em vez de um "null" estourando lá na frente.
function buscarElemento(seletor, tipo) {
    const elemento = document.querySelector(seletor);
    if (!(elemento instanceof tipo)) {
        throw new Error(`Elemento ${seletor} não encontrado ou de tipo inesperado.`);
    }
    return elemento;
}
const formulario = buscarElemento("#form-tarefa", HTMLFormElement);
const campoTitulo = buscarElemento("#titulo", HTMLInputElement);
const campoPrioridade = buscarElemento("#prioridade", HTMLSelectElement);
const campoPrazo = buscarElemento("#prazo", HTMLInputElement);
const mensagemErro = buscarElemento("#erro", HTMLParagraphElement);
const seletorFiltro = buscarElemento("#filtro", HTMLSelectElement);
const lista = buscarElemento("#lista", HTMLUListElement);
const resumo = buscarElemento("#resumo", HTMLParagraphElement);
let tarefas = [];
let filtro = "todas";
function mostrarErro(texto) {
    mensagemErro.textContent = texto;
}
function salvarERenderizar() {
    if (!salvarTarefas(tarefas)) {
        mostrarErro("Não foi possível salvar as tarefas neste navegador.");
    }
    renderizar();
}
function criarItem(tarefa, hoje) {
    const item = document.createElement("li");
    item.className = "tarefa";
    item.dataset.id = tarefa.id;
    item.dataset.prioridade = tarefa.prioridade;
    item.classList.toggle("concluida", tarefa.estaConcluida());
    item.classList.toggle("atrasada", tarefa.estaAtrasada(hoje));
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = tarefa.estaConcluida();
    caixa.dataset.acao = "alternar";
    caixa.setAttribute("aria-label", `Marcar "${tarefa.titulo}" como concluída`);
    const conteudo = document.createElement("div");
    conteudo.className = "tarefa-conteudo";
    const titulo = document.createElement("span");
    titulo.className = "tarefa-titulo";
    titulo.textContent = tarefa.titulo;
    const detalhes = document.createElement("span");
    detalhes.className = "tarefa-detalhes";
    const partes = [`Prioridade ${rotuloPrioridade(tarefa.prioridade)}`];
    if (tarefa.prazo !== null) {
        partes.push(`Prazo ${formatarData(tarefa.prazo)}`);
    }
    detalhes.textContent = partes.join(" · ");
    conteudo.append(titulo, detalhes);
    if (!tarefa.estaConcluida()) {
        const situacao = tarefa.situacaoPrazo(hoje);
        if (situacao !== "sem-prazo") {
            const selo = document.createElement("span");
            selo.className = `selo selo-${situacao}`;
            selo.textContent = rotuloSituacao(situacao, tarefa.prazo, hoje);
            conteudo.append(selo);
        }
    }
    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "botao-remover";
    remover.dataset.acao = "remover";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", `Remover "${tarefa.titulo}"`);
    item.append(caixa, conteudo, remover);
    return item;
}
function renderizar() {
    const hoje = dataDeHoje();
    const visiveis = ordenarTarefas(filtrarPorStatus(tarefas, filtro, hoje));
    lista.replaceChildren(...visiveis.map((tarefa) => criarItem(tarefa, hoje)));
    if (visiveis.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "vazio";
        vazio.textContent = tarefas.length === 0 ? "Nenhuma tarefa ainda. Crie a primeira acima." : "Nenhuma tarefa neste filtro.";
        lista.append(vazio);
    }
    const r = resumir(tarefas, hoje);
    resumo.textContent = `${r.total} tarefas · ${r.pendentes} pendentes · ${r.concluidas} concluídas · ${r.atrasadas} atrasadas`;
}
// Criar
formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const prioridade = campoPrioridade.value;
    if (!ehPrioridade(prioridade)) {
        mostrarErro("Prioridade inválida.");
        return;
    }
    const prazo = validarPrazo(campoPrazo.value);
    if (!prazo.ok) {
        mostrarErro(prazo.erro);
        return;
    }
    const resultado = Tarefa.criar({ titulo: campoTitulo.value, prioridade, prazo: prazo.valor });
    if (!resultado.ok) {
        mostrarErro(resultado.erro);
        return;
    }
    tarefas.push(resultado.valor);
    mostrarErro("");
    formulario.reset();
    campoTitulo.focus();
    salvarERenderizar();
});
// Concluir e remover: um único ouvinte na lista (delegação de eventos).
lista.addEventListener("click", (evento) => {
    const alvo = evento.target;
    if (!(alvo instanceof HTMLElement)) {
        return;
    }
    const id = alvo.closest("li.tarefa")?.dataset.id;
    const tarefa = tarefas.find((t) => t.id === id);
    if (tarefa === undefined) {
        return;
    }
    if (alvo.dataset.acao === "alternar") {
        if (tarefa.estaConcluida()) {
            tarefa.reabrir();
        }
        else {
            tarefa.concluir();
        }
        salvarERenderizar();
    }
    else if (alvo.dataset.acao === "remover") {
        tarefas = tarefas.filter((t) => t.id !== tarefa.id);
        salvarERenderizar();
    }
});
// Listar com filtro
seletorFiltro.addEventListener("change", () => {
    const valor = seletorFiltro.value;
    if (ehFiltroStatus(valor)) {
        filtro = valor;
        renderizar();
    }
});
// Inicialização
campoPrazo.min = dataDeHoje();
const carregadas = carregarTarefas();
if (carregadas.ok) {
    tarefas = carregadas.valor;
}
else {
    mostrarErro(`${carregadas.erro} A lista foi reiniciada.`);
}
renderizar();
