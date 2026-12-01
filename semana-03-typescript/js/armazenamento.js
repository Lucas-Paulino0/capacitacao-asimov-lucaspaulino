import { Prioridade, Status, falha, sucesso } from "./tipos.js";
import { Tarefa } from "./tarefa.js";
const CHAVE = "lista-tarefas:v1";
// Type guard: o JSON lido do localStorage chega como "unknown" (pode ser qualquer coisa,
// até editado à mão). Esta função confere campo por campo antes de tratar como DadosTarefa.
function ehDadosTarefa(valor) {
    return (typeof valor === "object" &&
        valor !== null &&
        "id" in valor &&
        typeof valor.id === "string" &&
        "titulo" in valor &&
        typeof valor.titulo === "string" &&
        "criadaEm" in valor &&
        typeof valor.criadaEm === "string" &&
        "prazo" in valor &&
        (valor.prazo === null || typeof valor.prazo === "string") &&
        "status" in valor &&
        Object.values(Status).some((s) => s === valor.status) &&
        "prioridade" in valor &&
        Object.values(Prioridade).some((p) => p === valor.prioridade));
}
// Converte o texto salvo em tarefas. Separado do localStorage para poder ser testado.
export function lerTarefas(texto) {
    if (texto === null) {
        return sucesso([]);
    }
    let dados;
    try {
        dados = JSON.parse(texto);
    }
    catch {
        return falha("Os dados salvos estão corrompidos.");
    }
    if (!Array.isArray(dados)) {
        return falha("Os dados salvos não são uma lista.");
    }
    const lista = dados;
    if (!lista.every(ehDadosTarefa)) {
        return falha("Há tarefas salvas em um formato inválido.");
    }
    return sucesso(lista.map((dadosTarefa) => Tarefa.deDados(dadosTarefa)));
}
export function carregarTarefas() {
    try {
        return lerTarefas(localStorage.getItem(CHAVE));
    }
    catch {
        return falha("Não foi possível acessar o armazenamento do navegador.");
    }
}
export function salvarTarefas(tarefas) {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(tarefas.map((tarefa) => tarefa.paraDados())));
        return true;
    }
    catch {
        return false;
    }
}
