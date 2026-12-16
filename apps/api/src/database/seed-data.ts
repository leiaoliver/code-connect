/** Same password for every seeded user. For development only. */
export const seedPassword = 'code-connect';

export const seedUsers = [
  { name: 'Julio Martins', username: 'julio' },
  { name: 'Marina Costa', username: 'marina_dev' },
  { name: 'Rafael Nunes', username: 'rafa_nunes' },
  { name: 'Beatriz Lima', username: 'bia_lima' },
  { name: 'Caio Ferreira', username: 'caio_f' },
];

type SeedPost = { title: string; description: string; tags: string[] };

/** Newest first. */
export const seedPosts: SeedPost[] = [
  {
    title: 'Kit de componentes com tema claro em React',
    description:
      'Cards, calendário e formulário de login com tons pastel. Cada componente recebe o tema por contexto, então trocar as cores não exige tocar na marcação.',
    tags: ['React', 'Front-end', 'Design System'],
  },
  {
    title: 'Upload de arquivos com barra de progresso',
    description:
      'Como acompanhar o envio de um arquivo pelo navegador e mostrar o progresso sem travar a interface. Inclui cancelamento e nova tentativa.',
    tags: ['JavaScript', 'Front-end'],
  },
  {
    title: 'Botões acessíveis para jogos no navegador',
    description:
      'Ícones bonitos não bastam: mostro como dar nome acessível, foco visível e área de toque confortável a cada botão.',
    tags: ['Acessibilidade', 'CSS', 'Front-end'],
  },
  {
    title: 'Por que parei de usar useEffect para buscar dados',
    description:
      'Condições de corrida, requisições duplicadas e telas piscando. Comparo as alternativas e conto o que funcionou no nosso projeto.',
    tags: ['React', 'JavaScript'],
  },
  {
    title: 'App de agendamento para barbearias',
    description:
      'Projeto pessoal feito em React Native: escolha do profissional, horários disponíveis e lembrete por notificação.',
    tags: ['React Native', 'Mobile'],
  },
  {
    title: 'Sliders personalizados só com CSS',
    description:
      'Três estilos para o input range, sem JavaScript e sem perder o controle pelo teclado.',
    tags: ['CSS', 'Acessibilidade'],
  },
  {
    title: 'Dashboard neumórfico: vale a pena?',
    description:
      'O visual chama atenção, mas o contraste sofre. Testei com leitores de tela e listei os ajustes necessários.',
    tags: ['Acessibilidade', 'Design System'],
  },
  {
    title: 'Busca textual no PostgreSQL sem Elasticsearch',
    description:
      'Com tsvector, índice GIN e unaccent dá para ir bem longe. Veja como configurar a busca em português e ignorar acentos.',
    tags: ['PostgreSQL', 'Back-end'],
  },
  {
    title: 'Tokens de design: do Figma ao Tailwind',
    description:
      'Como mantemos cores e espaçamentos iguais no design e no código, com os tokens declarados em um único lugar.',
    tags: ['Design System', 'CSS', 'Front-end'],
  },
  {
    title: 'Modo escuro sem piscar na primeira carga',
    description:
      'Ler a preferência antes da primeira pintura evita aquele clarão branco. Mostro a solução em poucas linhas.',
    tags: ['CSS', 'JavaScript'],
  },
  {
    title: 'Conjunto de ícones em SVG com um só componente',
    description:
      'Um componente, vários desenhos e nenhuma biblioteca. Também explico quando o ícone deve ficar escondido dos leitores de tela.',
    tags: ['React', 'Acessibilidade'],
  },
  {
    title: 'Testes que não quebram a cada refatoração',
    description:
      'Teste o que a pessoa usuária vê, não os detalhes internos. Exemplos com Testing Library e Vitest.',
    tags: ['Testes', 'React'],
  },
  {
    title: 'Layout mobile primeiro, na prática',
    description:
      'Refiz a tela de serviços de um app começando pelo celular. O CSS ficou menor e a versão desktop saiu quase de graça.',
    tags: ['CSS', 'Mobile'],
  },
  {
    title: 'Animações suaves a 60 quadros por segundo',
    description:
      'Quais propriedades animar, como medir no navegador e como respeitar quem prefere menos movimento.',
    tags: ['CSS', 'Performance'],
  },
  {
    title: 'Componentes compostos em React',
    description:
      'Um padrão para criar abas, menus e acordeões flexíveis sem uma lista enorme de propriedades.',
    tags: ['React', 'Front-end'],
  },
  {
    title: 'API REST com NestJS: erros que eu cometi',
    description:
      'Verbos na URL, status 200 com erro no corpo e validação espalhada. Conto como corrigi cada um.',
    tags: ['NestJS', 'Back-end', 'Node.js'],
  },
  {
    title: 'Login com aparência de vidro',
    description:
      'Efeito de vidro fosco com backdrop-filter, com uma alternativa para navegadores antigos.',
    tags: ['CSS', 'Front-end'],
  },
  {
    title: 'Gráficos leves sem biblioteca',
    description:
      'Para barras e linhas simples, SVG resolve. Reduzi o pacote em mais de cem quilobytes.',
    tags: ['JavaScript', 'Performance'],
  },
  {
    title: 'Controle de som acessível por teclado',
    description:
      'Construí um mixer com sliders verticais e testei com quem navega sem mouse. Aprendi bastante.',
    tags: ['Acessibilidade', 'JavaScript'],
  },
  {
    title: 'Migrations sem medo em produção',
    description:
      'Adicionar uma coluna obrigatória exige três passos, não um. Um roteiro para não derrubar a aplicação.',
    tags: ['PostgreSQL', 'Back-end'],
  },
  {
    title: 'Monorepo com pnpm para times pequenos',
    description:
      'Front-end e back-end no mesmo repositório, com scripts simples e uma única instalação.',
    tags: ['Node.js', 'DevOps'],
  },
  {
    title: 'Wireframes que viram código',
    description:
      'Meu processo para sair do rascunho e chegar a componentes reutilizáveis usando atomic design.',
    tags: ['Design System', 'Front-end'],
  },
  {
    title: 'TypeScript: tipos que ajudam de verdade',
    description:
      'Uniões discriminadas, satisfies e inferência. Três recursos que tiraram vários erros do nosso código.',
    tags: ['TypeScript', 'JavaScript'],
  },
  {
    title: 'Docker para quem só quer um banco local',
    description:
      'Um arquivo, um comando e o banco está de pé. Sem instalar nada além do Docker.',
    tags: ['DevOps', 'PostgreSQL'],
  },
];

export const seedComments = [
  'Muito bom! Já vou testar no meu projeto.',
  'Passei pelo mesmo problema semana passada, valeu por compartilhar.',
  'Você tem o repositório aberto?',
  'Adorei a explicação, bem direta.',
  'Funciona também no Safari?',
  'Salvei para ler com calma depois.',
];
