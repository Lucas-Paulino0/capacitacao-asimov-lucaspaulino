import { describe, expect, it } from "vitest";
import { lerTarefas } from "../src/armazenamento.js";

const valida = {
  id: "abc",
  titulo: "Estudar TypeScript",
  prioridade: "alta",
  status: "pendente",
  criadaEm: "2026-12-01T12:00:00.000Z",
  prazo: null,
};

describe("lerTarefas (localStorage tipado)", () => {
  it("sem dados salvos, começa com lista vazia", () => {
    const resultado = lerTarefas(null);
    expect(resultado.ok && resultado.valor).toEqual([]);
  });
  it("recria as tarefas a partir de dados válidos", () => {
    const resultado = lerTarefas(JSON.stringify([valida]));
    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.valor[0]?.titulo).toBe("Estudar TypeScript");
    }
  });
  it("recusa JSON corrompido", () => {
    expect(lerTarefas("{quebrado").ok).toBe(false);
  });
  it("recusa tarefa com status inexistente", () => {
    expect(lerTarefas(JSON.stringify([{ ...valida, status: "talvez" }])).ok).toBe(false);
  });
});
