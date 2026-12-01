import { Status, falha, sucesso } from "./tipos.js";
import type { DadosTarefa, NovaTarefa, Prioridade, Resultado, SituacaoPrazo } from "./tipos.js";
import { calcularSituacao, validarTitulo } from "./utils.js";

export class Tarefa {
  // readonly: definidos uma vez na criação e nunca mais alterados.
  public readonly id: string;
  public readonly criadaEm: string;
  public readonly prazo: string | null;
  public prioridade: Prioridade;

  // private: só a própria classe altera. De fora, só dá para ler pelos getters
  // e mudar pelos métodos, que garantem as regras (título válido, status coerente).
  private _titulo: string;
  private _status: Status;

  // Construtor privado: ninguém cria uma Tarefa sem passar pela validação de criar().
  private constructor(dados: DadosTarefa) {
    this.id = dados.id;
    this.criadaEm = dados.criadaEm;
    this.prazo = dados.prazo;
    this.prioridade = dados.prioridade;
    this._titulo = dados.titulo;
    this._status = dados.status;
  }

  // Cria uma tarefa nova. Devolve Resultado: ou a tarefa, ou o motivo do erro.
  public static criar(nova: NovaTarefa, agora: Date = new Date()): Resultado<Tarefa> {
    const titulo = validarTitulo(nova.titulo);
    if (!titulo.ok) {
      return falha(titulo.erro);
    }
    return sucesso(
      new Tarefa({
        id: crypto.randomUUID(),
        titulo: titulo.valor,
        prioridade: nova.prioridade,
        status: Status.Pendente,
        criadaEm: agora.toISOString(),
        prazo: nova.prazo,
      }),
    );
  }

  // Recria uma tarefa a partir de dados já validados (vindos do localStorage).
  public static deDados(dados: DadosTarefa): Tarefa {
    return new Tarefa(dados);
  }

  public get titulo(): string {
    return this._titulo;
  }

  public get status(): Status {
    return this._status;
  }

  public renomear(novoTitulo: string): Resultado<string> {
    const titulo = validarTitulo(novoTitulo);
    if (titulo.ok) {
      this._titulo = titulo.valor;
    }
    return titulo;
  }

  public concluir(): void {
    this._status = Status.Concluida;
  }

  public reabrir(): void {
    this._status = Status.Pendente;
  }

  public estaConcluida(): boolean {
    return this._status === Status.Concluida;
  }

  public situacaoPrazo(hoje: string): SituacaoPrazo {
    return calcularSituacao(this.prazo, hoje);
  }

  // Tarefa concluída nunca conta como atrasada.
  public estaAtrasada(hoje: string): boolean {
    return !this.estaConcluida() && this.situacaoPrazo(hoje) === "atrasada";
  }

  // Converte para o formato que vai para o JSON.
  public paraDados(): DadosTarefa {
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
