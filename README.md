# Code Connect

Rede para pessoas desenvolvedoras compartilharem projetos e conhecimento. Qualquer visitante pode ler o feed, buscar e filtrar posts por tag. Quem tem conta também publica (com ou sem imagem) e curte.

O projeto foi desenvolvido com o [Claude Code](https://claude.com/claude-code), e o contexto dado ao agente faz parte do repositório: veja [Como o agente foi configurado](#como-o-agente-foi-configurado).

**Ainda não há tela para:** detalhes do post, comentários (a API já está pronta), perfil e "Sobre nós".

## Stack

| Parte | Tecnologias |
|---|---|
| Frontend (`apps/web`) | React 19, Vite, TypeScript, Tailwind CSS 4, CVA, React Router, Axios |
| Backend (`apps/api`) | NestJS 12, TypeScript, TypeORM, autenticação com JWT, Swagger |
| Banco de dados | PostgreSQL 17, com busca full text em português |
| Testes | Vitest, Testing Library, Supertest, Playwright com axe (acessibilidade) |
| Ferramentas | Monorepo com pnpm, Docker Compose, oxlint |

## Como rodar

Você precisa de Node.js 24.15 ou mais novo, pnpm 9 e Docker.

1. Instale as dependências e crie o arquivo de ambiente da API:

   ```sh
   pnpm install
   cp apps/api/.env.example apps/api/.env
   ```

2. Gere uma chave e cole em `JWT_SECRET`, no arquivo `apps/api/.env`:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

3. Suba o banco, crie os dados de exemplo e inicie os dois apps:

   ```sh
   pnpm db:up
   pnpm db:seed
   pnpm dev
   ```

| Endereço | O que é |
|---|---|
| http://localhost:5173 | Aplicação |
| http://localhost:3000/docs | Documentação da API (Swagger) |

Para entrar com um usuário de exemplo, use `julio@example.com` e a senha `code-connect`.

### Outros comandos

```sh
pnpm test            # testes unitários dos dois apps
pnpm api test:e2e    # testes e2e da API (precisam do banco no ar)
pnpm web test:a11y   # testes de acessibilidade (feche o pnpm dev antes)
pnpm lint
pnpm build
pnpm db:down         # para o banco, sem apagar os dados
```

Na primeira vez, os testes de acessibilidade pedem o navegador do Playwright: `pnpm web exec playwright install chromium`.

## Como o agente foi configurado

O [CLAUDE.md](CLAUDE.md) é lido pelo Claude Code no início de cada sessão. Ele registra as decisões do projeto, para que o agente siga o mesmo padrão sem que eu precise repetir as regras a cada pedido.

| Decisão | O que está escrito | Por quê |
|---|---|---|
| Apontar o que foge do comum | oxlint em vez de ESLint, Vitest em vez de Jest, API só com ESM | Sem isso, o agente tende a seguir o padrão mais popular |
| Dar uma arquitetura com limites | Atomic design, e só as páginas buscam dados | Diz onde cada arquivo novo entra e o que ele pode importar |
| Ligar o código ao design | Tabela de cores com os nomes do Figma e conversão de tamanhos para o Tailwind | Evita cores e medidas soltas no código |
| Definir o contrato da API | Regras de REST, com status HTTP exatos | Mantém os endpoints consistentes entre si |
| Dizer quando algo está pronto | Todo componente tem teste, e ele precisa passar | Dá ao agente um critério que ele mesmo consegue verificar |
| Registrar também o que não fazer | Não criar arquivos `.css`, não adicionar telemetria | Impede que uma escolha já feita seja desfeita |

Para adaptar a ideia ao seu projeto:

- **Seja específico.** "Use a paleta do projeto, nunca `text-gray-500`" funciona melhor do que "mantenha o visual consistente".
- **Explique o motivo** quando a regra parecer estranha. Isso ajuda o agente a decidir nos casos que a regra não previu.
- **Atualize junto com o código.** Quando o projeto adotou o CVA, a regra entrou no `CLAUDE.md` na mesma mudança.

A API tem ainda um [AGENTS.md](apps/api/AGENTS.md), gerado pelo NestJS, com orientações sobre a versão atual do framework.
