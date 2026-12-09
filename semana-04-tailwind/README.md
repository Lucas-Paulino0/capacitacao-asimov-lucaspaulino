# Semana 04 - Tailwind CSS

Portfólio v2: o portfólio da Semana 2 reconstruído com Tailwind CSS v4, com um design system documentado que vai ser reutilizado no Gerenciador de Tarefas em Angular.

**Link publicado:** [lucas-paulino0.github.io/capacitacao-asimov-lucaspaulino/semana-04-tailwind/](https://lucas-paulino0.github.io/capacitacao-asimov-lucaspaulino/semana-04-tailwind/)

**Design system:** [.../semana-04-tailwind/design-system.html](https://lucas-paulino0.github.io/capacitacao-asimov-lucaspaulino/semana-04-tailwind/design-system.html)

## O que foi feito

- **Tailwind CSS v4 no lugar do CSS da Semana 2:** nenhum arquivo de CSS escrito à mão. O único CSS de origem é `src/input.css`, compilado pela CLI do Tailwind para `css/output.css`.
- **Tema customizado no bloco `@theme`:** paleta da marca (`marca-50` a `marca-700`), neutros dos temas claro e escuro, fontes (`font-sans`, `font-titulo`, `font-mono`), espaçamentos próprios (`p-card`, `py-secao`) e raio padrão (`rounded-componente`).
- **Mobile first em todas as seções:** as classes sem prefixo valem para o celular, e `sm:`, `md:` e `lg:` acrescentam colunas e tamanhos em telas maiores.
- **Componentes padronizados**, definidos com `@apply` em `@layer components` e reutilizados nas duas páginas:
  - **Botão:** `.btn` + `.btn-primario` ou `.btn-contorno`
  - **Card:** `.card` (+ `.card-interativo`)
  - **Input:** `.input` + `.rotulo`, usados no formulário de contato
  - **Badge:** `.badge` (tecnologias) e `.badge-alerta` (selos)
- **Página do design system** (`design-system.html`), com cores, tipografia, espaçamentos e todos os componentes funcionando.
- **Novidades em relação à v1:** formulário de contato (sem backend, abre o programa de e-mail com assunto e mensagem preenchidos), card da Lista de Tarefas da Semana 3 e link para a versão 1 no rodapé.

### `@apply` com moderação

Só viraram componentes os conjuntos de classes que se repetiam em vários lugares (botão, card, input, badge, título de seção). Layout e ajustes de cada seção continuam como utilitários direto no HTML, que é o jeito recomendado de usar o Tailwind.

## Visão única

**1. Modo escuro com `dark:` que segue o sistema e tem botão, sem JavaScript.** Por padrão, o `dark:` do Tailwind só segue o tema do sistema. Criei uma variante própria com `@custom-variant dark` (em `src/input.css`) que combina as duas coisas: o site acompanha o tema do sistema, e o botão 🌙/☀️ do menu inverte esse tema. O botão é um checkbox, e a variante usa `html:has(#tema:checked)` para saber se ele está marcado. Assim, todas as classes `dark:` do site respondem ao botão.

**2. Design system como página viva.** A documentação usa os próprios componentes. Se um token mudar no `@theme`, a página de documentação e o portfólio mudam juntos.

**3. Imagens ampliáveis com a Popover API**, mantidas da v1, agora estilizadas com Tailwind (`backdrop:bg-black/80` para o fundo escuro).

**Onde está no código:** `src/input.css` (`@theme`, `@custom-variant dark` e `@layer components`), o `<label>` com `#tema` no `<nav>` das duas páginas e os `popover` nos cards de projeto de `index.html`.

## Bônus

- **Modo escuro com o prefixo `dark:`** em todas as cores das duas páginas.
- **Estados de foco e hover acessíveis:** botões, links, imagens dos projetos e o botão de tema têm contorno visível no foco pelo teclado (`focus-visible:` e `has-focus-visible:`), e as animações de hover são desligadas para quem prefere menos movimento (`motion-reduce:`).

## Como rodar

Requer Node.js 18 ou mais recente.

```bash
cd semana-04-tailwind
npm install
npm run build   # gera css/output.css a partir de src/input.css
```

Depois, abra o `index.html` no navegador (direto ou com o Live Server). Durante o desenvolvimento, `npm run dev` recompila o CSS a cada vez que um arquivo é salvo.

## Decisões

- **Tailwind v4 com a CLI, sem CDN:** o CDN do Tailwind não é recomendado para produção, porque gera o CSS no navegador de quem visita. Com a CLI, o CSS final tem só as classes usadas e sai minificado.
- **`css/output.css` versionado:** o GitHub Pages serve os arquivos como estão, sem rodar build. Em um projeto maior, o build rodaria numa GitHub Action.
- **Tokens com nomes em português** (`marca`, `superficie`, `tinta`, `suave`): o design system é do projeto, e os nomes descrevem a função da cor, não o tom.

## Dificuldades encontradas

- Como na semana passada, as provas foram a minha maior dificuldade.
