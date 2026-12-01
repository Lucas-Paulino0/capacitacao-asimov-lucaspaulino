# Semana 03 - TypeScript

Lista de Tarefas tipada em TypeScript, rodando no navegador, com prazos e detecção automática de atraso.

**Link publicado:** [lucas-paulino0.github.io/capacitacao-asimov-lucaspaulino/semana-03-typescript/](https://lucas-paulino0.github.io/capacitacao-asimov-lucaspaulino/semana-03-typescript/)

## O que foi feito

- **Criar, listar, concluir e remover tarefas**, com filtro por status (todas, pendentes, concluídas e atrasadas) e um resumo com as contagens.
- **`tsconfig` em modo `strict`**, com `noUncheckedIndexedAccess`, `noImplicitReturns` e `noFallthroughCasesInSwitch`.
- **Zero `any`**: dados de fora (JSON do `localStorage`, valores de `<select>`) entram como `unknown` ou `string` e só são usados depois de validados por type guards.

### Onde está cada requisito

| Requisito                                                                                                                                         | Arquivo                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Enums `Status` e `Prioridade`, union types (`SituacaoPrazo`, `FiltroStatus`), interfaces (`DadosTarefa`, `NovaTarefa`) e o generic `Resultado<T>` | `src/tipos.ts`               |
| Classe `Tarefa` com `public`, `private` e `readonly`, construtor privado e criação validada por `Tarefa.criar()`                                  | `src/tarefa.ts`              |
| Módulo de utilitários com 12 funções tipadas, incluindo o generic `ordenarPor<T>()`                                                               | `src/utils.ts`               |
| Persistência no `localStorage` com validação dos dados lidos (bônus)                                                                              | `src/armazenamento.ts`       |
| Interface (formulário, lista, filtros) e o generic `buscarElemento<T>()`                                                                          | `src/main.ts` + `index.html` |
| Testes unitários com Vitest (bônus)                                                                                                               | `tests/`                     |

### Tipos que protegem o código

- **`Resultado<T>`**: toda operação que pode falhar (validar título, validar prazo, ler o `localStorage`) devolve `{ ok: true, valor }` ou `{ ok: false, erro }`. O TypeScript não deixa usar o `valor` sem antes checar o `ok`.
- **Construtor privado**: não existe `new Tarefa(...)` fora da classe. Toda tarefa nova passa por `Tarefa.criar()`, que valida o título. Uma tarefa inválida não chega a existir.
- **`private` + métodos**: o status só muda por `concluir()` e `reabrir()`, e o título só muda por `renomear()`, que valida de novo.
- **`Record<Prioridade, number>`**: se uma prioridade nova entrar no enum, o código não compila até ela ganhar peso e rótulo.
- **Verificação de exaustividade com `never`**: nos `switch` de `SituacaoPrazo` e `FiltroStatus`, um valor novo no tipo que não for tratado vira erro de compilação.
- **Type guards** (`ehDadosTarefa`, `ehPrioridade`, `ehFiltroStatus`): o JSON salvo pode ter sido editado ou corrompido, então é conferido campo por campo antes de virar tarefa.

## Visão única: prazos com detecção de atraso

Cada tarefa pode ter um prazo opcional. A situação dele é **calculada**, nunca digitada:

- **Vence hoje**, **Vence em N dias** e **Atrasada há N dias** aparecem como selos na tarefa;
- tarefas atrasadas ficam destacadas, aparecem no resumo e têm um filtro próprio;
- uma tarefa concluída nunca conta como atrasada;
- não é possível criar uma tarefa com prazo no passado.

**Onde está no código:** o tipo `SituacaoPrazo` em `src/tipos.ts`; `calcularSituacao()`, `rotuloSituacao()`, `diasEntre()` e `validarPrazo()` em `src/utils.ts`; e `situacaoPrazo()` e `estaAtrasada()` na classe `Tarefa`.

Como a situação é derivada da data, o estado nunca fica inconsistente: não existe uma tarefa "marcada como atrasada" com prazo no futuro.

## Como rodar

Requer Node.js 18 ou mais recente.

```bash
cd semana-03-typescript
npm install
npm run build   # compila src/*.ts para js/
npm start       # servidor local em http://localhost:3000
```

Durante o desenvolvimento, `npm run dev` recompila a cada vez que um arquivo é salvo.

Testes:

```bash
npm test
```

O site precisa de um servidor (`npm start` ou a extensão Live Server), porque o navegador bloqueia módulos JavaScript abertos direto do arquivo (`file://`).

## Decisões

- **Navegador em vez de terminal:** permite a persistência no `localStorage` e a publicação no GitHub Pages.
- **Compilação para `js/`, e não para `dist/`:** o `.gitignore` do repositório ignora `dist/`, e o Pages precisa do JavaScript compilado. Em um projeto maior, o build rodaria numa GitHub Action, sem versionar o código gerado.
- **Datas como texto `AAAA-MM-DD`:** comparar datas sem horário evita erros de fuso (uma tarefa que vence hoje não vira "atrasada" às 21h por causa do UTC).
- **Funções puras em `utils.ts`:** sem acesso ao DOM, por isso podem ser testadas diretamente com Vitest.

## Dificuldades encontradas

- O `index.html` foi criado inicialmente dentro de `src/`, e o caminho `js/main.js` passou a apontar para um lugar que não existia. A página carregava, mas o TypeScript não rodava. Ficou claro que `src/` é só para o código-fonte e que o HTML referencia o arquivo compilado.
- Muitas provas durante essa semana
