import { Prioridade, Status, falha, sucesso } from "./tipos.js";
export const TITULO_MIN = 3;
export const TITULO_MAX = 80;
// Record com enum como chave: se uma prioridade nova for criada no enum,
// o TypeScript acusa erro aqui até ela receber um peso.
const PESO_PRIORIDADE = {
    [Prioridade.Alta]: 3,
    [Prioridade.Media]: 2,
    [Prioridade.Baixa]: 1,
};
const ROTULO_PRIORIDADE = {
    [Prioridade.Alta]: "Alta",
    [Prioridade.Media]: "Média",
    [Prioridade.Baixa]: "Baixa",
};
// 1. Valida e limpa o título.
export function validarTitulo(titulo) {
    const limpo = titulo.trim();
    if (limpo.length < TITULO_MIN) {
        return falha(`O título precisa ter pelo menos ${TITULO_MIN} caracteres.`);
    }
    if (limpo.length > TITULO_MAX) {
        return falha(`O título pode ter no máximo ${TITULO_MAX} caracteres.`);
    }
    return sucesso(limpo);
}
// 2. Data de hoje no formato "AAAA-MM-DD", no fuso do computador.
export function dataDeHoje(agora = new Date()) {
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}
// 3. Valida o prazo vindo do <input type="date">: vazio vira null (sem prazo).
export function validarPrazo(prazo, hoje = dataDeHoje()) {
    if (prazo === "") {
        return sucesso(null);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(prazo) || Number.isNaN(Date.parse(prazo))) {
        return falha("Prazo inválido.");
    }
    if (prazo < hoje) {
        return falha("O prazo não pode estar no passado.");
    }
    return sucesso(prazo);
}
// 4. "2026-12-01" → "01/12/2026"
export function formatarData(dataISO) {
    const [ano, mes, dia] = dataISO.slice(0, 10).split("-");
    if (ano === undefined || mes === undefined || dia === undefined) {
        return dataISO;
    }
    return `${dia}/${mes}/${ano}`;
}
// 5. Quantos dias faltam do dia "de" até o dia "ate" (negativo = já passou).
export function diasEntre(de, ate) {
    const UM_DIA = 24 * 60 * 60 * 1000;
    return Math.round((Date.parse(ate) - Date.parse(de)) / UM_DIA);
}
// 6. Situação do prazo de uma tarefa em relação a hoje.
export function calcularSituacao(prazo, hoje) {
    if (prazo === null) {
        return "sem-prazo";
    }
    const dias = diasEntre(hoje, prazo);
    if (dias < 0) {
        return "atrasada";
    }
    if (dias === 0) {
        return "vence-hoje";
    }
    return "em-dia";
}
// 7. Texto da situação. O "never" garante que todos os casos foram tratados:
// se um valor novo entrar no tipo SituacaoPrazo, este switch deixa de compilar.
export function rotuloSituacao(situacao, prazo, hoje) {
    switch (situacao) {
        case "sem-prazo":
            return "Sem prazo";
        case "vence-hoje":
            return "Vence hoje";
        case "em-dia": {
            const dias = prazo === null ? 0 : diasEntre(hoje, prazo);
            return dias === 1 ? "Vence amanhã" : `Vence em ${dias} dias`;
        }
        case "atrasada": {
            const dias = prazo === null ? 0 : diasEntre(prazo, hoje);
            return dias === 1 ? "Atrasada há 1 dia" : `Atrasada há ${dias} dias`;
        }
        default: {
            const casoNaoTratado = situacao;
            return casoNaoTratado;
        }
    }
}
// 8. Texto da prioridade.
export function rotuloPrioridade(prioridade) {
    return ROTULO_PRIORIDADE[prioridade];
}
// 9. Generic: ordena qualquer lista por uma sequência de critérios, sem alterar a original.
// O primeiro critério que diferenciar dois itens decide a ordem.
export function ordenarPor(itens, ...criterios) {
    return [...itens].sort((a, b) => {
        for (const criterio of criterios) {
            const resultado = criterio(a, b);
            if (resultado !== 0) {
                return resultado;
            }
        }
        return 0;
    });
}
// 10. Pendentes primeiro, depois prioridade mais alta, depois prazo mais próximo.
export function ordenarTarefas(tarefas) {
    return ordenarPor(tarefas, (a, b) => Number(a.estaConcluida()) - Number(b.estaConcluida()), (a, b) => PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade], (a, b) => (a.prazo ?? "9999-12-31").localeCompare(b.prazo ?? "9999-12-31"));
}
// 11. Filtra pelo status escolhido.
export function filtrarPorStatus(tarefas, filtro, hoje) {
    switch (filtro) {
        case "todas":
            return [...tarefas];
        case "atrasadas":
            return tarefas.filter((tarefa) => tarefa.estaAtrasada(hoje));
        case Status.Pendente:
        case Status.Concluida:
            return tarefas.filter((tarefa) => tarefa.status === filtro);
        default: {
            const casoNaoTratado = filtro;
            return casoNaoTratado;
        }
    }
}
export function resumir(tarefas, hoje) {
    return {
        total: tarefas.length,
        pendentes: tarefas.filter((t) => t.status === Status.Pendente).length,
        concluidas: tarefas.filter((t) => t.status === Status.Concluida).length,
        atrasadas: tarefas.filter((t) => t.estaAtrasada(hoje)).length,
    };
}
// Type guard: confere se um texto qualquer (vindo de um <select>) é um filtro válido.
export function ehFiltroStatus(valor) {
    return valor === "todas" || valor === "atrasadas" || Object.values(Status).some((s) => s === valor);
}
export function ehPrioridade(valor) {
    return Object.values(Prioridade).some((p) => p === valor);
}
