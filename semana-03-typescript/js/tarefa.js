import { Status, falha, sucesso } from "./tipos.js";
import { calcularSituacao, validarTitulo } from "./utils.js";
export class Tarefa {
    // readonly: definidos uma vez na criação e nunca mais alterados.
    id;
    criadaEm;
    prazo;
    prioridade;
    // private: só a própria classe altera. De fora, só dá para ler pelos getters
    // e mudar pelos métodos, que garantem as regras (título válido, status coerente).
    _titulo;
    _status;
    // Construtor privado: ninguém cria uma Tarefa sem passar pela validação de criar().
    constructor(dados) {
        this.id = dados.id;
        this.criadaEm = dados.criadaEm;
        this.prazo = dados.prazo;
        this.prioridade = dados.prioridade;
        this._titulo = dados.titulo;
        this._status = dados.status;
    }
    // Cria uma tarefa nova. Devolve Resultado: ou a tarefa, ou o motivo do erro.
    static criar(nova, agora = new Date()) {
        const titulo = validarTitulo(nova.titulo);
        if (!titulo.ok) {
            return falha(titulo.erro);
        }
        return sucesso(new Tarefa({
            id: crypto.randomUUID(),
            titulo: titulo.valor,
            prioridade: nova.prioridade,
            status: Status.Pendente,
            criadaEm: agora.toISOString(),
            prazo: nova.prazo,
        }));
    }
    // Recria uma tarefa a partir de dados já validados (vindos do localStorage).
    static deDados(dados) {
        return new Tarefa(dados);
    }
    get titulo() {
        return this._titulo;
    }
    get status() {
        return this._status;
    }
    renomear(novoTitulo) {
        const titulo = validarTitulo(novoTitulo);
        if (titulo.ok) {
            this._titulo = titulo.valor;
        }
        return titulo;
    }
    concluir() {
        this._status = Status.Concluida;
    }
    reabrir() {
        this._status = Status.Pendente;
    }
    estaConcluida() {
        return this._status === Status.Concluida;
    }
    situacaoPrazo(hoje) {
        return calcularSituacao(this.prazo, hoje);
    }
    // Tarefa concluída nunca conta como atrasada.
    estaAtrasada(hoje) {
        return !this.estaConcluida() && this.situacaoPrazo(hoje) === "atrasada";
    }
    // Converte para o formato que vai para o JSON.
    paraDados() {
        return {
            id: this.id,
            titulo: this._titulo,
            prioridade: this.prioridade,
            status: this._status,
            criadaEm: this.criadaEm,
            prazo: this.prazo,
        };
    }
}
