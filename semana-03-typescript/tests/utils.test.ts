import { describe, expect, it } from "vitest";
import { Prioridade, Status } from "../src/tipos.js";
import { Tarefa } from "../src/tarefa.js";
import {
  calcularSituacao,
  dataDeHoje,
  diasEntre,
  filtrarPorStatus,
  formatarData,
  ordenarPor,
  ordenarTarefas,
  resumir,
  rotuloSituacao,
  validarPrazo,
  validarTitulo,
} from "../src/utils.js";

const HOJE = "2026-12-01";

function novaTarefa(titulo: string, prioridade: Prioridade, prazo: string | null = null): Tarefa {
  const resultado = Tarefa.criar({ titulo, prioridade, prazo });
  if (!resultado.ok) {
    throw new Error(resultado.erro);
  }
  return resultado.valor;
}

describe("validarTitulo", () => {
  it("remove espaços das pontas", () => {
    expect(validarTitulo("  Estudar  ")).toEqual({ ok: true, valor: "Estudar" });
  });
  it("recusa títulos curtos demais", () => {
    expect(validarTitulo("ab").ok).toBe(false);
  });
  it("recusa títulos longos demais", () => {
    expect(validarTitulo("a".repeat(81)).ok).toBe(false);
  });
});

describe("validarPrazo", () => {
  it("campo vazio significa sem prazo", () => {
    expect(validarPrazo("", HOJE)).toEqual({ ok: true, valor: null });
  });
  it("aceita hoje e datas futuras", () => {
    expect(validarPrazo(HOJE, HOJE).ok).toBe(true);
    expect(validarPrazo("2026-12-10", HOJE).ok).toBe(true);
  });
  it("recusa datas no passado e formatos inválidos", () => {
    expect(validarPrazo("2026-11-30", HOJE).ok).toBe(false);
    expect(validarPrazo("01/12/2026", HOJE).ok).toBe(false);
  });
});

describe("datas", () => {
  it("formata no padrão brasileiro", () => {
    expect(formatarData("2026-12-01")).toBe("01/12/2026");
  });
  it("gera a data de hoje no formato AAAA-MM-DD", () => {
    expect(dataDeHoje(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
  it("conta dias entre duas datas", () => {
    expect(diasEntre("2026-12-01", "2026-12-04")).toBe(3);
    expect(diasEntre("2026-12-04", "2026-12-01")).toBe(-3);
  });
});

describe("situação do prazo (visão única)", () => {
  it("classifica cada caso", () => {
    expect(calcularSituacao(null, HOJE)).toBe("sem-prazo");
    expect(calcularSituacao("2026-11-29", HOJE)).toBe("atrasada");
    expect(calcularSituacao(HOJE, HOJE)).toBe("vence-hoje");
    expect(calcularSituacao("2026-12-05", HOJE)).toBe("em-dia");
  });
  it("gera os textos dos selos", () => {
    expect(rotuloSituacao("atrasada", "2026-11-29", HOJE)).toBe("Atrasada há 2 dias");
    expect(rotuloSituacao("em-dia", "2026-12-02", HOJE)).toBe("Vence amanhã");
  });
  it("tarefa concluída não conta como atrasada", () => {
    const tarefa = Tarefa.deDados({
      id: "1",
      titulo: "Entregar trabalho",
      prioridade: Prioridade.Alta,
      status: Status.Pendente,
      criadaEm: "2026-11-20T10:00:00.000Z",
      prazo: "2026-11-29",
    });
    expect(tarefa.estaAtrasada(HOJE)).toBe(true);
    tarefa.concluir();
    expect(tarefa.estaAtrasada(HOJE)).toBe(false);
  });
});

describe("ordenação e filtros", () => {
  it("ordenarPor é genérico e não altera a lista original", () => {
    const numeros = [3, 1, 2];
    expect(ordenarPor(numeros, (a, b) => a - b)).toEqual([1, 2, 3]);
    expect(numeros).toEqual([3, 1, 2]);
  });
  it("pendentes primeiro, depois prioridade mais alta", () => {
    const baixa = novaTarefa("Baixa", Prioridade.Baixa);
    const alta = novaTarefa("Alta", Prioridade.Alta);
    const concluida = novaTarefa("Feita", Prioridade.Alta);
    concluida.concluir();
    expect(ordenarTarefas([baixa, concluida, alta]).map((t) => t.titulo)).toEqual(["Alta", "Baixa", "Feita"]);
  });
  it("filtra por status e resume", () => {
    const a = novaTarefa("Pendente", Prioridade.Media);
    const b = novaTarefa("Concluída", Prioridade.Media);
    b.concluir();
    expect(filtrarPorStatus([a, b], Status.Concluida, HOJE)).toEqual([b]);
    expect(resumir([a, b], HOJE)).toEqual({ total: 2, pendentes: 1, concluidas: 1, atrasadas: 0 });
  });
});
