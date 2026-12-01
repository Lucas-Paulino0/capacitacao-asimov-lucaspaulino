// Status de uma tarefa. String enum: o valor salvo no localStorage é legível ("pendente").
export enum Status {
  Pendente = "pendente",
  Concluida = "concluida",
}

export enum Prioridade {
  Baixa = "baixa",
  Media = "media",
  Alta = "alta",
}

// Union type: a situação do prazo só pode ser um destes quatro valores.
export type SituacaoPrazo = "sem-prazo" | "em-dia" | "vence-hoje" | "atrasada";

// Union type com enum: o filtro aceita um Status ou duas opções extras.
export type FiltroStatus = Status | "todas" | "atrasadas";

// Forma dos dados de uma tarefa como ficam salvos (JSON).
export interface DadosTarefa {
  readonly id: string;
  titulo: string;
  prioridade: Prioridade;
  status: Status;
  criadaEm: string; // data e hora em ISO 8601
  prazo: string | null; // "AAAA-MM-DD" ou null quando não há prazo
}

// O que o usuário informa para criar uma tarefa.
export interface NovaTarefa {
  titulo: string;
  prioridade: Prioridade;
  prazo: string | null;
}

// Generic + union discriminada: uma operação que pode dar certo (com um valor do tipo T)
// ou dar errado (com uma mensagem). O campo "ok" diz qual dos dois é.
export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

export function sucesso<T>(valor: T): Resultado<T> {
  return { ok: true, valor };
}

export function falha<T>(erro: string): Resultado<T> {
  return { ok: false, erro };
}
