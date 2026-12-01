// Status de uma tarefa. String enum: o valor salvo no localStorage é legível ("pendente").
export var Status;
(function (Status) {
    Status["Pendente"] = "pendente";
    Status["Concluida"] = "concluida";
})(Status || (Status = {}));
export var Prioridade;
(function (Prioridade) {
    Prioridade["Baixa"] = "baixa";
    Prioridade["Media"] = "media";
    Prioridade["Alta"] = "alta";
})(Prioridade || (Prioridade = {}));
export function sucesso(valor) {
    return { ok: true, valor };
}
export function falha(erro) {
    return { ok: false, erro };
}
